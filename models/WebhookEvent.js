
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const WebhookEvent = sequelize.define(
  "WebhookEvent",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    provider: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    event_id: {
      type: DataTypes.STRING,
      allowNull: false,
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
      type: DataTypes.ENUM("pending", "processed", "failed"),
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
    indexes: [
      {
        unique: true,
        fields: ["provider", "event_id"],
      },
    ],
  },
);

module.exports = WebhookEvent;
