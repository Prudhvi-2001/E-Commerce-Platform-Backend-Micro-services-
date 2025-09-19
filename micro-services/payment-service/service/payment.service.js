const Payment = require("../models/payment.model");
const { fetchOrderAndProducts } = require("../service/events");
const EventEmitterConstants = require("../../event-emitters/event-emitter.constants");
const eventEmitter = require("../../event-emitters/eventEmitter");

const authorizePayment = async ({ orderId, userId, amount, paymentMethod }) => {
  return await Payment.create({ orderId, userId, amount, paymentMethod });
};

const capturePayment = async (paymentId, token) => {
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      throw new Error("Payment not found");
    }
    if (payment.status === "CAPTURED") {
      throw new Error("Payment already captured");
    }

    const updatedPayment = await Payment.findByIdAndUpdate(
      paymentId,
      { status: "CAPTURED" },
      { new: true }
    );
    const { orderDetails, products, orderedProducts } =
      await fetchOrderAndProducts(updatedPayment.orderId, token);

    const placedOrder = {
        orderId: updatedPayment.orderId,
      paymentId: updatedPayment._id,
      status: "CAPTURED",
      userId: updatedPayment.userId,
      amount: updatedPayment.amount,
      productIds: products,
      phone: orderDetails.shippingAddress.phone,
      orderedProducts: orderedProducts,
      paymentMethod: updatedPayment.paymentMethod,
      timestamp: new Date().toISOString(),
    };

    eventEmitter.emit(EventEmitterConstants.PAYMENT_STATUS_UPDATED, placedOrder);

    return updatedPayment;
  } catch (error) {
    throw new Error("Payment capture failed");
  }
};

const refundPayment = async (paymentId) => {
  return await Payment.findByIdAndUpdate(
    paymentId,
    { status: "REFUNDED" },
    { new: true }
  );
};

const getPaymentStatus = async (paymentId) => {
  return await Payment.findById(paymentId);
};

module.exports = {
  authorizePayment,
  capturePayment,
  refundPayment,
  getPaymentStatus,
};
