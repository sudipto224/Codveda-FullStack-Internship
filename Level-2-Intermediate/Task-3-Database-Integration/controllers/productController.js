const { Op } = require("sequelize");

const productController = ({ Product, Category }) => {
  const catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

  const getAll = catchAsync(async (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;
    const search = req.query.search ? String(req.query.search).trim() : "";
    const categoryId = req.query.categoryId ? parseInt(req.query.categoryId, 10) : null;

    const where = {};

    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
      attributes: [
        "id",
        "name",
        "description",
        "price",
        "stock",
        "categoryId",
        "createdAt",
        "updatedAt",
      ],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return res.status(200).json({
      success: true,
      count: rows.length,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
      data: rows,
    });
  });

  const getById = catchAsync(async (req, res) => {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: "category",
          attributes: ["id", "name"],
        },
      ],
    });

    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    return res.status(200).json({ success: true, data: product });
  });

  const create = catchAsync(async (req, res) => {
    const { name, description, price, stock, categoryId } = req.body;

    if (!name || String(name).trim() === "") {
      return res.status(400).json({ success: false, message: "Product name is required" });
    }

    if (price === undefined || price === null) {
      return res.status(400).json({ success: false, message: "Price is required" });
    }

    const priceNum = parseFloat(price);
    if (!isFinite(priceNum) || priceNum <= 0) {
      return res.status(400).json({ success: false, message: "Price must be positive" });
    }

    const stockNum = parseInt(stock, 10);
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      return res.status(400).json({ success: false, message: "Stock must be a non-negative integer" });
    }

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ success: false, message: "Selected category does not exist" });
    }

    const product = await Product.create({
      name: String(name).trim(),
      description: description === undefined ? null : String(description).trim(),
      price: priceNum,
      stock: stockNum,
      categoryId: parseInt(categoryId, 10),
    });

    const created = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: "category", attributes: ["id", "name"] },
      ],
    });

    return res.status(201).json({ success: true, message: "Product created", data: created });
  });

  const update = catchAsync(async (req, res) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const { name, description, price, stock, categoryId } = req.body;

    if (name !== undefined) {
      if (String(name).trim() === "") {
        return res.status(400).json({ success: false, message: "Product name is required" });
      }
      product.name = String(name).trim();
    }

    if (description !== undefined) {
      product.description = String(description).trim();
    }

    if (price !== undefined) {
      const priceNum = parseFloat(price);
      if (!isFinite(priceNum) || priceNum <= 0) {
        return res.status(400).json({ success: false, message: "Price must be positive" });
      }
      product.price = priceNum;
    }

    if (stock !== undefined) {
      const stockNum = parseInt(stock, 10);
      if (!Number.isInteger(stockNum) || stockNum < 0) {
        return res.status(400).json({ success: false, message: "Stock must be a non-negative integer" });
      }
      product.stock = stockNum;
    }

    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ success: false, message: "Selected category does not exist" });
      }
      product.categoryId = parseInt(categoryId, 10);
    }

    await product.save();

    const updated = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: "category", attributes: ["id", "name"] },
      ],
    });

    return res.status(200).json({ success: true, message: "Product updated", data: updated });
  });

  const remove = catchAsync(async (req, res) => {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    await product.destroy();
    return res.status(200).json({ success: true, message: "Product deleted" });
  });

  return { getAll, getById, create, update, remove };
};

module.exports = productController;
