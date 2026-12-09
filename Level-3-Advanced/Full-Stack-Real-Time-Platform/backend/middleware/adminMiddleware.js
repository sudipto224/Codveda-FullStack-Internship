const { authenticateToken, authorizeRoles } = require("./authMiddleware");

const adminOnly = [authenticateToken, authorizeRoles("admin")];
const userOnly = [authenticateToken, authorizeRoles("user")];
const adminOrUser = [authenticateToken, authorizeRoles("admin", "user")];

module.exports = { adminOnly, userOnly, adminOrUser, authenticateToken, authorizeRoles };
