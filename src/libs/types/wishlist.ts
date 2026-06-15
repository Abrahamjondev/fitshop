import { ObjectId } from "mongoose";
import { Product } from "./product";

export interface Wishlist {
  _id: ObjectId;
  memberId: ObjectId;
  productId: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface WishlistInput {
  memberId: ObjectId;
  productId: ObjectId;
}

export interface WishlistToggleResult {
  productId: string;
  wished: boolean;
}

export interface WishlistInquiry {
  page: number;
  limit: number;
}

export interface WishlistProduct extends Product {
  /** Sevimliga qo'shilgan vaqt (aggregatsiyadan) */
  wishedAt?: Date;
}
