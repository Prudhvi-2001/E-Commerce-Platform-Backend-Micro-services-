const Cart = require("../models/cart.model");
const { fetchProductsByIds, createOrder } = require("../services/events");
const redisClient = require("../../redis/redis");
const RedisKeyPrefixes = require("../../redis/redisKeyPrefix");
const addCart = async (userId, productId, quantity) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = new Cart({ userId, items: [] });
  }

  const existingItem = cart.items.find((item) => item.productId === productId);
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ productId, quantity });
  }

  return await cart.save();
};

const getFromCart = async (userId) => {
  const cart = await Cart.findOne({ userId });
  if (!cart || cart.items.length === 0) {
    return { message: "Cart is empty", items: [] };
  }

  const productIds = cart.items.map((item) => item.productId);
  const cacheKey = `${RedisKeyPrefixes.CART}:${userId}`;
  const cachedCart = await redisClient.get(cacheKey);
  if (cachedCart) {
    return JSON.parse(cachedCart);
  }
  const products = await fetchProductsByIds(productIds);
  const cartWithDetails = cart.items.map((cartItem) => {
    const product = products.find((p) => p._id === cartItem.productId);
    return {
      product,
      quantity: cartItem.quantity,
    };
  });
  //calculate the total value of the cart
  const totalValue = cartWithDetails.reduce(
    (total, item) => total + Math.round(item.product.price) * item.quantity,
    0
  );
  await redisClient.set(
    cacheKey,
    JSON.stringify({
      userId,
      items: cartWithDetails,
      totalCartValue: totalValue,
    })
  );

  return {
    userId,
    items: cartWithDetails,
    totalCartValue: totalValue,
  };
};

const updateTheQuantity = async (userId, productId, quantity) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error("Cart not found");
  //delete from the credis
  const cacheKey = `${RedisKeyPrefixes.CART}:${userId}`;
  await redisClient.del(cacheKey);

  const item = cart.items.find((item) => item.productId === productId);
  if (!item) throw new Error("Product not found in cart");

  item.quantity = quantity;
  return await cart.save();
};

const removeFromTheCart = async (userId, productId) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error("Cart not found");
   const cacheKey = `${RedisKeyPrefixes.CART}:${userId}`;
  await redisClient.del(cacheKey);
  cart.items = cart.items.filter((item) => item.productId !== productId);
  return await cart.save();
};

const clearTheCart = async (userId) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw new Error("Cart not found");
  const cacheKey = `${RedisKeyPrefixes.CART}:${userId}`;
  await redisClient.del(cacheKey);

  cart.items = [];
  return await cart.save();
};
function generateTrackingId() {
  return 'TRK-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

function estimateDelivery() {
  const date = new Date();
  date.setDate(date.getDate() + 5);
  return date;
}

const proceedTheCartCheckout = async (userId, shippingAddress, billingAddress, couponCode = null, token) => {
  const cart = await getFromCart(userId);

  if (!cart || !cart.items || cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const orderItems = cart.items.map(item => ({
    productId: item.product._id,
    quantity: item.quantity,
    priceAtTimeOfOrder: item.product.price
  }));
  const cartItems = {
    cartId: userId,
    userId,
    items: orderItems,
    shippingAddress,
    billingAddress,
    totalAmount: cart.totalCartValue,
    status: 'PENDING',
    couponCode,
    paymentMethod: 'CREDIT_CARD',
    trackingId: generateTrackingId(), 
    estimatedDeliveryDate: estimateDelivery(),
  };
try {
    await createOrder(cartItems, token); //As of now we will automatically call the order service to create a order 
    //when user clicks on the place order then we have to create the order then order-service will 
    //inform payment-service to authorize the payment
} catch (err) {
    console.log(err, "error");
}
  return cartItems;
};




module.exports = {
  addCart,
  getFromCart,
  updateTheQuantity,
  removeFromTheCart,
  clearTheCart,
  proceedTheCartCheckout
};
