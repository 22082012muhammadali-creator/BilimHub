exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Bu amalni bajarish huquqingiz yo‘q" });
    }
    next();
  };
};
