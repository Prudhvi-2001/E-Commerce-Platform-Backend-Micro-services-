const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    productId: String,
    quantity: Number,
    priceAtTimeOfOrder: Number
});

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    cartId: { type: String, required: true },
    items: [orderItemSchema],
    shippingAddress: Object,
    billingAddress: Object,
    totalAmount: Number,
    status: { type: String, default: 'PENDING' },
    couponCode: String,
    trackingId: String,
    paymentMethod: { type: String, enum: ['CREDIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH_ON_DELIVERY', 'E_WALLET', 'UPI'], required: true },
    estimatedDeliveryDate: Date,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
