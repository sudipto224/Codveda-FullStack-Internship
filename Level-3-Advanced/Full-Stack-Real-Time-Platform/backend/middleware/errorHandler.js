const config = require("../config");

function errorHandler(err, req, res, next) {
  console.error("Error:", err.message);

  if (err.name === "SequelizeValidationError") {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: messages,
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    const fields = err.errors.map((e) => e.path);
    return res.status(409).json({
      success: false,
      message: "Duplicate entry. " + fields.join(", ") + " already exists.",
      errors: err.errors.map((e) => e.message),
    });
  }

  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(400).json({
      success: false,
      message: "Referenced record does not exist.",
    });
  }

  if (err.name === "JsonWebTokenError") {
    return res.status(401).json({
      success: false,
      message: "Invalid token.",
    });
  }

  if (err.name === "TokenExpiredError") {
    return res.status(401).json({
      success: false,
      message: "Token expired.",
    });
  }

  const status = err.statusCode || 500;
  return res.status(status).json({
    success: false,
    message: err.message || "Internal server error",
    ...(config.nodeEnv === "development" && { stack: err.stack }),
  });
}

function notFound(req, res) {
  return res.status(404).json({ success: false, message: "Route not found" });
}

module.exports = { errorHandler, notFound };
