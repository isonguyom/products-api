const Bulkhead = require("./bulkhead");

const paymentBulkhead = new Bulkhead(2);
const notificationBulkhead = new Bulkhead(3);

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function processPayment(id) {
  return paymentBulkhead.execute(async () => {
    console.log(`Payment ${id} started`);

    await delay(2000);

    console.log(`Payment ${id} completed`);

    return `Payment ${id} successful`;
  });
}

async function sendNotification(id) {
  return notificationBulkhead.execute(async () => {
    console.log(`Notification ${id} started`);

    await delay(1000);

    console.log(`Notification ${id} sent`);

    return `Notification ${id} successful`;
  });
}

async function main() {
  console.log("\n--- Payment Service ---");

  const paymentResults = await Promise.allSettled([
    processPayment(1),
    processPayment(2),
    processPayment(3),
  ]);

  console.log("Payment results:", paymentResults);

  console.log("\n--- Notification Service ---");

  const notificationResults = await Promise.allSettled([
    sendNotification(1),
    sendNotification(2),
    sendNotification(3),
  ]);

  console.log("Notification results:", notificationResults);
}

main();