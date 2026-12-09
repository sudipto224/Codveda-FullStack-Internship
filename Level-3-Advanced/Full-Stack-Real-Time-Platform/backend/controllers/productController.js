const { Product, Category } = require("../models");

exports.getAll = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const search = req.query.search || "";
    const categoryId = req.query.categoryId || null;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where.name = { [require("sequelize").Op.like]: `%${search}%` };
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{ model: Category, as: "category", attributes: ["id", "name"] }],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return res.json({
      success: true,
      products: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    throw err;
  }
};

exports.getById = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [{ model: Category, as: "category", attributes: ["id", "name"] }],
    });
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.json({ success: true, product });
  } catch (err) {
    throw err;
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description, price, stock, categoryId } = req.body;

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ success: false, message: "Category not found" });
    }

    const product = await Product.create({ name, description, price, stock, categoryId });
    return res.status(201).json({ success: true, message: "Product created", product });
  } catch (err) {
    throw err;
  }
};

exports.update = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const { name, description, price, stock, categoryId } = req.body;
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ success: false, message: "Category not found" });
      }
      updateData.categoryId = categoryId;
    }

    await product.update(updateData);
    const updated = await Product.findByPk(req.params.id, {
      include: [{ model: Category, as: "category", attributes: ["id", "name"] }],
    });
    return res.json({ success: true, message: "Product updated", product: updated });
  } catch (err) {
    throw err;
  }
};

exports.remove = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    await product.destroy();
    return res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    throw err;
  }
};
