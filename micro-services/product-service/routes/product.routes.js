const express = require("express");
const router = express.Router();
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getProductsByIds,
} = require("../controllers/product.controller");
const productSchema = require("../validations/product.validation");
const validate = require("../middlewares/product.middleware");

router.post("/create", validate(productSchema), createProduct);
router.get("/list-products", getAllProducts);
router.get("/product/:id", getProductById);
router.put("/product/:id", validate(productSchema), updateProduct);
router.delete("/product/:id", deleteProduct);
router.post("/products-by-ids", getProductsByIds);

module.exports = router;
