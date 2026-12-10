const fs = require("fs");
const path = require("path");
const { Sequelize } = require("sequelize");
const UserModel = require("./User");
const CategoryModel = require("./Category");
const ProductModel = require("./Product");
const NotificationModel = require("./Notification");
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

// Build Sequelize dialect options. TLS is enabled only when explicitly opted
// in via DB_SSL_ENABLED=true (intended for remote managed databases such as
// TiDB Cloud Starter, which require TLS). Local MariaDB keeps working unchanged.
function buildDialectOptions() {
  if (process.env.DB_SSL_ENABLED !== "true") {
    return {};
  }

  // Trusted certificate validation is mandatory. rejectUnauthorized is always
  // true; it is never disabled, even for self-signed certificates.
  const ssl = {
    rejectUnauthorized: true,
    minVersion: "TLSv1.2",
  };

  // The CA certificate may be provided inline (PEM string) or as a path to a
  // PEM file (e.g. a Render secret file or mounted secret).
  const caSource = process.env.DB_TLS_CA || "";
  if (caSource) {
    try {
      ssl.ca = fs.existsSync(caSource) ? fs.readFileSync(caSource) : caSource;
    } catch (err) {
      throw new Error(`Failed to load TLS CA certificate: ${err.message}`);
    }
  }

  return { ssl };
}

const sequelize = new Sequelize(
  process.env.DB_NAME || "codveda_level3",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: "mysql",
    dialectOptions: buildDialectOptions(),
    logging: process.env.DB_LOGGING === "true" ? console.log : false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: false,
      freezeTableName: false,
    },
  }
);

const User = UserModel(sequelize);
const Category = CategoryModel(sequelize);
const Product = ProductModel(sequelize);
const Notification = NotificationModel(sequelize);

// Relationships
Category.hasMany(Product, {
  foreignKey: "categoryId",
  as: "products",
  onDelete: "RESTRICT",
});
Product.belongsTo(Category, {
  foreignKey: "categoryId",
  as: "category",
  onDelete: "RESTRICT",
});

User.hasMany(Notification, {
  foreignKey: "userId",
  as: "notifications",
  onDelete: "CASCADE",
});
Notification.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
  onDelete: "CASCADE",
});

async function connectDb() {
  try {
    await sequelize.authenticate();
    console.log("Connected to MariaDB database:", sequelize.config.database);
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = { sequelize, connectDb, User, Category, Product, Notification };
