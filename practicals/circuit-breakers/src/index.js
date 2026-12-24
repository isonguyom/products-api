const CircuitBreaker = require("./circuitBreaker");

const circuitBreaker = new CircuitBreaker(3, 3000);

let serviceAvailable = false;

function callPaymentService() {
  if (!serviceAvailable) {
    throw new Error("Payment service is unavailable");
  }

  return "Payment processed successfully";
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log("\n--- Simulating Service Failures ---");

  // Three consecutive failures
  for (let i = 1; i <= 3; i++) {
    try {
      circuitBreaker.execute(callPaymentService);
    } catch (error) {
      console.log(`Request ${i} failed:`, error.message);
    }
  }

  console.log("\n--- Circuit Is Open ---");

  try {
    circuitBreaker.execute(callPaymentService);
  } catch (error) {
    console.log("Request blocked:", error.message);
  }

  console.log("\n--- Waiting For Recovery ---");

  await delay(3500);

  serviceAvailable = true;

  console.log("\n--- Testing Recovered Service ---");

  try {
    const result = circuitBreaker.execute(callPaymentService);
    console.log(result);
  } catch (error) {
    console.log("Recovery failed:", error.message);
  }
}

main();