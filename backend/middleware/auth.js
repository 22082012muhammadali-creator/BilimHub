const jwt = require("jsonwebtoken");
const { User } = require("../models");

exports.authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Avtorizatsiya talab qilinadi" });
  }

  let decoded;
  try {
    const token = header.split(" ")[1];
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: "Token noto‘g‘ri yoki muddati tugagan" });
  }

  try {
    const user = await User.findByPk(decoded.id, {
      attributes: ["id", "fullName", "role", "isActive"],
    });
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Foydalanuvchi faol emas" });
    }
    req.user = { id: user.id, fullName: user.fullName, role: user.role };
    next();
  } catch (error) {
    next(error);
  }
};

exports.authenticateOptional = async (req, res, next) => {
  if (!req.headers.authorization) return next();
  return exports.authenticate(req, res, next);
};
