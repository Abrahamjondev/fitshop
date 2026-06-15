export const AUTH_TIMER = 24;
export const MORGAN_FORMAT = `:method :url :response-time [:status]`;

/** Delivery pricing (UZS) — frontend bilan bir xil qiymatlar */
export const DELIVERY_FREE_THRESHOLD = 500000;
export const DELIVERY_COST = 30000;

/**
 * Cookie sozlamalari — localhostда "lax" yetarli, lekin prod'da
 * frontend va backend har xil domenda bo'lsa "none" + sec:true kerak.
 * .env orqali boshqariladi: COOKIE_SAMESITE=none, COOKIE_SECURE=true
 */
export const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
export const COOKIE_SAMESITE = (process.env.COOKIE_SAMESITE ?? "lax") as
  | "lax"
  | "none"
  | "strict";

import mongoose from "mongoose";
import Errors, { HttpCode, Message } from "./Errors";
export const shapeIntoMongooseObjectId = (target: any) => {
  if (typeof target !== "string") return target;
  // Noto'g'ri id (masalan /product/notanid) — toza 400, umumiy 500 emas
  if (!mongoose.isValidObjectId(target))
    throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_ID);
  return new mongoose.Types.ObjectId(target);
};
