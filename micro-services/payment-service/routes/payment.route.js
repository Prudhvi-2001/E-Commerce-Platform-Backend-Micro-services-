const express = require("express");
const router = express.Router();
const {
  authorizePayment,
  capturePayment,
  refundPayment,
  getPaymentStatus,
} = require("../controller/payment.controller");
const authenticate = require("../middlewares/payment.middleware");
const paymentValidationSchema = require("../validations/payment.validation");
const validate = require("../middlewares/payment-validation.middleware");

router.post("/authorize", authenticate, validate(paymentValidationSchema), authorizePayment);
router.post("/:paymentId/capture", authenticate, validate(paymentValidationSchema), capturePayment);
router.post("/:paymentId/refund", authenticate, validate(paymentValidationSchema), refundPayment);
router.get("/:paymentId", authenticate, getPaymentStatus);

module.exports = router;
