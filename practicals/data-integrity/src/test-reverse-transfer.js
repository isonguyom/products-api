const { reverseTransfer } = require("./reverse-transfer");

async function main() {
  try {
    const result = await reverseTransfer(1);

    console.log("Transfer reversal successful:");
    console.log(result);
  } catch (error) {
    console.error("Transfer reversal failed:", error.message);
  }

  process.exit(0);
}

main();
