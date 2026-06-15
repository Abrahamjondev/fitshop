import WishlistModel from "../schema/Wishlist.model";
import ProductModel from "../schema/Product.model";
import { Member } from "../libs/types/member";
import {
  WishlistInquiry,
  WishlistProduct,
  WishlistToggleResult,
} from "../libs/types/wishlist";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { ProductStatus } from "../libs/enums/product.enum";

class WishlistService {
  private readonly wishlistModel;
  private readonly productModel;

  constructor() {
    this.wishlistModel = WishlistModel;
    this.productModel = ProductModel;
  }

  /** Sevimliga qo'shadi yoki olib tashlaydi (toggle) */
  public async toggle(
    member: Member,
    productIdRaw: string,
  ): Promise<WishlistToggleResult> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const productId = shapeIntoMongooseObjectId(productIdRaw);

    // Mahsulot mavjudligini tekshiramiz — yo'q mahsulotni saqlamaymiz
    const product = await this.productModel.findById(productId).lean().exec();
    if (!product) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    const existing = await this.wishlistModel
      .findOne({ memberId, productId })
      .exec();

    if (existing) {
      await this.wishlistModel.deleteOne({ _id: existing._id }).exec();
      return { productId: String(productIdRaw), wished: false };
    }

    await this.wishlistModel.create({ memberId, productId });
    return { productId: String(productIdRaw), wished: true };
  }

  /** Member sevimlilaridagi mahsulot id'lari (frontend heart holati uchun) */
  public async getMyWishlistIds(member: Member): Promise<string[]> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const result = await this.wishlistModel
      .find({ memberId })
      .select({ productId: 1 })
      .lean()
      .exec();
    return result.map((item: any) => String(item.productId));
  }

  /** Member sevimlilari — to'liq mahsulot ma'lumoti bilan, sahifalangan (wishlist sahifasi uchun) */
  public async getMyWishlistProducts(
    member: Member,
    inquiry: WishlistInquiry,
  ): Promise<{ list: WishlistProduct[]; total: number }> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const result = await this.wishlistModel
      .aggregate([
        { $match: { memberId } },
        { $sort: { createdAt: -1 } },
        {
          $lookup: {
            from: "products",
            localField: "productId",
            foreignField: "_id",
            as: "product",
          },
        },
        { $unwind: "$product" },
        // O'chirilgan mahsulotlar sevimlilarda ko'rinmasin
        { $match: { "product.productStatus": { $ne: ProductStatus.DELETED } } },
        {
          $replaceRoot: {
            newRoot: {
              $mergeObjects: ["$product", { wishedAt: "$createdAt" }],
            },
          },
        },
        // Filtrlangandan keyin sahifalaymiz — total ham filtrlangan songa mos keladi
        {
          $facet: {
            list: [
              { $skip: (inquiry.page * 1 - 1) * inquiry.limit },
              { $limit: inquiry.limit * 1 },
            ],
            total: [{ $count: "count" }],
          },
        },
      ])
      .exec();

    const list: WishlistProduct[] = result[0]?.list ?? [];
    const total: number = result[0]?.total?.[0]?.count ?? 0;
    return { list, total };
  }
}

export default WishlistService;
