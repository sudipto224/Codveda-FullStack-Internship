const { DataTypes } = require("sequelize");

module.exports = (sequelize) => {
  const Product = sequelize.define(
    "Product",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
          notEmpty: { msg: "Product name is required" },
          len: { args: [1, 100], msg: "Product name must be 1-100 characters" },
        },
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: null,
      },
      price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
          isDecimal: { msg: "Price must be a valid number" },
          min: { args: [0.01], msg: "Price must be positive" },
        },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          isInt: { msg: "Stock must be an integer" },
          min: { args: [0], msg: "Stock must be a non-negative integer" },
        },
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
        validate: {
          notNull: { msg: "Category is required" },
          isInt: { msg: "Category ID must be an integer" },
        },
      },
    },
    {
      tableName: "products",
      indexes: [
        {
          fields: ["categoryId"],
        },
        {
          fields: ["name"],
        },
      ],
    }
  );

  return Product;
};
