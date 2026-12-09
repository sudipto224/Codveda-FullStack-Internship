const db = require("../config/db");

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const validateProduct = (req, res, next) => {
  const { name, description, price, stock } = req.body;

  const errors = [];

  if (name === undefined || name === null || String(name).trim() === "") {
    errors.push("name is required");
  }

  if (description !== undefined && description !== null && typeof description !== "string") {
    errors.push("description must be a string");
  }

  if (price === undefined || price === null) {
    errors.push("price is required");
  } else if (typeof price !== "number" || !isFinite(price) || price < 0) {
    errors.push("price must be a positive number");
  }

  if (stock === undefined || stock === null) {
    errors.push("stock is required");
  } else if (!Number.isInteger(stock) || stock < 0) {
    errors.push("stock must be a non-negative integer");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  req.validated = {
    name: String(name).trim(),
    description: description === undefined ? null : String(description).trim(),
    price: Number(price),
    stock: Number(stock),
  };

  next();
};

const getAllProducts = catchAsync(async (req, res) => {
  const [rows] = await db.query("SELECT * FROM products ORDER BY id DESC");
  return res.status(200).json({ success: true, count: rows.length, data: rows });
});

const getProductById = catchAsync(async (req, res, next) => {
  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [
    req.params.id,
  ]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  return res.status(200).json({ success: true, data: rows[0] });
});

const createProduct = catchAsync(async (req, res) => {
  const { name, description, price, stock } = req.validated;

  const [result] = await db.query(
    "INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)",
    [name, description, price, stock]
  );

  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [
    result.insertId,
  ]);

  return res.status(201).json({ success: true, message: "Product created", data: rows[0] });
});

const updateProduct = catchAsync(async (req, res, next) => {
  const [rows] = await db.query("SELECT * FROM products WHERE id = ?", [
    req.params.id,
  ]);

  if (rows.length === 0) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  const { name, description, price, stock } = req.validated;

  await db.query(
    "UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?",
    [name, description, price, stock, req.params.id]
  );

  const [updated] = await db.query("SELECT * FROM products WHERE id = ?", [
    req.params.id,
  ]);

  return res.status(200).json({ success: true, message: "Product updated", data: updated[0] });
});

const deleteProduct = catchAsync(async (req, res, next) => {
  const [result] = await db.query("DELETE FROM products WHERE id = ?", [
    req.params.id,
  ]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  return res.status(200).json({ success: true, message: "Product deleted" });
});

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  validateProduct,
};
