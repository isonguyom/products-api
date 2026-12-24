const FailureSimulator = require("./failureSimulator");

const simulator = new FailureSimulator();

async function getProduct() {
  return {
    id: 1,
    name: "Laptop",
    price: 500000,
  };
}

async function runDemo() {
  console.log("\n--- Normal Operation ---");

  try {
    const product = await simulator.execute(
      "product-service",
      getProduct
    );

    console.log("Product:", product);
  } catch (error) {
    console.log("Error:", error.message);
  }

  console.log("\n--- Simulate Service Crash ---");

  simulator.setFailure("product-service", "crash");

  try {
    await simulator.execute("product-service", getProduct);
  } catch (error) {
    console.log("Error:", error.message);
  }

  console.log("\n--- Simulate Timeout ---");

  simulator.setFailure("product-service", "timeout");

  try {
    await simulator.execute("product-service", getProduct);
  } catch (error) {
    console.log("Error:", error.message);
  }

  console.log("\n--- Simulate Slow Response ---");

  simulator.setFailure("product-service", "slow");

  const start = Date.now();

  try {
    const product = await simulator.execute(
      "product-service",
      getProduct
    );

    console.log("Product:", product);
    console.log("Response time:", Date.now() - start, "ms");
  } catch (error) {
    console.log("Error:", error.message);
  }

  console.log("\n--- Recover Service ---");

  simulator.clearFailure("product-service");

  try {
    const product = await simulator.execute(
      "product-service",
      getProduct
    );

    console.log("Product:", product);
  } catch (error) {
    console.log("Error:", error.message);
  }
}

runDemo();