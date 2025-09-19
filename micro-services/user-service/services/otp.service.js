const redisClient = require("../../redis/redis");
const RedisKeyPrefixes = require("../../redis/redisKeyPrefix");

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

async function saveOTP(email, otp, ttlInSeconds = 300) {
  const redisKey = `${RedisKeyPrefixes.USER_OTP}:${email}`;
  await redisClient.setEx(redisKey, ttlInSeconds, otp);
}

async function verifyOTP(email, enteredOtp) {
  const redisKey = `${RedisKeyPrefixes.USER_OTP}:${email}`;
  const savedOtp = await redisClient.get(redisKey);

  if (!savedOtp) return false;

  const isValid = savedOtp === enteredOtp;

  if (isValid) {
    await redisClient.del(redisKey);
  }

  return isValid;
}
module.exports = { generateOTP, saveOTP, verifyOTP };
