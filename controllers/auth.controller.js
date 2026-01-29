const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const logger = require("../config/logger");

const signToken = (userId) => jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  logger.info("Register attempt", { requestId: req.requestId, emailMasked: email?.slice(0, 2) + "***" });

  if (!name || !email || !password) throw new AppError("name, email, password kerak!", 400);

  const exists = await User.findOne({ email });
  if (exists) {
    logger.warn("Register failed: email exists", { requestId: req.requestId, emailMasked: email.slice(0, 2) + "***" });
    throw new AppError("Bu email bilan user bor!", 409);
  }

  const user = await User.create({ name, email, password });

  logger.info("Register success", { requestId: req.requestId, userId: user._id.toString() });

  res.status(201).json({
    success: true,
    message: "User yaratildi ✅",
    data: { id: user._id, name: user.name, email: user.email },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  logger.info("Login attempt", { requestId: req.requestId, emailMasked: email?.slice(0, 2) + "***" });

  if (!email || !password) throw new AppError("email va password kerak!", 400);

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    logger.warn("Login failed: user not found", { requestId: req.requestId, emailMasked: email.slice(0, 2) + "***" });
    throw new AppError("Email yoki parol xato!", 401);
  }

  const ok = await user.comparePassword(password);
  if (!ok) {
    logger.warn("Login failed: wrong password", { requestId: req.requestId, userId: user._id.toString() });
    throw new AppError("Email yoki parol xato!", 401);
  }

  const token = signToken(user._id.toString());

  logger.info("Login success", { requestId: req.requestId, userId: user._id.toString() });

  res.json({ success: true, token });
});
