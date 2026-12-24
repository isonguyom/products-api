const {
  expireReservations,
} = require("./expire-reservations");

async function main() {
  try {
    const result = await expireReservations();

    console.log("Reservation expiry completed:");
    console.log(result);
  } catch (error) {
    console.error("Reservation expiry failed:", error.message);
  }

  process.exit(0);
}

main();
