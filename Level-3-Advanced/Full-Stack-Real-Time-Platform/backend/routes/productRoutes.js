const express = require("express");
const router = express.Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require("../controllers/productController");
const { validateProduct } = require("../middleware/validationMiddleware");
const { adminOnly, adminOrUser } = require("../middleware/adminMiddleware");

router.get("/", ...adminOrUser, asyncHandler(getAll));
router.get("/:id", ...adminOrUser, asyncHandler(getById));
router.post("/", ...adminOnly, asyncHandler(validateProduct), asyncHandler(create));
router.put("/:id", ...adminOnly, asyncHandler(validateProduct), asyncHandler(update));
router.delete("/:id", ...adminOnly, asyncHandler(remove));

module.exports = router;
