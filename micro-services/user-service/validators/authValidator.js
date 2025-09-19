
const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(3).max(20).required(),
  email: Joi.string().email().min(3).max(40).required(),
  password: Joi.string().min(8).max(128).required(),
  mobile: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .message("Mobile must be a valid 10-digit Indian number")
    .required(),
  role: Joi.string().valid("USER", "ADMIN").default("USER")
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  token: Joi.string().required(),
  newPassword: Joi.string().min(8).max(128).required(),
});

const verifyOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().required(),
});

module.exports = {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOTPSchema
};
