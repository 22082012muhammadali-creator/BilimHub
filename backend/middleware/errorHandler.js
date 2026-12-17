exports.errorHandler = (error, req, res, next) => {
  if (error.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({ message: "Bu ma’lumot allaqachon mavjud" });
  }

  if (error.name === "SequelizeForeignKeyConstraintError") {
    return res.status(400).json({ message: "Bog‘langan ma’lumot mavjud emas yoki undan foydalanilmoqda" });
  }

  if (error.name === "SequelizeValidationError") {
    return res.status(400).json({ message: error.errors[0].message });
  }

  const status = error.status || error.statusCode;
  res.status(status >= 400 && status < 500 ? status : 500).json({
    message: status >= 400 && status < 500
      ? error.message
      : "Server xatoligi yuz berdi",
  });
};
