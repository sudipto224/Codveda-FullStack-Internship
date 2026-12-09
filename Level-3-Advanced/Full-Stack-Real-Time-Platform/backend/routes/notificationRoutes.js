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
const { adminOnly, userOnly } = require("../middleware/adminMiddleware");

router.get("/", ...userOnly, asyncHandler(getAll));
router.get("/stats", ...userOnly, asyncHandler(getStats));
router.post("/", ...adminOnly, asyncHandler(validateNotification), asyncHandler(create));
router.patch("/:id/read", ...userOnly, asyncHandler(markRead));
router.patch("/read-all", ...userOnly, asyncHandler(markAllRead));

module.exports = router;
