const express = require("express");
const router = express.Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const { getAll } = require("../controllers/userController");
const { adminOnly } = require("../middleware/adminMiddleware");

router.get("/", ...adminOnly, asyncHandler(getAll));

module.exports = router;
