import express from "express";
const routerAdmin = express.Router();
import shopController from "./controllers/shop.controller"; // Nom o'zgardi
import productController from "./controllers/product.controller";
import makeUploader from "./libs/utils/uploader";
import rateLimiter from "./libs/utils/rateLimiter";

// Admin auth uchun brute-force himoyasi
const adminAuthLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 });

/* SHOP SECTION */
routerAdmin.get("/", shopController.goHome);
routerAdmin
  .get("/login", shopController.getLogin)
  .post("/login", adminAuthLimiter, shopController.processLogin);
routerAdmin
  .get("/signup", shopController.getSignup)
  .post(
    "/signup",
    adminAuthLimiter,
    makeUploader("members").single("memberImage"),
    shopController.processSignup,
  );
routerAdmin.get("/logout", shopController.logout);
routerAdmin.get("/check-me", shopController.checkAuthSession);

/* PRODUCT SECTION */
routerAdmin.get(
  "/product/all",
  shopController.verifyShop, // verifyRestaurant -> verifyShop
  productController.getAllProducts,
);

routerAdmin.post(
  "/product/create",
  shopController.verifyShop,
  makeUploader("products").array("productImages", 5),
  productController.createNewProduct,
);

routerAdmin.post(
  "/product/:id",
  shopController.verifyShop,
  productController.updateChosenProduct,
);

/* USER SECTION */
routerAdmin.get(
  "/user/all",
  shopController.verifyShop,
  shopController.getUsers,
);
routerAdmin.post(
  "/user/edit",
  shopController.verifyShop,
  shopController.updateChosenUser,
);

export default routerAdmin;
