const test = require("node:test");
const assert = require("node:assert/strict");

async function getProduct(id) {
  if (!id) {
    throw new Error("Product ID is required");
  }

  return {
    id,
    name: "Test Laptop",
  };
}

async function connectToDatabase(shouldFail) {
  if (shouldFail) {
    throw new Error("Database connection failed");
  }

  return "Database connected";
}

async function retryOperation(operation, maxAttempts) {
  let attempts = 0;

  while (attempts < maxAttempts) {
    try {
      return await operation();
    } catch (error) {
      attempts++;
      if (attempts >= maxAttempts) {
        throw error;
      }
    }
  }
}

test("should reject when product ID is missing", async () => {
  await assert.rejects(
    getProduct(null),
    {
      message: "Product ID is required",
    }
  );
});

test("should return a product when ID is provided", async () => {
  const product = await getProduct("product-123");

  assert.strictEqual(product.id, "product-123");
  assert.strictEqual(product.name, "Test Laptop");
});

test("should reject when database connection fails", async () => {
  await assert.rejects(
    connectToDatabase(true),
    {
      message: "Database connection failed",
    }
  );
});

test("should retry operation and eventually succeed", async () => {
  let attemptCount = 0;

  const operation = async () => {
    attemptCount++;
    if (attemptCount < 3) {
      throw new Error("Operation failed");
    }
    return "Operation succeeded";
  };

  const result = await retryOperation(operation, 5);
  assert.strictEqual(result, "Operation succeeded");
  assert.strictEqual(attemptCount, 3);
});

test("should retry operation and eventually fail after max attempts", async () => {
  let attemptCount = 0;

  const operation = async () => {
    attemptCount++;
    throw new Error("Service unavailable");
  };

  await assert.rejects(
    retryOperation(operation, 3),
    {
      message: "Service unavailable",
    }
  );
  assert.strictEqual(attemptCount, 3);
});