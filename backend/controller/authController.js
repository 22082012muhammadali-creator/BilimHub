const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { Op, fn, col, where: sequelizeWhere } = require("sequelize");
const { sequelize, User, Enrollment } = require("../models");
const { validateRegister, validateLogin, validateProfile } = require("../validations/authValidation");

function safeUser(user) {
  const data = user.toJSON();
  delete data.password;
  data.createdAt = data.createdAt
    ? new Date(data.createdAt).toISOString().slice(0, 10)
    : null;
  return data;
}

function createToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

exports.register = async (req, res, next) => {
  const { error, value } = validateRegister(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const user = await sequelize.transaction(async (transaction) => {
      const createdUser = await User.create({
        fullName: value.fullName,
        username: value.username,
        email: value.email,
        phone: value.phone,
        password: value.password,
        role: "student",
        isActive: true,
      }, { transaction });

      if (value.courseId) {
        await Enrollment.create({
          studentId: createdUser.id,
          courseId: value.courseId,
          status: "Kutilmoqda",
          progress: 0,
        }, { transaction });
      }

      return createdUser;
    });
    res.status(201).json({ token: createToken(user), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  const { error } = validateLogin(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const identifier = req.body.identifier.trim();
    const user = await User.findOne({
      where: {
        [Op.or]: [
          sequelizeWhere(fn("LOWER", col("username")), identifier.toLowerCase()),
          sequelizeWhere(fn("LOWER", col("email")), identifier.toLowerCase()),
        ],
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Username/email yoki parol noto‘g‘ri" });
    }

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) {
      return res.status(401).json({ message: "Username/email yoki parol noto‘g‘ri" });
    }

    res.status(200).json({ token: createToken(user), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
};

exports.logout = async (req, res) => {
  res.status(200).json({ message: "Tizimdan chiqildi" });
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    res.status(200).json(safeUser(user));
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  const { error, value } = validateProfile(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    await user.update({
      fullName: value.fullName,
      phone: value.phone,
      email: value.email || user.email,
    });
    res.status(200).json(safeUser(user));
  } catch (error) {
    next(error);
  }
};
