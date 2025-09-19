const Order = require("../models/order.model");
const { fetchProductsByIds } = require("../services/events");
const eventEmitter = require("../../event-emitters/eventEmitter");
const events = require("../../event-emitters/event-emitter.constants");
const createOrder = async (data, token) => {
  const productIds = data.items.map((item) => item.productId);
  if (productIds) {
    const products = await fetchProductsByIds(productIds, token);
    if (products.some((product) => product.status === "UNAVAILABLE")) {
      return {
        error: "One or more products are unavailable",
        unavailableProducts: products
          .filter((product) => product.status === "UNAVAILABLE")
          .map((product) => product.name),
      };
    }
  }
  const order = new Order(data);
  await order.save();

  try{
    //Emit an event from here to payment service to create payment.
    eventEmitter.emit(events.ORDER_CREATED, {
      orderId: order._id,
      userId: order.userId,
      amount: order.totalAmount,
      paymentMethod: order.paymentMethod,
    });
  } catch(error){
    console.error("Error creating order:", error);
    throw new Error("Order creation failed");
  }

  return order;
};

const getOrderById = async (orderId) => {
  return await Order.findById(orderId);
};

const getUserOrders = async (userId, status, page = 1, size = 10) => {
  const query = { userId };
  if (status) query.status = status;

  const orders = await Order.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * size)
    .limit(size)
    .lean();

  const productIds = orders.flatMap((order) =>
    order.items.map((item) => item.productId)
  );

  const products = await fetchProductsByIds(productIds);

  const productMap = new Map();
  products.forEach((product) =>
    productMap.set(product._id.toString(), product)
  );
  const enrichedOrders = orders.map((order) => ({
    ...order,
    items: order.items.map((item) => ({
      ...item,
      product: productMap.get(item.productId.toString()) || null,
    })),
  }));

  return {
    orders: enrichedOrders,
    total: await Order.countDocuments(query),
    page,
    size,
  };
};

const updateOrderStatus = async (orderId, newStatus, trackingId = null) => {
  const update = { status: newStatus };
  if (trackingId) update.trackingId = trackingId;

  return await Order.findByIdAndUpdate(orderId, update, { new: true });
};

const cancelOrder = async (orderId) => {
  return await updateOrderStatus(orderId, "CANCELLED");
};

const initiateReturn = async (orderId, orderItemId, reason, quantity) => {
  return {
    message: `Return initiated for Order ${orderId}, Item ${orderItemId} for quantity ${quantity}. Reason: ${reason}`,
  };
};

module.exports = {
  createOrder,
  getOrderById,
  getUserOrders,
  updateOrderStatus,
  cancelOrder,
  initiateReturn,
};
