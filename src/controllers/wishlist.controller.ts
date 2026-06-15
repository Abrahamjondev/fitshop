import { Response } from "express";
import { T } from "../libs/types/common";
import { ExtendedRequest } from "../libs/types/member";
import WishlistService from "../models/Wishlist.service";
import Errors, { HttpCode, Message } from "../libs/Errors";

const wishlistService = new WishlistService();

const wishlistController: T = {};

wishlistController.getMyWishlist = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getMyWishlist");
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 8));

    const { list, total } = await wishlistService.getMyWishlistProducts(
      req.member,
      { page, limit },
    );
    res.status(HttpCode.OK).json({ list, total });
  } catch (err) {
    console.log("Error, getMyWishlist:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

wishlistController.getMyWishlistIds = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getMyWishlistIds");
    const result = await wishlistService.getMyWishlistIds(req.member);
    res.status(HttpCode.OK).json({ list: result });
  } catch (err) {
    console.log("Error, getMyWishlistIds:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

wishlistController.toggleWishlist = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("toggleWishlist");
    const { productId } = req.body as { productId?: string };
    if (!productId)
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_ID);

    const result = await wishlistService.toggle(req.member, productId);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, toggleWishlist:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

export default wishlistController;
