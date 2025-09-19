//create a validation for cart model
const Joi = require('joi');
const orderValidationSchema = Joi.object({
    userId: Joi.string().required(),
    cartId: Joi.string().required(),
    items: Joi.array().items(
        Joi.object({
            productId: Joi.string().required(),
            quantity: Joi.number().required(),
            priceAtTimeOfOrder: Joi.number().required()
        })
    ).required(),
    shippingAddress: Joi.object().required(),
    billingAddress: Joi.object().required(),
    totalAmount: Joi.number().required(),
    status: Joi.string().valid('PENDING', 'COMPLETED', 'CANCELLED').required(),
    paymentMethod: Joi.string().valid('CREDIT_CARD', 'PAYPAL', 'BANK_TRANSFER', 'CASH_ON_DELIVERY', 'E_WALLET', 'UPI').required(),
    couponCode: Joi.string(),
    trackingId: Joi.string(),
    estimatedDeliveryDate: Joi.date()
});

module.exports = orderValidationSchema;
