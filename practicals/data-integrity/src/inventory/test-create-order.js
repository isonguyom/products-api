const { createOrder } = require("./create-order");

async function main() {
  try {
    const result = await createOrder({
      customerId: 1,
      items: [
        { productId: 1, quantity: 1 },
        { productId: 2, quantity: 1 },
      ],
    });

    console.log("Order created successfully:");
    console.log(result);
  } catch (error) {
    console.error("Order creation failed:", error.message);
  }

  process.exit(0);
}

main();