import mongoose, { Schema } from "mongoose";
import { ViewGroup } from "../libs/enums/view.enum";

const viewSchema = new Schema(
  {
    viewGroup: {
      type: String,
      enum: Object.values(ViewGroup),
      required: true,
    },

    memberId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: "Member",
    },

    viewRefId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  { timestamps: true },
);

// Bitta member bitta obyektni faqat bir marta ko'rishi sanaladi.
// Unique index parallel so'rovlarda dublikat view yozilishini (views shishishini) to'sadi.
viewSchema.index(
  { memberId: 1, viewRefId: 1, viewGroup: 1 },
  { unique: true },
);

export default mongoose.model("View", viewSchema);
