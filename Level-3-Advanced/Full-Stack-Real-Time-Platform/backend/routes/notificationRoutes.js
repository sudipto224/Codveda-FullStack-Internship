const express = require("express");
const router = express.Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const {
  getAll,
  create,
  markRead,
  markAllRead,
  getStats,
} = require("../controllers/notificationController");
const { validateNotification } = require("../middleware/validationMiddleware");
const { adminOnly, adminOrUser } = require("../middleware/adminMiddleware");

router.get("/", ...adminOrUser, asyncHandler(getAll));
router.get("/stats", ...adminOrUser, asyncHandler(getStats));
router.post("/", ...adminOnly, asyncHandler(validateNotification), asyncHandler(create));
router.patch("/:id/read", ...adminOrUser, asyncHandler(markRead));
router.patch("/read-all", ...adminOrUser, asyncHandler(markAllRead));

module.exports = router;
