const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const OutboxEvent = sequelize.define(
  "OutboxEvent",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    event_type: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    payload: {
      type: DataTypes.JSONB,
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM("pending", "processed"),
      defaultValue: "pending",
      allowNull: false,
    },

    processed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: true,
  },
);

module.exports = OutboxEvent;