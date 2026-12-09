const { User } = require("../models");

exports.getAll = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });
    return res.json({ success: true, users });
  } catch (err) {
    throw err;
  }
};
