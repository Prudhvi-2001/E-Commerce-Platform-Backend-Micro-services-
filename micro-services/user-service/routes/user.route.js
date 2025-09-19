const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");
const { authenticate } = require("../middlewares/auth.middleware");
const {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOTPSchema
} = require("../validators/authValidator");
const validate = require("../middlewares/validator.middleware");
router.post("/register", validate(registerSchema), userController.register);
router.post("/login", validate(loginSchema), userController.login);
router.get("/profile", authenticate, userController.getProfile);
router.put("/update-profile", authenticate, userController.updateProfile);
router.post("/refresh-token", userController.refreshToken);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  userController.forgotPasswordController
);
router.post(
  "/reset-password",
  validate(resetPasswordSchema),
  userController.resetPasswordController
);
router.post("/verify-otp",validate(verifyOTPSchema), userController.verifyOTP);
router.post("/logout", authenticate, userController.logout);

module.exports = router;
