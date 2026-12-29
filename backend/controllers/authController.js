const bcrypt = require("bcrypt");
const crypto = require("crypto");
const User = require("../models/user.js");
const { validateSignupData } = require("../utils/validation.js");
const sendEmail = require("../utils/sendEmail.js");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 8 * 60 * 60 * 1000,
});

const publicUser = (user) => {
  const data = user.toObject();
  delete data.password;
  return data;
};

const signup = async (req, res, next) => {
  try {
    validateSignupData(req);
    const { firstName, lastName, emailId, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await new User({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
    }).save();
    const token = await user.getJWT();
    res.cookie("token", token, cookieOptions());
    res.json({
      success: true,
      message: "User Added successfully",
      data: publicUser(user),
    });
  } catch (err) {
    err.statusCode = 400;
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ emailId: req.body.emailId });
    if (!user || !(await user.validatePassword(req.body.password)))
      throw new Error("Invalid credentials");
    const token = await user.getJWT();
    res.cookie("token", token, cookieOptions());
    res.json({
      success: true,
      message: "Login successful",
      data: publicUser(user),
    });
  } catch (err) {
    err.statusCode = 401;
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie("token", cookieOptions());
    res.json({ success: true, message: "Logged out successfully", data: null });
  } catch (err) {
    next(err);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ emailId: req.body.emailId });
    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 404;
      throw err;
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
    await user.save();
    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    await sendEmail(
      user.emailId,
      "Reset Password",
      `<h2>Password Reset</h2><p>Click below link:</p><a href="${resetLink}">Reset Password</a><p>Valid for 15 minutes.</p>`,
    );
    res
      .status(200)
      .json({
        success: true,
        message: "Reset link sent successfully",
        data: null,
      });
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({
      resetPasswordToken: req.params.token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) {
      const err = new Error("Invalid or expired token");
      err.statusCode = 400;
      throw err;
    }
    if (!req.body.newPassword || req.body.newPassword.length < 8) {
      const err = new Error("Password must contain at least 8 characters");
      err.statusCode = 400;
      throw err;
    }
    user.password = await bcrypt.hash(req.body.newPassword, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res
      .status(200)
      .json({ success: true, message: "Password reset succesful", data: null });
  } catch (err) {
    next(err);
  }
};

module.exports = { signup, login, logout, forgotPassword, resetPassword };
