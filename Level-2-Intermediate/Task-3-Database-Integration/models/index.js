const { Sequelize } = require("sequelize");
const CategoryModel = require("./Category");
const ProductModel = require("./Product");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DB_NAME || "codveda_level2",
  process.env.DB_USER || "root",
  process.env.DB_PASSWORD || "",
  {
    host: process.env.DB_HOST || "127.0.0.1",
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    dialect: "mysql",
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

const Category = CategoryModel(sequelize);
const Product = ProductModel(sequelize);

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

async function connectDb() {
  try {
    await sequelize.authenticate();
    console.log("Connected to MariaDB database:", sequelize.config.database);
  } catch (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
}

module.exports = { sequelize, connectDb, Category, Product };
