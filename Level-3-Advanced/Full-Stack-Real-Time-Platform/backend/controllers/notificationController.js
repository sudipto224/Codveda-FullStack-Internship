const { Notification, User } = require("../models");

exports.getAll = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const offset = (page - 1) * limit;

    const where = { userId: req.user.id };
    const { count, rows } = await Notification.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return res.json({
      success: true,
      notifications: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    });
  } catch (err) {
    throw err;
  }
};

exports.create = async (req, res) => {
  try {
    const io = req.app.get("io");
    const { userId, title, message, type } = req.body;

    const targetUser = await User.findByPk(userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const notification = await Notification.create({
      userId,
      title,
      message,
      type: type || "info",
      isRead: false,
    });

    const created = await Notification.findByPk(notification.id, {
      include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
    });

    if (io) {
      io.to(`user_${userId}`).emit("notification", {
        id: created.id,
        userId,
        title: created.title,
        message: created.message,
        type: created.type,
        isRead: created.isRead,
        createdAt: created.createdAt,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Notification created and delivered",
      notification: created,
    });
  } catch (err) {
    throw err;
  }
};

exports.markRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
    return res.json({ success: true, message: "Notification marked as read", notification });
  } catch (err) {
    throw err;
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await Notification.update(
      { isRead: true, readAt: new Date() },
      { where: { userId: req.user.id, isRead: false } }
    );
    return res.json({ success: true, message: "All notifications marked as read" });
  } catch (err) {
    throw err;
  }
};

exports.getStats = async (req, res) => {
  try {
    const total = await Notification.count({ where: { userId: req.user.id } });
    const unread = await Notification.count({ where: { userId: req.user.id, isRead: false } });
    return res.json({ success: true, total, unread });
  } catch (err) {
    throw err;
  }
};
