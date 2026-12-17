const { User } = require("../models");

exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ["password"] } });
    const data = users.map((user) => {
      const item = user.toJSON();
      item.createdAt = item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : null;
      return item;
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.getStudents = async (req, res, next) => {
  try {
    const users = await User.findAll({
      where: { role: "student" },
      attributes: { exclude: ["password"] },
    });
    const data = users.map((user) => {
      const item = user.toJSON();
      item.createdAt = item.createdAt ? new Date(item.createdAt).toISOString().slice(0, 10) : null;
      return item;
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    await user.destroy();
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
};
