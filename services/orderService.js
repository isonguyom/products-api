const createOrderService = require("./orderServiceFactory");

const sequelize = require("../config/database");
const models = require("../models");
const productService = require("./productService");

const orderService = createOrderService({
  sequelize,
  models,
  productService,
});

module.exports = orderService;
