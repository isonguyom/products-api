const test = require("node:test");
const assert = require("node:assert/strict");

const createProductUseCase = require("../../application/products/createProduct");

test("should create a product and invalidate the cache", async () => {
  let savedProduct = null;
  let cacheInvalidated = false;

  const productRepository = {
    async create(product) {
      savedProduct = product;
      return product;
    },
  };

  const cacheService = {
    async invalidateByPattern(pattern) {
      assert.equal(pattern, "products:*");
      cacheInvalidated = true;
    },
  };

  const createProduct = createProductUseCase({
    productRepository,
    cacheService,
  });

  const result = await createProduct.execute({
    name: "  Laptop  ",
    price: 1500,
    stock: 10,
  });

  assert.equal(result.name, "Laptop");
  assert.equal(result.price, 1500);
  assert.equal(result.stock, 10);

  assert.equal(savedProduct, result);
  assert.equal(cacheInvalidated, true);
});

test("should reject invalid product data before repository creation", async () => {
  let repositoryCalled = false;

  const productRepository = {
    async create() {
      repositoryCalled = true;
    },
  };

  const cacheService = {
    async invalidateByPattern() {},
  };

  const createProduct = createProductUseCase({
    productRepository,
    cacheService,
  });

  await assert.rejects(
    createProduct.execute({
      name: "",
      price: 1500,
    }),
    /Product name is required/,
  );

  assert.equal(repositoryCalled, false);
});

test("should not invalidate cache when repository creation fails", async () => {
  let cacheInvalidated = false;

  const productRepository = {
    async create() {
      throw new Error("Database connection failed");
    },
  };

  const cacheService = {
    async invalidateByPattern() {
      cacheInvalidated = true;
    },
  };

  const createProduct = createProductUseCase({
    productRepository,
    cacheService,
  });

  await assert.rejects(
    createProduct.execute({
      name: "Laptop",
      price: 1500,
    }),
    /Database connection failed/,
  );

  assert.equal(cacheInvalidated, false);
});