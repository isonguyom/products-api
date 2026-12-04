require("dotenv").config();
process.env.NODE_ENV = "test";

const test = require("node:test");
const assert = require("node:assert/strict");

const supertest = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

const productService = require("../services/productService");
const { User, RefreshToken } = require("../models");
const { registerUser } = require("../services/authService");

const orderQueue = require("../queues/orderQueue");
const sequelize = require("../config/database");
const redisConnection = require("../config/redis");

const request = supertest(app);

test("should return 404 error when route is not found", async () => {
  const response = await request.get("/api/does-not-exist");

  assert.strictEqual(response.statusCode, 404);
  assert.strictEqual(response.body.status, "fail");
  assert.strictEqual(response.body.message, "Route not found");
});

test("should return 200 when route is found", async () => {
  const response = await request.get("/api/health");


  assert.strictEqual(response.statusCode, 200);
  assert.strictEqual(response.body.status, "ok");
  assert.strictEqual(response.body.checks.api, "ok");
  assert.strictEqual(response.body.checks.database, "ok");
  assert.strictEqual(response.body.checks.redis, "ok");
  assert.ok(response.body.timestamp);
});

test("should return 404 error when product is not found", async () => {
  const response = await request.get(
    "/api/products/00000000-0000-4000-8000-000000000001",
  );

  assert.strictEqual(response.statusCode, 404);
  assert.strictEqual(response.body.error, "Product not found");
});

test("verify that the API returns an existing product with HTTP 200", async () => {
    // First, create a product to ensure it exists
    const newProduct = await productService.createProduct({
        name: "Test Product",
        price: 1500,
    }); 

    // Then, fetch the product to verify it exists
    const response = await request.get(`/api/products/${newProduct.id}`);

    assert.strictEqual(response.statusCode, 200);
    assert.ok(response.body.data);
    assert.strictEqual(response.body.data.id, newProduct.id);
    assert.strictEqual(response.body.data.name, "Test Product");
    assert.strictEqual(Number(response.body.data.price), 1500);
});

test("should create a new product and return it with HTTP 201", async () => {
  const newProductData = {
  name: "API Created Product",
  price: 2500
};

  const response = await request
    .post("/api/products")
    .send(newProductData)
    .set("Accept", "application/json");

    assert.strictEqual(response.statusCode, 201);
    assert.ok(response.body.data);
    assert.strictEqual(response.body.data.name, newProductData.name);
    assert.strictEqual(Number(response.body.data.price), newProductData.price);
});

test("should return 400 error when creating a product with a missing name", async () => {
  const invalidProductData = {
  price: 2500
};

  const response = await request
    .post("/api/products")
    .send(invalidProductData)
    .set("Accept", "application/json");

    assert.strictEqual(response.statusCode, 400);
    assert.strictEqual(response.body.message, "A valid product name is required");
});

test("should return 400 error when creating a product with an invalid price", async () => {
  const invalidProductData = {
  name: "Invalid Price Product",
  price: -500
};

  const response = await request
    .post("/api/products")
    .send(invalidProductData)
    .set("Accept", "application/json");

    assert.strictEqual(response.statusCode, 400);
    assert.strictEqual(response.body.message, "Price must be a positive number");
});

test("should return 401 when fetching products without authentication", async () => {
  const response = await request.get("/api/products");

  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(
    response.body.message,
    "Authorization header missing or malformed"
  );
});

test("should return 401 when authorization header is malformed", async () => {
  const response = await request
    .get("/api/products")
    .set("Authorization", "InvalidToken");

  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(
    response.body.message,
    "Authorization header missing or malformed"
  );
});

test("should return 401 when JWT is invalid", async () => {
  const response = await request
    .get("/api/products")
    .set("Authorization", "Bearer invalid.jwt.token");

  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.message, "Invalid or expired token");
});

test("should return 401 when JWT has expired", async () => {
  const expiredToken = jwt.sign(
    { sub: "test-user-id", role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: -1 }
  );

  const response = await request
    .get("/api/products")
    .set("Authorization", `Bearer ${expiredToken}`);

  assert.strictEqual(response.statusCode, 401);
  assert.strictEqual(response.body.message, "Invalid or expired token");
});

test("should allow access when JWT is valid", async () => {
  const validToken = jwt.sign(
    { sub: "test-user-id", role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const response = await request
    .get("/api/products")
    .set("Authorization", `Bearer ${validToken}`);

  assert.strictEqual(response.statusCode, 200);
});

test("should return 401 when login credentials are invalid", async () => {
  const response = await request
    .post("/api/auth/login")
    .send({
      email: "nonexistent@example.com",
      password: "WrongPassword123",
    });

  assert.strictEqual(response.statusCode, 401);
});

test("should successfully log in a registered user", async () => {
  const testUser = {
    name: "Login Test User",
    email: "login-test@example.com",
    password: "TestPassword123",
  };

  let user;

  try {
    user = await registerUser(testUser);

    const response = await request
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    assert.strictEqual(response.statusCode, 200);
    assert.ok(response.body.accessToken);
    assert.ok(response.body.refreshToken);
    assert.strictEqual(response.body.data.email, testUser.email);
  } finally {
    if (user) {
      await RefreshToken.destroy({
        where: { user_id: user.id },
      });

      await User.destroy({
        where: { id: user.id },
      });
    }
  }
});

test("should return 403 when a customer accesses the admin users endpoint", async () => {
  const customerToken = jwt.sign(
    { sub: "test-customer-id", role: "customer" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const response = await request
    .get("/api/admin/users")
    .set("Authorization", `Bearer ${customerToken}`);

  assert.strictEqual(response.statusCode, 403);
  assert.strictEqual(
    response.body.message,
    "You do not have permission to perform this action"
  );
});

test("should allow an admin to access the admin users endpoint", async () => {
  const adminToken = jwt.sign(
    { sub: "test-admin-id", role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const response = await request
    .get("/api/admin/users")
    .set("Authorization", `Bearer ${adminToken}`);

  assert.strictEqual(response.statusCode, 200);
});

test.after(async () => {
  await orderQueue.close();
  await sequelize.close();
  await redisConnection.quit();
});