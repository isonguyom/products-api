
const { cancelOrder } = require("./cancel-order");

async function main() {
  try {
    const result = await cancelOrder(3);

    console.log("Order cancellation successful:");
    console.log(result);
  } catch (error) {
    console.error("Order cancellation failed:", error.message);
  }

  process.exit(0);
}

main();
