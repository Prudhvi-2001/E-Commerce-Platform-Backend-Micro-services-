const Joi = require("joi");

const imageSchema = Joi.object({
  url: Joi.string().uri().required(),
  altText: Joi.string().required()
});

const attributeSchema = Joi.object({
  name: Joi.string().required(),
  value: Joi.string().required()
});

const variantSchema = Joi.object({
  sku: Joi.string().required(),
  attributes: Joi.object().pattern(Joi.string(), Joi.string()).required(),
  stock: Joi.number().integer().min(0).required(),
  price: Joi.number().positive()
});

const categoryOrBrandSchema = Joi.object({
  id: Joi.string().length(24).hex().required(),
  name: Joi.string().required()
});

const productSchema = Joi.object({
  name: Joi.string().min(2).max(200).required(),
  slug: Joi.string().required(),
  description: Joi.string().max(2000).required(),
  shortDescription: Joi.string().max(300).required(),
  price: Joi.number().positive().required(),
  discountPrice: Joi.number().positive().less(Joi.ref('price')).optional(),
  currency: Joi.string().valid("USD", "INR", "EUR").required(),
  stock: Joi.number().integer().min(0).required(),
  status: Joi.string().valid("AVAILABLE", "UNAVAILABLE").required(),

  category: categoryOrBrandSchema.required(),
  subCategory: categoryOrBrandSchema.optional(),

  brand: categoryOrBrandSchema.required(),

  images: Joi.array().items(imageSchema).min(1).required(),

  variants: Joi.array().items(variantSchema).optional(),

  attributes: Joi.array().items(attributeSchema).optional(),

  averageRating: Joi.number().min(0).max(5).optional(),
  numOfReviews: Joi.number().integer().min(0).optional(),

  isFeatured: Joi.boolean().default(false),
  isActive: Joi.boolean().default(true)
});

module.exports = productSchema;
