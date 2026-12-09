const express = require("express");
const router = express.Router();
const { asyncHandler } = require("../middleware/asyncHandler");
const {
  register,
  login,
  logout,
  me,
  refresh,
} = require("../controllers/authController");
const { authenticateToken } = require("../middleware/authMiddleware");
const { authenticateRefreshToken } = require("../middleware/authMiddleware");
const { validateRegistration, validateLogin } = require("../middleware/validationMiddleware");

router.post("/register", asyncHandler(validateRegistration), asyncHandler(register));
router.post("/login", asyncHandler(validateLogin), asyncHandler(login));
router.post("/refresh", asyncHandler(authenticateRefreshToken), asyncHandler(refresh));
router.post("/logout", asyncHandler(logout));
router.get("/me", authenticateToken, asyncHandler(me));

module.exports = router;
