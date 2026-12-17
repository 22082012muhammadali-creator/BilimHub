const { Category } = require("../models");
const { validateCategory } = require("../validations/commonValidation");

exports.getAll = async (req, res, next) => {
  try {
    res.status(200).json(await Category.findAll());
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error } = validateCategory(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const category = await Category.create(req.body);
    res.status(201).json(category);
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const { error } = validateCategory(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Kategoriya topilmadi" });
    await category.update(req.body);
    res.status(200).json(category);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ message: "Kategoriya topilmadi" });
    await category.destroy();
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
};
