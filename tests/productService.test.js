const { test } = require("node:test");
const assert = require("node:assert/strict");

const createProductService = require("../services/productServiceFactory");

const fakeProducts = [
  { id: 1, name: "Laptop", price: 1500 },
  { id: 2, name: "Phone", price: 800 },
];

const fakeProductRepository = {
  async findAll(page, limit) {
    return {
      count: fakeProducts.length,
      rows: fakeProducts.slice((page - 1) * limit, page * limit),
    };
  },

  async findById(id) {
    return fakeProducts.find((product) => product.id === id) || null;
  },

  async create(input) {
    const product = {
      id: fakeProducts.length + 1,
      ...input,
    };

    fakeProducts.push(product);

    return product;
  },

  async update(id, updates) {
    const product = fakeProducts.find((item) => item.id === id);

    if (!product) {
      return null;
    }

    Object.assign(product, updates);

    return product;
  },

  async findUpdatedSince() {
    return [];
  },
};

const fakeCacheService = {
  async get() {
    return null;
  },

  async set() {},

  async invalidateByPattern() {},
};

const fakeProductEventService = {
  async publishProductUpdated() {},
};

const productService = createProductService({
  productRepository: fakeProductRepository,
  cacheService: fakeCacheService,
  productEventService: fakeProductEventService,
});

test("should retrieve a product by ID", async () => {
  const product = await productService.getProductById(1);

  assert.deepStrictEqual(product, {
    id: 1,
    name: "Laptop",
    price: 1500,
  });
});

test("should create a product and invalidate the cache", async () => {
  let cacheInvalidated = false;

  const testCacheService = {
    ...fakeCacheService,

    async invalidateByPattern(pattern) {
      assert.strictEqual(pattern, "products:*");
      cacheInvalidated = true;
    },
  };

  const testService = createProductService({
    productRepository: fakeProductRepository,
    cacheService: testCacheService,
    productEventService: fakeProductEventService,
  });

  const product = await testService.createProduct({
    name: "  Monitor  ",
    price: 500,
  });

  assert.strictEqual(product.name, "Monitor");
  assert.strictEqual(product.price, 500);
  assert.strictEqual(cacheInvalidated, true);
});

test("should update a product, invalidate cache, and publish an event", async () => {
  let cacheInvalidated = false;
  let publishedProduct = null;

  const testCacheService = {
    ...fakeCacheService,

    async invalidateByPattern(pattern) {
      assert.strictEqual(pattern, "products:*");
      cacheInvalidated = true;
    },
  };

  const testEventService = {
    async publishProductUpdated(product) {
      publishedProduct = product;
    },
  };

  const testService = createProductService({
    productRepository: fakeProductRepository,
    cacheService: testCacheService,
    productEventService: testEventService,
  });

  const product = await testService.updateProduct(1, {
    name: "Updated Laptop",
    price: 1700,
  });

  assert.strictEqual(product.name, "Updated Laptop");
  assert.strictEqual(product.price, 1700);
  assert.strictEqual(cacheInvalidated, true);
  assert.deepStrictEqual(publishedProduct, product);
});

test("should reject product creation with an invalid price", async () => {
  let repositoryCalled = false;

  const testRepository = {
    ...fakeProductRepository,

    async create(input) {
      repositoryCalled = true;
      return input;
    },
  };

  const testService = createProductService({
    productRepository: testRepository,
    cacheService: fakeCacheService,
    productEventService: fakeProductEventService,
  });

  await assert.rejects(
    testService.createProduct({
      name: "Laptop",
      price: -100,
    }),
    {
      message: "Price must be a positive number",
      statusCode: 400,
    },
  );

  assert.strictEqual(repositoryCalled, false);
});

test("should return null when updating a product that does not exist", async () => {
  const testService = createProductService({
    productRepository: fakeProductRepository,
    cacheService: fakeCacheService,
    productEventService: fakeProductEventService,
  });

  const product = await testService.updateProduct(999, {
    name: "Unknown Product",
  });

  assert.strictEqual(product, null);
});

test("should return cached products without querying the repository", async () => {
  const cachedProducts = [
    { id: 10, name: "Cached Laptop", price: 2000 },
  ];

  let repositoryCalled = false;

  const testRepository = {
    ...fakeProductRepository,

    async findAll() {
      repositoryCalled = true;
      return { count: 0, rows: [] };
    },
  };

  const testCacheService = {
    async get() {
      return cachedProducts;
    },

    async set() {},

    async invalidateByPattern() {},
  };

  const testService = createProductService({
    productRepository: testRepository,
    cacheService: testCacheService,
    productEventService: fakeProductEventService,
  });

  const result = await testService.getAllProducts(1, 10);

  assert.deepStrictEqual(result, cachedProducts);
  assert.strictEqual(repositoryCalled, false);
});

test("should return products for order processing", async () => {
  const products = [
    {
      id: "product-1",
      name: "Laptop",
      price: 1500,
      stock: 10,
    },
    {
      id: "product-2",
      name: "Mouse",
      price: 50,
      stock: 20,
    },
  ];

  let receivedIds;

  const productRepository = {
    findByIds: async (ids) => {
      receivedIds = ids;
      return products;
    },
  };

  const cacheService = {
    get: async () => null,
    set: async () => {},
    invalidateByPattern: async () => {},
  };

  const productEventService = {
    publishProductUpdated: async () => {},
  };

  const service = createProductService({
    productRepository,
    cacheService,
    productEventService,
  });

  const requestedIds = ["product-1", "product-2"];

  const result = await service.getProductsForOrder(requestedIds);

  assert.deepStrictEqual(receivedIds, requestedIds);

  assert.deepStrictEqual(result, [
    {
      id: "product-1",
      name: "Laptop",
      price: 1500,
    },
    {
      id: "product-2",
      name: "Mouse",
      price: 50,
    },
  ]);

  assert.strictEqual(result.length, 2);
  assert.ok(!("stock" in result[0]));
});

test("should reject an empty product ID list", async () => {
  const productRepository = {
    findByIds: async () => {
      throw new Error("Repository should not be called");
    },
  };

  const cacheService = {
    get: async () => null,
    set: async () => {},
    invalidateByPattern: async () => {},
  };

  const productEventService = {
    publishProductUpdated: async () => {},
  };

  const service = createProductService({
    productRepository,
    cacheService,
    productEventService,
  });

  await assert.rejects(
    service.getProductsForOrder([]),
    {
      message: "A valid list of product IDs is required",
    },
  );
});

test("should reject duplicate product IDs", async () => {
  const productRepository = {
    findByIds: async () => {
      throw new Error("Repository should not be called");
    },
  };

  const cacheService = {
    get: async () => null,
    set: async () => {},
    invalidateByPattern: async () => {},
  };

  const productEventService = {
    publishProductUpdated: async () => {},
  };

  const service = createProductService({
    productRepository,
    cacheService,
    productEventService,
  });

  await assert.rejects(
    service.getProductsForOrder(["product-1", "product-1"]),
    {
      message: "Duplicate product IDs are not allowed",
    },
  );
});

test("should reject when one or more products are not found", async () => {
  const productRepository = {
    findByIds: async () => [
      {
        id: "product-1",
        name: "Laptop",
        price: 1500,
        stock: 10,
      },
    ],
  };

  const cacheService = {
    get: async () => null,
    set: async () => {},
    invalidateByPattern: async () => {},
  };

  const productEventService = {
    publishProductUpdated: async () => {},
  };

  const service = createProductService({
    productRepository,
    cacheService,
    productEventService,
  });

  await assert.rejects(
    service.getProductsForOrder(["product-1", "product-2"]),
    {
      message: "One or more products were not found",
      statusCode: 404,
    },
  );
});
