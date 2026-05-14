import mongoose, { Schema } from "mongoose";
import {
  ProductCategory,
  ProductSize,
  ProductStatus,
  ProductWeight,
} from "../libs/enums/product.enum";

const productSchema = new Schema(
  {
    productStatus: {
      type: String,
      enum: Object.values(ProductStatus),
      default: ProductStatus.PAUSE,
    },

    productCollection: {
      type: String,
      enum: Object.values(ProductCategory),
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    productPrice: {
      type: Number,
      required: true,
    },

    productLeftCount: {
      type: Number,
      required: true,
    },

    productSize: {
      type: String,
      enum: Object.values(ProductSize), // ✅ Object.values qo'shildi
      default: ProductSize.NOT_APPLICABLE,
    },

    productWeight: {
      type: Number,
      // ✅ enum validator NUMBER uchun kerak bo'lsa, min/max ishlatamiz yoki validatsiyani controller/service'da qil
      // enum: Object.values(ProductWeight), // BU XATO — string enumga ishlatiladi
      validate: {
        validator: function (v: number) {
          // Faqat ma'qul qiymatlarni qabul qil
          const validWeights = Object.values(ProductWeight);
          return validWeights.includes(v);
        },
        message: "Invalid product weight",
      },
      default: ProductWeight.NOT_APPLICABLE,
    },

    productDesc: {
      type: String,
    },

    productImages: {
      type: [String],
      default: [],
    },

    productViews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

// ✅ Unique index to'g'ri
productSchema.index(
  { productName: 1, productSize: 1, productWeight: 1 },
  { unique: true },
);

export default mongoose.model("Product", productSchema);
