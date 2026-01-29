const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const AppError = require("../utils/AppError");
const logger = require("../config/logger");

// GET /users/me
exports.me = asyncHandler(async (req, res) => {
  logger.debug("Get current user", { requestId: req.requestId, userId: req.user.id });

  const user = await User.findById(req.user.id);
  if (!user) throw new AppError("User topilmadi!", 404);

  res.json({ success: true, data: user });
});

// PUT /users/me
exports.updateMe = asyncHandler(async (req, res) => {
  const { name } = req.body;

  logger.info("Update profile attempt", { requestId: req.requestId, userId: req.user.id });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { name },
    { new: true, runValidators: true }
  );

  if (!user) throw new AppError("User topilmadi!", 404);

  logger.info("Update profile success", { requestId: req.requestId, userId: req.user.id });

  res.json({ success: true, data: user });
});

// DELETE /users/me
exports.deleteMe = asyncHandler(async (req, res) => {
  logger.warn("Delete account attempt", { requestId: req.requestId, userId: req.user.id });

  const user = await User.findByIdAndDelete(req.user.id);
  if (!user) throw new AppError("User topilmadi!", 404);

  logger.warn("Delete account success", { requestId: req.requestId, userId: req.user.id });

  res.json({ success: true, message: "User o‘chirildi ✅" });
});
