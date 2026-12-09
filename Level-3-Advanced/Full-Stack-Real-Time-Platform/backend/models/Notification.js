const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Notification = sequelize.define(
    "Notification",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
        validate: {
          notNull: { msg: "User is required" },
          isInt: { msg: "User ID must be an integer" },
        },
      },
      title: {
        type: DataTypes.STRING(200),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Notification title is required" },
          len: { args: [1, 200], msg: "Title must be 1-200 characters" },
        },
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
          notEmpty: { msg: "Notification message is required" },
        },
      },
      type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: "info",
        validate: {
          isIn: { args: [["info", "success", "warning", "error"]], msg: "Invalid notification type" },
        },
      },
      isRead: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      readAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
    },
    {
      tableName: "notifications",
      indexes: [
        { fields: ["userId"] },
        { fields: ["userId", "isRead"] },
        { fields: ["createdAt"] },
      ],
    }
  );

  return Notification;
};
