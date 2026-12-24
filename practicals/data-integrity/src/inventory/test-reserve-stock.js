const { reserveStock } = require("./reserve-stock");

async function main() {
  try {
    const result = await reserveStock(1, 8);

    console.log("Reservation result:");
    console.log(result);
  } catch (error) {
    console.error("Reservation failed:", error.message);
  }

  process.exit(0);
}

main();