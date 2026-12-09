const express = require("express");
const cors = require("cors");
require("dotenv").config();

const productRoutes = require("./routes/productRoutes");
const errorHandler = require("./middleware/errorHandler");
const db = require("./config/db");

const app = express();
const PORT = parseInt(process.env.PORT, 10) || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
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

app.use("/api/products", productRoutes);

app.use((req, res) => {
  return res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
