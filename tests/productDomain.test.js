const test = require("node:test");
const assert = require("node:assert/strict");

const Product = require("../domain/models/Product");
const productMapper = require("../repositories/mappers/productMapper");
const productUpdateMapper = require("../repositories/mappers/productUpdateMapper");
const ProductUpdate = require("../domain/readModels/ProductUpdate");

test("should create a valid product", () => {
  const product = new Product({
    id: "product-1",
    name: " Laptop ",
    price: 1500,
    stock: 10,
  });

  assert.equal(product.id, "product-1");
  assert.equal(product.name, "Laptop");
  assert.equal(product.price, 1500);
  assert.equal(product.stock, 10);
});

test("should reject an empty product name", () => {
  assert.throws(
    () => new Product({ name: " ", price: 100 }),
    /Product name is required/,
  );
});

test("should reject a product name longer than 150 characters", () => {
  assert.throws(
    () => new Product({ name: "A".repeat(151), price: 100 }),
    /cannot exceed 150 characters/,
  );
});

test("should reject an invalid price", () => {
  assert.throws(
    () => new Product({ name: "Laptop", price: 0 }),
    /at least 0.01/,
  );
});

test("should reject negative stock", () => {
  assert.throws(
    () => new Product({ name: "Laptop", price: 100, stock: -1 }),
    /non-negative integer/,
  );
});

test("should update product price", () => {
  const product = new Product({ name: "Laptop", price: 100 });

  product.updatePrice(200);

  assert.equal(product.price, 200);
});

test("should reduce product stock", () => {
  const product = new Product({
    name: "Laptop",
    price: 100,
    stock: 10,
  });

  product.reduceStock(3);

  assert.equal(product.stock, 7);
});

test("should reject stock reduction beyond available stock", () => {
  const product = new Product({
    name: "Laptop",
    price: 100,
    stock: 5,
  });

  assert.throws(
    () => product.reduceStock(6),
    /Insufficient stock/,
  );

  assert.equal(product.stock, 5);
});

test("should map a plain database record to a domain product", () => {
  const record = {
    id: "product-1",
    name: "Laptop",
    price: "1500.00",
    stock: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const product = productMapper.toDomain(record);

  assert.ok(product instanceof Product);
  assert.equal(product.id, "product-1");
  assert.equal(product.name, "Laptop");
  assert.equal(product.price, 1500);
  assert.equal(product.stock, 10);
});

test("should return null when mapping a null record", () => {
  assert.equal(productMapper.toDomain(null), null);
});

test("should map a database record to a ProductUpdate read model", () => {
  const updatedAt = new Date().toISOString();

  const record = {
    id: "product-1",
    name: "Laptop",
    price: "1500.00",
    stock: 10,
    updatedAt,
  };

  const productUpdate = productUpdateMapper.toReadModel(record);

  assert.ok(productUpdate instanceof ProductUpdate);
  assert.equal(productUpdate.id, "product-1");
  assert.equal(productUpdate.price, 1500);
  assert.equal(productUpdate.stock, 10);
  assert.equal(productUpdate.updatedAt, updatedAt);
});

test("should return null when mapping a null update record", () => {
  assert.equal(productUpdateMapper.toReadModel(null), null);
});