const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { SALT_ROUNDS, MAX_LOGIN_ATTEMPTS, LOCK_TIME } = require("../utils");
const {
  sendPaswordResetEmail,
  sendResetSuccessMessage,
} = require("../utils/kafka.consumer");
const redisClient = require("../../redis/redis");
const RedisKeyPrefixes = require("../../redis/redisKeyPrefix");
const { generateOTP, saveOTP, verifyOTP } = require("./otp.service");
const { sendOTPEmail } = require("../utils/mailer");

async function register(email, name, password, mobile, role = "USER") {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = new User({
    email,
    name,
    mobile,
    password: hashedPassword,
    role,
    isVerified: false,
  });
  await user.save();
  const otp = generateOTP();
  await sendOTPEmail(email, otp);
  await saveOTP(email, otp);
  return {
    message: "User registered. Please verify OTP sent to email.",
    userId: user._id,
    email: user.email,
    name: user.name,
    mobile: user.mobile,
    isVerified: user.isVerified,
  };
}
async function login(email, password) {
  const user = await User.findOne({ email });
  if (!user) throw new Error("User not found");

  // Check if account is locked
  if (user.lockUntil && user.lockUntil > Date.now()) {
    throw new Error(
      `Account is locked. Try again after ${new Date(
        user.lockUntil
      ).toLocaleString()}`
    );
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    user.failedLoginAttempts += 1;

    // Lock account if max attempts exceeded
    if (user.failedLoginAttempts >= MAX_LOGIN_ATTEMPTS) {
      user.lockUntil = Date.now() + LOCK_TIME;
      await user.save();
      throw new Error(
        `Account locked due to too many failed attempts. Try again after ${new Date(
          user.lockUntil
        ).toLocaleString()}`
      );
    }

    await user.save();
    throw new Error("Invalid credentials");
  }

  // Reset failed attempts on successful login
  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  await user.save();
  const otp = generateOTP();
  await sendOTPEmail(user.email, otp);
  await saveOTP(user.email, otp);

  return {
    success: true,
    message: "Login successful. Please verify OTP sent to email.",
  };
}

async function refreshAccessToken(refreshToken) {
  try {
    const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const key = `${RedisKeyPrefixes.USER_REFRESH_TOKEN}:${payload.userId}`;
    const storedToken = await redisClient.get(key);
    if (!storedToken || storedToken !== refreshToken) {
      throw new Error("Refresh token revoked or invalid");
    }
    const newAccessToken = jwt.sign(
      {
        userId: payload.userId,
        username: payload.username,
        role: payload.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "5hr" }
    );
    return newAccessToken;
  } catch (err) {
    throw new Error("Invalid or expired refresh token");
  }
}

async function updateUser(userId, updates) {
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new Error("User not found");
  }
  Object.assign(user, updates);
  const cacheKey = `userProfile:${userId}`;
  await redisClient.del(cacheKey);
  return await user.save();
}

async function getProfile(userId) {
  const cacheKey = `${RedisKeyPrefixes.USER_PROFILE}:${userId}`;
  const cachedProfile = await redisClient.get(cacheKey);

  if (cachedProfile) {
    return JSON.parse(cachedProfile);
  }
  const user = await User.findById(userId).select("-password");
  if (!user) {
    throw new Error("User not found");
  }
  await redisClient.set(cacheKey, JSON.stringify(user), "EX", 60 * 60);

  console.log("Profile from MongoDB");
  return user;
}

async function forgotPassword(email) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  const token = crypto.randomBytes(32).toString("hex");
  const expires = Date.now() + 3600000;
  user.resetPasswordToken = token;
  user.resetPasswordExpires = expires;
  await user.save();
  // Send token via email (mocked)
  await sendPaswordResetEmail({
    email: user.email,
    mobile: user.mobile,
    link: `Password reset link: http://yourapp.com/reset-password/${token}`,
  });
  return token;
}
async function resetPassword(token, newPassword) {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) throw new Error("Invalid or expired token");

  user.password = await bcrypt.hash(newPassword, 10);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await sendResetSuccessMessage({
    name: user.name,
    mobile: user.mobile,
    msg: "Password has been reset successfully",
  });
  await user.save();

  return {
    message: "Password has been reset successfully",
  };
}
async function verifyUserOTP(email, otp) {
  const isValid = await verifyOTP(email, otp);
  if (!isValid) {
    throw new Error("Invalid or expired OTP");
  }

  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  if (!user.verified) {
    user.isVerified = true;
    await user.save();
  }

  const payload = {
    userId: user._id,
    username: user.username,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "1hr",
  });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
  const key = `${RedisKeyPrefixes.USER_REFRESH_TOKEN}:${user._id}`;
  await redisClient.set(key, refreshToken, "EX", 7 * 24 * 60 * 60);
  return {
    message: "OTP verified successfully",
    access_token: accessToken,
    refresh_token: refreshToken,
  };
}
async function logout(userId) {
  const key = `${RedisKeyPrefixes.USER_REFRESH_TOKEN}:${userId}`;
  await redisClient.del(key);
  return { message: "Logged out successfully" };
}

module.exports = {
  register,
  login,
  getProfile,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  logout,
  updateUser,
  verifyUserOTP,
};
