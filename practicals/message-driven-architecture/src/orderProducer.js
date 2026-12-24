const MessageQueue = require("./messageQueue");

const queue = new MessageQueue();

function createOrder(order) {
  console.log("Order created:", order);

  queue.publish({
    event: "ORDER_CREATED",
    data: order,
  });
}

module.exports = {
  createOrder,
  queue,
};
