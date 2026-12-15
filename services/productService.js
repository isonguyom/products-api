const createProductService = require("./productServiceFactory");

const productRepository = require("../repositories/productRepository");
const cacheService = require("./cacheService");
const productEventService = require("./productEventService");

const productService = createProductService({
  productRepository,
  cacheService,
  productEventService,
});

module.exports = productService;