const express = require("express");
const router = express.Router();
const {
  addToCart,
  getCart,
  updateQuantity,
  removeFromCart,
  clearCart,
  proceedCartCheckout
} = require("../controllers/cart.controller");
const authenticate = require("../middlewares/cart.middleware");
const { cartSchema } = require("../validations/cart.validation");
const  validate  = require("../middlewares/cart-validation.middleware");

router.post("/add", authenticate, addToCart);
router.get("/get-cart-items", authenticate, getCart);
router.put("/update", validate(cartSchema), authenticate, updateQuantity);
router.delete("/remove", authenticate, removeFromCart);
router.post("/cart-checkout",authenticate, proceedCartCheckout);
router.delete("/clear", authenticate, clearCart);

module.exports = router;
