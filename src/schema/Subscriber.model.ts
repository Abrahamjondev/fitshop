import mongoose, { Schema } from "mongoose";

const subscriberSchema = new Schema(
  {
    subscriberEmail: {
      type: String,
      index: { unique: true },
      required: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true, collection: "subscribers" },
);

export default mongoose.model("Subscriber", subscriberSchema);
