const { Sequelize } = require("sequelize");
const { buildDialectOptions } = require("../config/tls");
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

async function initDatabase() {
  const tempSequelize = new Sequelize(
    null,
    process.env.DB_USER || "root",
    process.env.DB_PASSWORD || "",
    {
      host: process.env.DB_HOST || "127.0.0.1",
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      dialect: "mysql",
      dialectOptions: buildDialectOptions(),
      logging: false,
    }
  );

  try {
    await tempSequelize.authenticate();
    await tempSequelize.query(
      `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || "codveda_level3"}\``
    );
    console.log("Database ensured:", process.env.DB_NAME || "codveda_level3");
  } catch (err) {
    console.error("Failed to ensure database:", err.message);
    await tempSequelize.close();
    process.exit(1);
  } finally {
    await tempSequelize.close();
  }
}

module.exports = { initDatabase };
