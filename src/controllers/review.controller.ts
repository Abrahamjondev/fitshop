import { Request, Response } from "express";
import { T } from "../libs/types/common";
import { ExtendedRequest } from "../libs/types/member";
import ReviewService from "../models/Review.service";
import { ReviewInput, ReviewInquiry } from "../libs/types/review";
import Errors, { HttpCode } from "../libs/Errors";

const reviewService = new ReviewService();

const reviewController: T = {};

reviewController.getProductReviews = async (req: Request, res: Response) => {
  try {
    console.log("getProductReviews");
    const { id } = req.params;
    const { page, limit } = req.query;
    const inquiry: ReviewInquiry = {
      page: Number(page) || 1,
      limit: Number(limit) || 5,
    };

    const result = await reviewService.getProductReviews(id, inquiry);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getProductReviews:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

reviewController.createReview = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("createReview");
    const { id } = req.params;
    const body = req.body as {
      reviewRating?: number;
      reviewComment?: string;
    };
    const input: ReviewInput = {
      productId: id,
      reviewRating: Number(body.reviewRating),
      reviewComment: body.reviewComment,
    };

    const result = await reviewService.createReview(req.member, input);
    res.status(HttpCode.CREATED).json(result);
  } catch (err) {
    console.log("Error, createReview:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

reviewController.deleteReview = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("deleteReview");
    const { id } = req.params;
    await reviewService.deleteMyReview(req.member, id);
    res.status(HttpCode.OK).json({ deleted: true });
  } catch (err) {
    console.log("Error, deleteReview:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default reviewController;
