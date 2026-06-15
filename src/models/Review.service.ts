import ReviewModel from "../schema/Review.model";
import { Member } from "../libs/types/member";
import {
  Review,
  ReviewInput,
  ReviewInquiry,
  ReviewsResult,
} from "../libs/types/review";
import { shapeIntoMongooseObjectId } from "../libs/config";
import Errors, { HttpCode, Message } from "../libs/Errors";

class ReviewService {
  private readonly reviewModel;
  constructor() {
    this.reviewModel = ReviewModel;
  }

  /** Sharh qoldiradi yoki mavjudini tahrirlaydi (member uchun bitta sharh) */
  public async createReview(
    member: Member,
    input: ReviewInput,
  ): Promise<Review> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const productId = shapeIntoMongooseObjectId(input.productId);

    const rating = Number(input.reviewRating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5)
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_RATING);

    const comment = String(input.reviewComment ?? "").trim();

    // upsert — birinchi marta yaratadi, keyin tahrirlaydi
    const result = await this.reviewModel
      .findOneAndUpdate(
        { memberId, productId },
        { reviewRating: rating, reviewComment: comment },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      )
      .exec();

    return result as unknown as Review;
  }

  /** Mahsulot sharhlari + o'rtacha reyting (muallif nick/rasm bilan) */
  public async getProductReviews(
    productIdRaw: string,
    inquiry: ReviewInquiry,
  ): Promise<ReviewsResult> {
    const productId = shapeIntoMongooseObjectId(productIdRaw);

    const result = await this.reviewModel
      .aggregate([
        { $match: { productId } },
        { $sort: { createdAt: -1 } },
        {
          $facet: {
            list: [
              { $skip: (inquiry.page - 1) * inquiry.limit },
              { $limit: inquiry.limit },
              {
                $lookup: {
                  from: "members",
                  localField: "memberId",
                  foreignField: "_id",
                  as: "member",
                },
              },
              // preserveNullAndEmptyArrays — muallifi o'chirilgan sharhlar ham
              // ro'yxatda qoladi (memberNick/memberImage null bo'ladi, frontend fallback ko'rsatadi)
              { $unwind: { path: "$member", preserveNullAndEmptyArrays: true } },
              {
                $project: {
                  reviewRating: 1,
                  reviewComment: 1,
                  memberId: 1,
                  productId: 1,
                  createdAt: 1,
                  updatedAt: 1,
                  memberNick: "$member.memberNick",
                  memberImage: "$member.memberImage",
                },
              },
            ],
            summary: [
              {
                $group: {
                  _id: null,
                  average: { $avg: "$reviewRating" },
                  count: { $sum: 1 },
                },
              },
            ],
          },
        },
      ])
      .exec();

    const list: Review[] = result[0]?.list ?? [];
    const total: number = result[0]?.summary?.[0]?.count ?? 0;
    const averageRaw: number = result[0]?.summary?.[0]?.average ?? 0;
    // Bir kasrgacha yaxlitlaymiz (masalan 4.3)
    const average = Math.round(averageRaw * 10) / 10;

    return { list, total, average };
  }

  /** Member o'z sharhini o'chiradi */
  public async deleteMyReview(
    member: Member,
    productIdRaw: string,
  ): Promise<void> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const productId = shapeIntoMongooseObjectId(productIdRaw);

    const result = await this.reviewModel
      .findOneAndDelete({ memberId, productId })
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
  }
}

export default ReviewService;
