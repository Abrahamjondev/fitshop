import mongoose, { Schema } from "mongoose";

const reviewSchema = new Schema(
  {
    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },
    productId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Product",
    },
    reviewRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    reviewComment: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { timestamps: true, collection: "reviews" },
);

// Har bir member bitta mahsulotga faqat bitta sharh qoldira oladi (tahrirlash mumkin)
reviewSchema.index({ memberId: 1, productId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
