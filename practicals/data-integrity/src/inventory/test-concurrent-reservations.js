const { reserveStock } = require("./reserve-stock");

async function main() {
  const requests = [
    reserveStock(1, 5),
    reserveStock(1, 5),
  ];

  const results = await Promise.allSettled(requests);

  results.forEach((result, index) => {
    console.log(`\nCustomer ${index + 1}:`);

    if (result.status === "fulfilled") {
      console.log("Reservation successful:");
      console.log(result.value);
    } else {
      console.log("Reservation failed:");
      console.log(result.reason.message);
    }
  });

  process.exit(0);
}

main();
