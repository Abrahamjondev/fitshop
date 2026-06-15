/**
 * Review tozalash skripti — har (memberId, productId) juftligi uchun faqat
 * eng so'nggi sharhni qoldiradi, qolgan dublikatlarni o'chiradi. So'ng
 * { memberId, productId } unique indexini quradi (bitta odam — bitta sharh).
 *
 * Ishga tushirish:  npx ts-node src/cleanup.reviews.ts
 */
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import ReviewModel from "./schema/Review.model";

async function main() {
  await mongoose.connect(process.env.MONGO_URL as string, {});
  console.log("Mongodb connection succeed (review cleanup)");

  // (memberId, productId) bo'yicha guruhlab, dublikatlarni topamiz
  const groups = await ReviewModel.aggregate([
    { $sort: { updatedAt: -1, createdAt: -1, _id: -1 } },
    {
      $group: {
        _id: { memberId: "$memberId", productId: "$productId" },
        ids: { $push: "$_id" },
        count: { $sum: 1 },
      },
    },
    { $match: { count: { $gt: 1 } } },
  ]).exec();

  let removed = 0;
  for (const group of groups) {
    // Birinchi id — eng so'nggi sharh (saralash tufayli), uni qoldiramiz
    const [, ...duplicateIds] = group.ids as mongoose.Types.ObjectId[];
    if (duplicateIds.length === 0) continue;
    const res = await ReviewModel.deleteMany({
      _id: { $in: duplicateIds },
    }).exec();
    removed += res.deletedCount ?? 0;
  }

  console.log(
    `Duplicate guruhlar: ${groups.length}, o'chirilgan dublikat sharhlar: ${removed}`,
  );

  // Endi unique index quriladi (dublikatlar yo'q bo'lgani uchun muvaffaqiyatli)
  await ReviewModel.syncIndexes();
  console.log("Review indexlari sinxronlandi (memberId+productId unique).");

  await mongoose.disconnect();
  console.log("Disconnected.");
}

main().catch((err) => {
  console.error("Error, cleanup.reviews:", err);
  process.exit(1);
});
