function processNotification(message) {
  if (!message) {
    console.log("No messages available.");
    return;
  }

  if (message.event === "ORDER_CREATED") {
    const order = message.data;

    console.log(
      `Notification: Order ${order.id} created for ${order.customer}`
    );
  }
}

module.exports = processNotification;
