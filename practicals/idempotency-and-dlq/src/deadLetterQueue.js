class DeadLetterQueue {
  constructor() {
    this.messages = [];
  }

  add(message, error) {
    const deadLetter = {
      message,
      error: error.message,
      failedAt: new Date().toISOString(),
    };

    this.messages.push(deadLetter);

    console.log("Message moved to DLQ:", message.id);
  }

  getAll() {
    return this.messages;
  }
}

module.exports = DeadLetterQueue;