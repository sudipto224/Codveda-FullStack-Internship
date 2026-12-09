const validator = require("validator");

const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = [];

  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters");
  }
  if (!email || !validator.isEmail(email)) {
    errors.push("A valid email is required");
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    errors.push("Password must be at least 6 characters");
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];
  if (!email || !validator.isEmail(email)) errors.push("A valid email is required");
  if (!password || typeof password !== "string" || password.length < 1) {
    errors.push("Password is required");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  next();
};

const validateProduct = (req, res, next) => {
  const { name, description, price, stock, categoryId } = req.body;
  const errors = [];
  if (name !== undefined && (typeof name !== "string" || name.trim().length < 1)) {
    errors.push("Product name must be a non-empty string");
  }
  if (price !== undefined && price !== null) {
    const p = parseFloat(price);
    if (isNaN(p) || p <= 0) errors.push("A valid positive price is required");
  }
  if (stock !== undefined && stock !== null) {
    const s = parseInt(stock, 10);
    if (!Number.isInteger(s) || s < 0) errors.push("Stock must be a non-negative integer");
  }
  if (categoryId !== undefined && categoryId !== null) {
    if (isNaN(parseInt(categoryId, 10))) errors.push("A valid category is required");
  }
  // For creation, name, price, stock, categoryId are required
  if (req.method === "POST") {
    if (!name || typeof name !== "string" || name.trim().length < 1) errors.push("Product name is required");
    if (price === undefined || price === null || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      errors.push("A valid positive price is required");
    }
    if (stock === undefined || stock === null || !Number.isInteger(parseInt(stock, 10)) || parseInt(stock, 10) < 0) {
      errors.push("Stock must be a non-negative integer");
    }
    if (!categoryId || isNaN(parseInt(categoryId, 10))) {
      errors.push("A valid category is required");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  next();
};

const validateCategory = (req, res, next) => {
  const { name, description } = req.body;
  const errors = [];
  if (!name || typeof name !== "string" || name.trim().length < 1) {
    errors.push("Category name is required");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  next();
};

const validateNotification = (req, res, next) => {
  const { userId, title, message, type } = req.body;
  const errors = [];
  if (!userId || isNaN(parseInt(userId, 10))) {
    errors.push("A valid user ID is required");
  }
  if (!title || typeof title !== "string" || title.trim().length < 1) {
    errors.push("Notification title is required");
  }
  if (!message || typeof message !== "string" || message.trim().length < 1) {
    errors.push("Notification message is required");
  }
  const allowedTypes = ["info", "success", "warning", "error"];
  if (type && !allowedTypes.includes(type)) {
    errors.push("Invalid notification type");
  }
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: "Validation failed", errors });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateProduct,
  validateCategory,
  validateNotification,
};
