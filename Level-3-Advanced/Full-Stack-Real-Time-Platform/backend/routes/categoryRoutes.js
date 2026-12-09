const express = require("express");
const router = express.Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const {
  getAll,
  create,
  update,
  remove,
} = require("../controllers/categoryController");
const { validateCategory } = require("../middleware/validationMiddleware");
const { adminOnly, adminOrUser } = require("../middleware/adminMiddleware");

router.get("/", ...adminOrUser, asyncHandler(getAll));
router.post("/", ...adminOnly, asyncHandler(validateCategory), asyncHandler(create));
router.put("/:id", ...adminOnly, asyncHandler(validateCategory), asyncHandler(update));
router.delete("/:id", ...adminOnly, asyncHandler(remove));

module.exports = router;
