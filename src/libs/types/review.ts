import { ObjectId } from "mongoose";

export interface Review {
  _id: ObjectId;
  memberId: ObjectId;
  productId: ObjectId;
  reviewRating: number;
  reviewComment?: string;
  createdAt: Date;
  updatedAt: Date;
  /** Aggregatsiyadan — sharh muallifi ma'lumoti */
  memberNick?: string;
  memberImage?: string;
}

export interface ReviewInput {
  productId: ObjectId | string;
  reviewRating: number;
  reviewComment?: string;
}

export interface ReviewInquiry {
  page: number;
  limit: number;
}

export interface ReviewsResult {
  list: Review[];
  total: number;
  /** O'rtacha reyting (1-5) va sharhlar soni */
  average: number;
}
