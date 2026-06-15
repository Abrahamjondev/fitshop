import OrderItemModel from "../schema/OrderItem.model";
import OrderModel from "../schema/Order.model";
import ProductModel from "../schema/Product.model";
import { Member } from "../libs/types/member";
import {
  Order,
  OrderInquiry,
  OrderItemInput,
  OrderUpdateinput,
} from "../libs/types/order";
import {
  shapeIntoMongooseObjectId,
  DELIVERY_FREE_THRESHOLD,
  DELIVERY_COST,
} from "../libs/config";
import { HttpCode, Message } from "../libs/Errors";
import Errors from "../libs/Errors";
import { ObjectId } from "mongoose";
import MemberService from "./Member.service";
import { OrderStatus } from "../libs/enums/order.enum";
import { ProductStatus } from "../libs/enums/product.enum";

/** Foydalanuvchiga ruxsat etilgan status o'tishlari */
const ALLOWED_STATUS_TRANSITIONS: Record<string, OrderStatus[]> = {
  [OrderStatus.PAUSE]: [OrderStatus.PROCESS, OrderStatus.DELETE],
  [OrderStatus.PROCESS]: [OrderStatus.FINISH],
};

class OrderService {
  private readonly orderModel;
  private readonly orderItemModel;
  private readonly productModel;
  private readonly memberService;

  constructor() {
    this.orderModel = OrderModel;
    this.orderItemModel = OrderItemModel;
    this.productModel = ProductModel;
    this.memberService = new MemberService();
  }

  public async createOrder(
    member: Member,
    input: OrderItemInput[],
  ): Promise<Order> {
    if (!Array.isArray(input) || input.length === 0)
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

    const memberId = shapeIntoMongooseObjectId(member._id);

    // Narx mijozdan emas — DB'dan olinadi (price tampering oldini olish)
    const items = input.map((item) => ({
      productId: shapeIntoMongooseObjectId(item.productId),
      itemQuantity: Number(item.itemQuantity),
    }));

    if (
      items.some(
        (item) => !Number.isInteger(item.itemQuantity) || item.itemQuantity <= 0,
      )
    )
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);

    const products = await this.productModel
      .find({
        _id: { $in: items.map((item) => item.productId) },
        productStatus: ProductStatus.ACTIVE,
      })
      .lean()
      .exec();

    const productMap = new Map(products.map((p: any) => [String(p._id), p]));

    // Har bir item uchun mahsulot mavjudligi va stok yetarliligini tekshirish
    for (const item of items) {
      const product = productMap.get(String(item.productId));
      if (!product || product.productLeftCount < item.itemQuantity)
        throw new Errors(HttpCode.BAD_REQUEST, Message.PRODUCT_NOT_AVAILABLE);
    }

    // Stokni atomik kamaytirish; yetmay qolsa — qilinganlarini qaytarish
    const decremented: { productId: ObjectId; qty: number }[] = [];
    for (const item of items) {
      const updated = await this.productModel
        .findOneAndUpdate(
          {
            _id: item.productId,
            productLeftCount: { $gte: item.itemQuantity },
          },
          { $inc: { productLeftCount: -item.itemQuantity } },
          { new: true },
        )
        .exec();

      if (!updated) {
        await this.restoreStock(decremented);
        throw new Errors(HttpCode.BAD_REQUEST, Message.PRODUCT_NOT_AVAILABLE);
      }
      decremented.push({ productId: item.productId, qty: item.itemQuantity });

      // Stok tugasa statusni avtomatik OUT_OF_STOCK qilish
      if (updated.productLeftCount === 0) {
        await this.productModel
          .findByIdAndUpdate(item.productId, {
            productStatus: ProductStatus.OUT_OF_STOCK,
          })
          .exec();
      }
    }

    const amount = items.reduce((accumulator, item) => {
      const product: any = productMap.get(String(item.productId));
      return accumulator + product.productPrice * item.itemQuantity;
    }, 0);
    const delivery = amount < DELIVERY_FREE_THRESHOLD ? DELIVERY_COST : 0;

    try {
      const newOrder: Order = await this.orderModel.create({
        orderTotal: amount + delivery,
        orderDelivery: delivery,
        memberId: memberId,
      });

      await this.recordOrderItems(newOrder._id, items, productMap);

      return newOrder;
    } catch (err) {
      console.log("Error, model: createOrder:", err);
      await this.restoreStock(decremented);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  private async restoreStock(
    decremented: { productId: ObjectId; qty: number }[],
  ): Promise<void> {
    // Qaytarib bo'lmaganlarni to'plab oxirida aniq xabar beramiz — jim yutilmaydi,
    // chunki bu DB'dagi haqiqiy zaxira nomuvofiqligi (manual reconcile kerak bo'lishi mumkin).
    const failed: { productId: string; qty: number; reason: unknown }[] = [];

    for (const entry of decremented) {
      try {
        await this.productModel
          .findByIdAndUpdate(entry.productId, {
            $inc: { productLeftCount: entry.qty },
          })
          .exec();
        // Faqat stok tugagani uchun OUT_OF_STOCK bo'lganlarni qayta ACTIVE qilamiz
        // (admin ataylab PAUSE qilganlariga tegmaymiz)
        await this.productModel
          .updateOne(
            { _id: entry.productId, productStatus: ProductStatus.OUT_OF_STOCK },
            { productStatus: ProductStatus.ACTIVE },
          )
          .exec();
      } catch (err) {
        failed.push({
          productId: String(entry.productId),
          qty: entry.qty,
          reason: err,
        });
      }
    }

    if (failed.length > 0) {
      // CRITICAL: stok kamaytirildi-yu qaytarilmadi — inventar haqiqatdan kam ko'rsatadi.
      console.error(
        "CRITICAL, restoreStock: stok qaytarilmadi, qo'lda tekshirish kerak:",
        JSON.stringify(failed),
      );
    }
  }

  private async recordOrderItems(
    orderId: ObjectId,
    items: { productId: ObjectId; itemQuantity: number }[],
    productMap: Map<string, any>,
  ): Promise<void> {
    const docs = items.map((item) => ({
      orderId: orderId,
      productId: item.productId,
      itemQuantity: item.itemQuantity,
      itemPrice: productMap.get(String(item.productId)).productPrice,
    }));

    try {
      await this.orderItemModel.insertMany(docs);
    } catch (err) {
      // Itemlar yozilmasa, yetim order qolmasligi uchun orderni o'chiramiz
      await this.orderModel.findByIdAndDelete(orderId).exec();
      throw err;
    }
  }

  /** Landing page statistikasi uchun: yetkazib berilgan buyurtmalar soni */
  public async countDeliveredOrders(): Promise<number> {
    return await this.orderModel
      .countDocuments({ orderStatus: OrderStatus.FINISH })
      .exec();
  }

  public async getMyOrders(
    member: Member,
    inquiry: OrderInquiry,
  ): Promise<{ list: Order[]; total: number }> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const matches = {
      memberId: memberId,
      orderStatus: inquiry.orderStatus,
    };
    const result = await this.orderModel
      .aggregate([
        { $match: matches },
        { $sort: { updatedAt: -1 } },
        {
          $facet: {
            list: [
              { $skip: (inquiry.page - 1) * inquiry.limit },
              { $limit: inquiry.limit },
              {
                $lookup: {
                  from: "orderItems",
                  localField: "_id",
                  foreignField: "orderId",
                  as: "orderItems",
                },
              },
              {
                $lookup: {
                  from: "products",
                  localField: "orderItems.productId",
                  foreignField: "_id",
                  as: "productData",
                },
              },
            ],
            total: [{ $count: "count" }],
          },
        },
      ])
      .exec();

    const list: Order[] = result[0]?.list ?? [];
    const total: number = result[0]?.total?.[0]?.count ?? 0;
    return { list, total };
  }

  public async updateOrder(
    member: Member,
    input: OrderUpdateinput,
  ): Promise<Order> {
    const memberId = shapeIntoMongooseObjectId(member._id),
      orderId = shapeIntoMongooseObjectId(input.orderId),
      orderStatus = input.orderStatus;

    const existing = await this.orderModel
      .findOne({ memberId: memberId, _id: orderId })
      .exec();
    if (!existing) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const allowed = ALLOWED_STATUS_TRANSITIONS[existing.orderStatus] ?? [];
    if (!allowed.includes(orderStatus))
      throw new Errors(HttpCode.BAD_REQUEST, Message.ORDER_STATUS_NOT_ALLOWED);

    // Atomik: filtr eski statusni ham tekshiradi — parallel so'rovlarda
    // bitta o'tish faqat bir marta amalga oshadi (ball farming oldini oladi)
    const result = await this.orderModel
      .findOneAndUpdate(
        {
          memberId: memberId,
          _id: orderId,
          orderStatus: existing.orderStatus,
        },
        { orderStatus: orderStatus },
        { new: true },
      )
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    if (
      existing.orderStatus === OrderStatus.PAUSE &&
      orderStatus === OrderStatus.PROCESS
    ) {
      await this.memberService.addUserPoint(member, 1);
    }

    // Buyurtma bekor qilinsa — stok qaytariladi
    if (orderStatus === OrderStatus.DELETE) {
      const orderItems = await this.orderItemModel
        .find({ orderId: orderId })
        .lean()
        .exec();
      await this.restoreStock(
        orderItems.map((item: any) => ({
          productId: item.productId,
          qty: item.itemQuantity,
        })),
      );
    }

    return result;
  }
}
export default OrderService;
