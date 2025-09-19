const userService = require("../services/user.service");

async function register(req, res) {
  try {
    const { email, name, password, mobile, role } = req.body;
    const user = await userService.register(
      email,
      name,
      password,
      mobile,
      role
    );
    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const tokens = await userService.login(email, password);
    res.status(200).json(tokens);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}

async function getProfile(req, res) {
  try {
    const user = await userService.getProfile(req.user.userId);
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updateProfile(req, res) {
  try {
    const user = await userService.updateUser(req.user.userId, req.body);
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function refreshToken(req, res) {
  try {
    const { refreshToken } = req.body;
    const newAccessToken = await userService.refreshAccessToken(refreshToken);
    res.status(200).json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
}
async function forgotPasswordController(req, res) {
  try {
    const { email } = req.body;
    console.log(req.body);
    const token = await userService.forgotPassword(email);
    res.json({ message: "Password reset link sent to your email", token });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

async function resetPasswordController(req, res) {
  try {
    const { token, newPassword } = req.body;
    const message = await userService.resetPassword(token, newPassword);
    res.json({ message });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
async function verifyOTP(req, res) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const result = await userService.verifyUserOTP(email, otp);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
}
async function logout(req, res) {
  try {
    const message = await userService.logout(req.user.userId);
    res.json({ message });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  register,
  login,
  getProfile,
  refreshToken,
  forgotPasswordController,
  resetPasswordController,
  logout,
  updateProfile,
  verifyOTP,
};
