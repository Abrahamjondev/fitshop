import express from "express";
const router = express.Router();
import memberController from "./controllers/member.controller";
import uploader from "./libs/utils/uploader";
import productController from "./controllers/product.controller";
import orderController from "./controllers/order.controller";
import wishlistController from "./controllers/wishlist.controller";
import reviewController from "./controllers/review.controller";
import rateLimiter from "./libs/utils/rateLimiter";

// Auth endpointlari uchun brute-force himoyasi: 15 daqiqada bitta IP'dan 20 urinish
const authLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
// Obuna spam'ini cheklash: 1 soatda bitta IP'dan 10 ta
const subscribeLimiter = rateLimiter({ windowMs: 60 * 60 * 1000, max: 10 });

/* Member Section */
router.get("/member/shop", memberController.getShop); // getRestaurant -> getShop

router.post("/member/login", authLimiter, memberController.login);
router.post("/member/signup", authLimiter, memberController.signup);

router.post("/member/logout", memberController.logout);
router.get(
  "/member/detail",
  memberController.verifyAuth,
  memberController.getMemberDetail,
);

router.post(
  "/member/update",
  memberController.verifyAuth,
  uploader("members").single("memberImage"),
  memberController.updateMember,
);

router.get("/member/top-users", memberController.getTopUsers);

router.get("/member/stats", memberController.getStats);

router.post("/member/subscribe", subscribeLimiter, memberController.subscribe);

/* Product Section */
router.get("/product/all", productController.getProducts);
router.get(
  "/product/:id",
  memberController.retrieveAuth,
  productController.getProduct,
);

/* Review Section */
router.get("/product/:id/reviews", reviewController.getProductReviews);

router.post(
  "/product/:id/review",
  memberController.verifyAuth,
  reviewController.createReview,
);

router.delete(
  "/product/:id/review",
  memberController.verifyAuth,
  reviewController.deleteReview,
);

/* Order Section */
router.post(
  "/order/create",
  memberController.verifyAuth,
  orderController.createOrder,
);

router.get(
  "/order/all",
  memberController.verifyAuth,
  orderController.getMyOrders,
);

router.post(
  "/order/update",
  memberController.verifyAuth,
  orderController.updateOrder,
);

/* Wishlist Section */
router.get(
  "/wishlist",
  memberController.verifyAuth,
  wishlistController.getMyWishlist,
);

router.get(
  "/wishlist/ids",
  memberController.verifyAuth,
  wishlistController.getMyWishlistIds,
);

router.post(
  "/wishlist/toggle",
  memberController.verifyAuth,
  wishlistController.toggleWishlist,
);

export default router;
