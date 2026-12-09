const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { initDatabase } = require("./database/init");
const { sequelize, connectDb } = require("./models/index");
const errorHandler = require("./middleware/errorHandler");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.status(200).json({
      success: true,
      message: "Server is running",
      database: "connected",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Server is running",
      database: "disconnected",
      error: err.message,
    });
  }
});

app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);

app.use((req, res) => {
  return res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

async function start() {
  await initDatabase();
  await connectDb();

  await sequelize.sync({ alter: false, force: false });
  console.log("Sequelize models synchronized (no destructive changes)");

  app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err.message);
  process.exit(1);
});
