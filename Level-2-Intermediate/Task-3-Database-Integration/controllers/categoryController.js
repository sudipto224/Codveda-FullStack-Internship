const { Op } = require("sequelize");

const categoryController = ({ Category }) => {
  const catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

  const getAll = catchAsync(async (req, res) => {
    const categories = await Category.findAll({
      attributes: ["id", "name", "description", "createdAt", "updatedAt"],
      order: [["name", "ASC"]],
    });
    return res.status(200).json({ success: true, count: categories.length, data: categories });
  });

  const create = catchAsync(async (req, res) => {
    const { name, description } = req.body;

    if (!name || String(name).trim() === "") {
      return res.status(400).json({ success: false, message: "Category name is required" });
    }

    const category = await Category.create({
      name: String(name).trim(),
      description: description === undefined ? null : String(description).trim(),
    });

    return res.status(201).json({ success: true, message: "Category created", data: category });
  });

  return { getAll, create };
};

module.exports = categoryController;
