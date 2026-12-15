require("dotenv").config();
process.env.NODE_ENV = "test";

const test = require("node:test");
const assert = require("node:assert/strict");

const sequelize = require("../config/database");
const { Product } = require("../models");
const DomainProduct = require("../domain/models/Product");
const productRepository = require("../repositories/productRepository");

const { testProduct } = require("./fixtures/productFixture");

test("should create and persist a product in the database", async () => {
  await sequelize.authenticate();

  const product = await Product.create(testProduct);

  assert.ok(product.id);
  assert.strictEqual(product.name, testProduct.name);
  assert.strictEqual(Number(product.price), Number(testProduct.price));
  assert.strictEqual(product.stock, testProduct.stock);

  await product.destroy();
});

test("should retrieve an existing product from the database", async () => {
  const product = await Product.create(testProduct);

  try {
    const foundProduct = await Product.findByPk(product.id);

    assert.ok(foundProduct);
    assert.strictEqual(foundProduct.id, product.id);
    assert.strictEqual(foundProduct.name, testProduct.name);
    assert.strictEqual(Number(foundProduct.price), Number(testProduct.price));
    assert.strictEqual(foundProduct.stock, testProduct.stock);
  } finally {
    await product.destroy();
  }
});

test("should update an existing product in the database", async () => {
  const product = await Product.create(testProduct);

  try {
    await product.update({
      name: "Updated Product",
      price: 4500,
      stock: 20,
    });

    const updatedProduct = await Product.findByPk(product.id);

    assert.strictEqual(updatedProduct.name, "Updated Product");
    assert.strictEqual(Number(updatedProduct.price), 4500);
    assert.strictEqual(updatedProduct.stock, 20);
  } finally {
    await product.destroy();
  }
});

test("should delete an existing product from the database", async () => {
  const product = await Product.create(testProduct);

  await product.destroy();

  const deletedProduct = await Product.findByPk(product.id);

  assert.strictEqual(deletedProduct, null);
});

test("should return null when a product does not exist", async () => {
  const product = await Product.findByPk(
    "00000000-0000-4000-8000-000000000001",
  );

  assert.strictEqual(product, null);
});

test("should find products updated within a given time range", async () => {
  const product = await Product.create(testProduct);

  try {
    const since = new Date(Date.now() - 60 * 1000);
    const until = new Date(Date.now() + 60 * 1000);

    const updatedProducts = await productRepository.findUpdatedSince(
      since,
      until,
    );

    const foundProduct = updatedProducts.find((item) => item.id === product.id);

    assert.ok(foundProduct);
    assert.strictEqual(foundProduct.name, testProduct.name);
  } finally {
    await product.destroy();
  }
});

test("should retrieve products for order processing", async () => {
  const product1 = await Product.create(testProduct);
  const product2 = await Product.create({
    ...testProduct,
    name: "Second Test Product",
  });

  try {
    const products = await productRepository.findByIds([
      product1.id,
      product2.id,
    ]);

    assert.strictEqual(products.length, 2);
    assert.deepStrictEqual(
      products.map((product) => product.id).sort(),
      [product1.id, product2.id].sort(),
    );

    products.forEach((product) => {
      assert.ok(product instanceof DomainProduct);
    });
  } finally {
    await product1.destroy();
    await product2.destroy();
  }
});

test.after(async () => {
  await sequelize.close();
});
