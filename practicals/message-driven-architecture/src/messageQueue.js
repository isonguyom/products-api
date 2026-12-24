class MessageQueue {
  constructor() {
    this.messages = [];
  }

  publish(message) {
    this.messages.push(message);

    console.log("Message published:", message);
  }

  consume() {
    return this.messages.shift();
  }

  startConsumer(callback, interval = 1000) {
    const timer = setInterval(() => {
      const message = this.consume();

      if (message) {
        callback(message);
      }
    }, interval);

    return () => clearInterval(timer);
  }
}

module.exports = MessageQueue;
