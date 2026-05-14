import { ObjectId } from "mongoose";
import {
  ProductCategory, // ProductCollection o'rniga
  ProductSize,
  ProductStatus,
  ProductWeight, // Yangi qo'shilgan enum
} from "../enums/product.enum";

export interface Product {
  _id: ObjectId;
  productStatus: ProductStatus;
  productCollection: ProductCategory; // Nomini saqlab qoldik, turini o'zgartirdik
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productSize?: ProductSize; // Kichik harf bilan yozish tavsiya etiladi
  productWeight?: ProductWeight; // Og'irlik (gramm/kg) uchun
  productDesc?: string;
  productImages: string[];
  productViews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInquiry {
  order: string;
  page: number;
  limit: number;
  productCollection?: ProductCategory;
  search?: string;
}

export interface ProductInput {
  productStatus?: ProductStatus;
  productCollection: ProductCategory;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productSize?: ProductSize;
  productWeight?: ProductWeight;
  productDesc?: string;
  productImages?: string[];
}

export interface ProductUpdateInput {
  _id: ObjectId;
  productStatus?: ProductStatus;
  productCollection?: ProductCategory;
  productName?: string;
  productPrice?: number;
  productLeftCount?: number;
  productSize?: ProductSize;
  productWeight?: ProductWeight;
  productDesc?: string;
  productImages?: string[];
}
