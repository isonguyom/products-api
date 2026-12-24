
const { confirmOrder } = require("./confirm-order");

async function main() {
  try {
    const result = await confirmOrder(5);

    console.log("Order confirmation successful:");
    console.log(result);
  } catch (error) {
    console.error("Order confirmation failed:", error.message);
  }

  process.exit(0);
}

main();
