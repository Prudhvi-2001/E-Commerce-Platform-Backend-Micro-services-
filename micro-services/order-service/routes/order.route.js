const express = require('express');
const router = express.Router();
const {
  placeOrder,
  getOrderDetails,
  getUserOrders,
  updateOrderStatus,
  cancelOrder,
  initiateReturn,
} = require("../controller/order.controller");
const authenticate = require('../middlewares/order.middleware');
const validate = require('../middlewares/order-validation.middleware');
const orderValidationSchema = require('../validations/order.validation');


router.post('/create-order', authenticate, validate(orderValidationSchema), placeOrder);
router.get('/:orderId', authenticate, getOrderDetails);
router.get('/', authenticate, getUserOrders);
router.put('/:orderId/status', authenticate, updateOrderStatus);
router.post('/:orderId/cancel', authenticate, cancelOrder);
router.post('/:orderId/return', authenticate, initiateReturn);

module.exports = router;

