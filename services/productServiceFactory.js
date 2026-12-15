const AppError = require("../utils/AppError");
const createProductUseCase = require("../application/products/createProduct");
const ValidationError = require("../application/errors/ValidationError");

function createProductService({
  productRepository,
  cacheService,
  productEventService,
}) {
  const createProduct = createProductUseCase({
    productRepository,
    cacheService,
  });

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

  async function getProductsForOrder(productIds) {
    if (
      !Array.isArray(productIds) ||
      productIds.length === 0 ||
      productIds.some((id) => typeof id !== "string" || !id.trim())
    ) {
      throw createError("A valid list of product IDs is required", 400);
    }

    if (new Set(productIds).size !== productIds.length) {
      throw createError("Duplicate product IDs are not allowed", 400);
    }

    const products = await productRepository.findByIds(productIds);

    if (products.length !== productIds.length) {
      throw createError("One or more products were not found", 404);
    }

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      price: product.price,
    }));
  }

  async function createProductHandler(input) {
    try {
      return await createProduct.execute(input);
    } catch (error) {
      if (error instanceof ValidationError) {
        throw createError(error.message, 400);
      }

      throw error;
    }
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

    if ("stock" in input) {
      if (!Number.isInteger(input.stock) || input.stock < 0) {
        throw createError("Stock must be a non-negative integer", 400);
      }

      updates.stock = input.stock;
    }

    if (Object.keys(updates).length === 0) {
      throw createError("Provide at least one field to update", 400);
    }

    const product = await productRepository.update(id, updates);

    if (!product) {
      return null;
    }

    await cacheService.invalidateByPattern("products:*");
    await productEventService.publishProductUpdated(product);

    return product;
  }

  async function getProductUpdates(since, until = new Date()) {
    return productRepository.findUpdatedSince(since, until);
  }

  async function waitForProductUpdates(since, timeoutMs = 25000) {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const products = await getProductUpdates(since);

      if (products.length > 0) {
        return products;
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    return [];
  }

  return {
    getAllProducts,
    getProductById,
    getProductsForOrder,
    createProduct: createProductHandler,
    updateProduct,
    getProductUpdates,
    waitForProductUpdates,
  };
}

module.exports = createProductService;
