const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Token yo‘q. Kirish kerak!", 401);
  }

  const token = header.split(" ")[1];
  const payload = jwt.verify(token, process.env.JWT_SECRET);

  req.user = payload; // { id: ... }
  next();
}

module.exports = auth;
