const { Category } = require("../models");

exports.getAll = async (req, res) => {
  try {
    const categories = await Category.findAll({
      order: [["name", "ASC"]],
    });
    return res.json({ success: true, categories });
  } catch (err) {
    throw err;
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description } = req.body;
    const category = await Category.create({ name, description });
    return res.status(201).json({ success: true, message: "Category created", category });
  } catch (err) {
    throw err;
  }
};

exports.update = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const { name, description } = req.body;
    if (name !== undefined) category.name = name;
    if (description !== undefined) category.description = description;
    await category.save();
    return res.json({ success: true, message: "Category updated", category });
  } catch (err) {
    throw err;
  }
};

exports.remove = async (req, res) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    await category.destroy();
    return res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    throw err;
  }
};
