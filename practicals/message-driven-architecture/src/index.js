const { createOrder, queue } = require("./orderProducer");
const processNotification = require("./notificationConsumer");

// Start the background consumer
const stopConsumer = queue.startConsumer(processNotification);

// Publish two orders
createOrder({
  id: 101,
  customer: "Alice",
  product: "Laptop",
  quantity: 2,
});

createOrder({
  id: 102,
  customer: "Bob",
  product: "Keyboard",
  quantity: 1,
});

console.log("Order Service continues working...");

// Stop after both messages have time to process
setTimeout(() => {
  stopConsumer();
  console.log("Consumer stopped.");
}, 3500);