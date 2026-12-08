const productRepository = require("../repositories/productRepository");
const AppError = require("../utils/AppError");
const cacheService = require("./cacheService");

function createError(message, statusCode) {
  return new AppError(message, statusCode);
}

async function getAllProducts(page, limit) {
  const cacheKey = `products:page:${page}:limit:${limit}`;

  const cachedProducts = await cacheService.get(cacheKey);

  if (cachedProducts) {
    return cachedProducts;
  }

  const products = await productRepository.findAll(page, limit);

  await cacheService.set(cacheKey, products);

  return products;
}

async function getProductById(id) {
  return productRepository.findById(id);
}

async function createProduct(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw createError("A valid request body is required", 400);
  }

  const { name, price } = input;

  if (typeof name !== "string" || name.trim() === "") {
    throw createError("A valid product name is required", 400);
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    throw createError("Price must be a positive number", 400);
  }

  const product = await productRepository.create({
    name: name.trim(),
    price,
  });

  await cacheService.invalidateByPattern("products:*");

  return product;
}

async function updateProduct(id, input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw createError("A valid request body is required", 400);
  }

  const updates = {};

  if ("name" in input) {
    if (typeof input.name !== "string" || input.name.trim() === "") {
      throw createError("A valid product name is required", 400);
    }

    updates.name = input.name.trim();
  }

  if ("price" in input) {
    if (
      typeof input.price !== "number" ||
      !Number.isFinite(input.price) ||
      input.price <= 0
    ) {
      throw createError("Price must be a positive number", 400);
    }

    updates.price = input.price;
  }

  if (Object.keys(updates).length === 0) {
    throw createError("Provide at least one field to update", 400);
  }

  const product = await productRepository.update(id, updates);

  await cacheService.invalidateByPattern("products:*");

  return product;
}

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
};
