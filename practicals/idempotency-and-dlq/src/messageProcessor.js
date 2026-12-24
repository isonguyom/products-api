class MessageProcessor {
  constructor() {
    this.processedMessages = new Set();
  }

  process(message) {
    if (this.processedMessages.has(message.id)) {
      console.log(`Duplicate message ignored: ${message.id}`);
      return false;
    }

    console.log(`Processing message: ${message.id}`);

    this.processedMessages.add(message.id);

    return true;
  }
}

module.exports = MessageProcessor;