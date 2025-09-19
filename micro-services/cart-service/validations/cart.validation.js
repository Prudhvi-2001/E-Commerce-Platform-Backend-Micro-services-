const Joi = require('joi');
const cartSchema = Joi.object({
    items: Joi.array().items(
        Joi.object({
            productId: Joi.string().required(),
            quantity: Joi.number().required()
        })
    )
});

module.exports = cartSchema;