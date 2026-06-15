import Errors, { HttpCode, Message } from "../libs/Errors";
import { Request, Response } from "express";
import { T } from "../libs/types/common";
import ProductService from "../models/Product.service";
import { ProductInput, ProductInquiry } from "../libs/types/product";
import { AdminRequest, ExtendedRequest } from "../libs/types/member";
// ProductCollection o'rniga ProductCategory import qilamiz
import {
  ProductCategory,
  ProductSize,
  ProductWeight,
} from "../libs/enums/product.enum";

const productService = new ProductService();

const productController: T = {};

const weightBasedCategories: ProductCategory[] = [
  ProductCategory.NUTRITION,
  ProductCategory.EQUIPMENT,
];

const normalizeProductMeasurement = (data: ProductInput): ProductInput => {
  if (weightBasedCategories.includes(data.productCollection)) {
    data.productWeight = Number(
      data.productWeight ?? ProductWeight.NOT_APPLICABLE,
    ) as ProductWeight;
    data.productSize = ProductSize.NOT_APPLICABLE;
    return data;
  }

  data.productSize = data.productSize || ProductSize.NOT_APPLICABLE;
  data.productWeight = ProductWeight.NOT_APPLICABLE;
  return data;
};

/** SPA */
productController.getProducts = async (req: Request, res: Response) => {
  try {
    console.log("getProducts");
    const { page, limit, order, productCollection, search } = req.query;
    const inquiry: ProductInquiry = {
      order: String(order ?? "createdAt"),
      page: Number(page) || 1,
      limit: Number(limit) || 8,
    };

    // Bu yerda query'dan kelayotgan qiymatni ProductCategory enumiga as (cast) qilamiz
    if (productCollection)
      inquiry.productCollection = productCollection as ProductCategory;

    if (search) inquiry.search = String(search);

    const result = await productService.getProducts(inquiry);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.getProduct = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("getProduct");
    const { id } = req.params;

    const memberId = req.member?._id ?? null,
      result = await productService.getProduct(memberId, id as string);

    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

/** SSR */

productController.getAllProducts = async (req: Request, res: Response) => {
  try {
    console.log("getAllProducts");
    const data = await productService.getAllProducts();

    res.render("products", { products: data });
  } catch (err) {
    console.log("Error, getAllProducts:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

productController.createNewProduct = async (
  req: AdminRequest,
  res: Response,
) => {
  try {
    console.log("createNewProduct");

    if (!req.files?.length)
      throw new Errors(HttpCode.INTERNAL_SERVER_ERROR, Message.CREATE_FAILED);

    const data: ProductInput = normalizeProductMeasurement(
      req.body as ProductInput,
    );

    // Rasm yo'llarini to'g'rilash
    data.productImages = req.files?.map((ele) => {
      return ele.path.replace(/\\/g, "/");
    });

    await productService.createNewProduct(data);

    res.send(
      `<script>alert("Successful Creation"); window.location.replace('/admin/product/all')</script>`,
    );
  } catch (err) {
    console.log("Error, createNewProduct:", err);
    const message =
      err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG;
    res.send(
      `<script>alert("${message}"); window.location.replace('/admin/product/all')</script>`,
    );
  }
};

productController.updateChosenProduct = async (req: Request, res: Response) => {
  try {
    console.log("updateChosenProduct");
    const id = req.params.id;

    const result = await productService.updateChosenProduct(
      id as string,
      req.body,
    );

    res.status(HttpCode.OK).json({ data: result });
  } catch (err) {
    console.log("Error, updateChosenProduct:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default productController;
