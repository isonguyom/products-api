
const { DataTypes } = require("sequelize");

module.exports = {
  async up({ context: queryInterface }) {
    await queryInterface.addColumn("customers", "user_id", {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: "users",
        key: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
    });

    await queryInterface.addIndex("customers", ["user_id"], {
      unique: true,
      name: "customers_user_id_unique",
    });
  },

  async down({ context: queryInterface }) {
    await queryInterface.removeIndex(
      "customers",
      "customers_user_id_unique",
    );

    await queryInterface.removeColumn("customers", "user_id");
  },
};
