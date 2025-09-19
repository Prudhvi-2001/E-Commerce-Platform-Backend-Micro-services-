//implement the payment validation logic here
const Joi = require('joi');
const paymentValidationSchema = Joi.object({
    orderId: Joi.string().required(),
    userId: Joi.string().required(),
    amount: Joi.number().required(),
    status: Joi.string().valid('AUTHORIZED', 'CAPTURED', 'REFUNDED', 'FAILED').default('AUTHORIZED'),
    paymentMethod: Joi.string().optional(),
});

module.exports = paymentValidationSchema;