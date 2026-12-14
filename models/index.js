const Customer = require("./customer");
const Product = require("./product");
const Order = require("./order");
const OrderItem = require("./orderItem");
const User = require("./User");
const RefreshToken = require("./RefreshToken");
const PasswordReset = require("./PasswordReset");
const AuditLog = require("./AuditLog");
const IdempotencyKey = require("./IdempotencyKey");
const OutboxEvent = require("./OutboxEvent");
const WebhookEvent = require("./WebhookEvent");
const Notification = require("./Notification");

// Customer - Order
Customer.hasMany(Order, {
  foreignKey: "customer_id",
  as: "orders",
});

Order.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

// Order - OrderItem
Order.hasMany(OrderItem, {
  foreignKey: "order_id",
  as: "items",
});

OrderItem.belongsTo(Order, {
  foreignKey: "order_id",
  as: "order",
});

// Product - OrderItem
Product.hasMany(OrderItem, {
  foreignKey: "product_id",
  as: "orderItems",
});

OrderItem.belongsTo(Product, {
  foreignKey: "product_id",
  as: "product",
});

// User - Customer
User.hasOne(Customer, {
  foreignKey: "user_id",
  as: "customer",
});

Customer.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

// User - RefreshToken
User.hasMany(RefreshToken, {
  foreignKey: "user_id",
  as: "refreshTokens",
});

RefreshToken.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

User.hasMany(PasswordReset, {
  foreignKey: "user_id",
  as: "passwordResets",
});

PasswordReset.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

User.hasMany(AuditLog, {
  foreignKey: "user_id",
  as: "auditLogs",
});

AuditLog.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

// Customer - IdempotencyKey
Customer.hasMany(IdempotencyKey, {
  foreignKey: "customer_id",
  as: "idempotencyKeys",
});

IdempotencyKey.belongsTo(Customer, {
  foreignKey: "customer_id",
  as: "customer",
});

// User - Notification
User.hasMany(Notification, {
  foreignKey: "user_id",
  as: "notifications",
  onDelete: "CASCADE",
});

Notification.belongsTo(User, {
  foreignKey: "user_id",
  as: "user",
});

module.exports = {
  Customer,
  Product,
  Order,
  OrderItem,
  User,
  RefreshToken,
  PasswordReset,
  AuditLog,
  IdempotencyKey,
  OutboxEvent,
  WebhookEvent,
  Notification,
};
