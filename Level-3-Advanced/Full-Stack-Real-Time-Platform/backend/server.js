const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const path = require("path");
require("dotenv").config();

const config = require("./config");
const { initDatabase } = require("./database/init");
const { sequelize, connectDb } = require("./models");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const { initSocket, getIo } = require("./sockets");
const { setupAdmin } = require("./database/setupAdmin");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();
const PORT = config.port;

// Export app for testing
module.exports = app;

// Only start the server when run directly (not when required by tests)
if (require.main === module) {
  start().catch((err) => {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
}

// Trust proxy (for secure cookies behind load balancers in production)
app.set("trust proxy", config.nodeEnv === "production");

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

// Route-specific rate limiters: auth and API endpoints have separate buckets
// so that API rate limiting cannot block authentication/session maintenance.
const authLoginLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: 30,
  message: {
    success: false,
    message: "Too many login attempts, please try again later",
  },
});

const authSessionLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
});

const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
});

// Apply auth rate limiters before route mounts
app.use("/api/auth/login", authLoginLimiter);
app.use("/api/auth/register", authLoginLimiter);
app.use("/api/auth/me", authSessionLimiter);
app.use("/api/auth/refresh", authSessionLimiter);
app.use("/api/auth/logout", authSessionLimiter);

// Health check
app.get("/api/health", async (_req, res) => {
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

// API routes
app.use("/api/products", apiLimiter, productRoutes);
app.use("/api/categories", apiLimiter, categoryRoutes);
app.use("/api/users", apiLimiter, userRoutes);
app.use("/api/notifications", apiLimiter, notificationRoutes);

// Auth routes (rate limiters already applied above for specific endpoints)
app.use("/api/auth", authRoutes);

// Serve the Vite production build from the same Express service (production only).
// Registered after all API and Socket.IO routes so API calls take precedence.
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "..", "frontend", "dist");
  app.use(express.static(distPath));
  // SPA fallback: serve index.html for any non-API route so React Router works.
  app.get("*", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

async function start() {
  await initDatabase();
  await connectDb();

  await sequelize.sync({ alter: false, force: false });
  console.log("Sequelize models synchronized (no destructive changes)");

  // Ensure exactly one administrator account exists (idempotent).
  // Promotes an existing admin-email user to admin, or creates one if absent.
  // Password is only set on creation; existing accounts are never modified.
  await setupAdmin();

  const server = app.listen(PORT, () => {
    console.log(`Backend running at http://localhost:${PORT}`);
  });

  initSocket(server);
  const io = getIo();
  app.set("io", io);
  console.log("Socket.IO initialized");
}
