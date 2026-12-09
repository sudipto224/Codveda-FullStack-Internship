const express = require("express");
const router = express.Router();
const { Category } = require("../models/index");
const { getAll, create } = require("../controllers/categoryController")({ Category });

router.get("/", getAll);
router.post("/", create);

module.exports = router;
