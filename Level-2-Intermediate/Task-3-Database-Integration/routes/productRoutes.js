const express = require("express");
const router = express.Router();
const { Product, Category } = require("../models/index");
const { getAll, getById, create, update, remove } = require("../controllers/productController")({
  Product,
  Category,
});

router.get("/", getAll);
router.get("/:id", getById);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

module.exports = router;
