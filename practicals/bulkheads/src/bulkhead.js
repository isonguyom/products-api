class Bulkhead {
  constructor(maxConcurrent) {
    this.maxConcurrent = maxConcurrent;
    this.activeCount = 0;
  }

  async execute(operation) {
    if (this.activeCount >= this.maxConcurrent) {
      throw new Error("Bulkhead limit reached");
    }

    this.activeCount++;

    try {
      return await operation();
    } finally {
      this.activeCount--;
    }
  }
}

module.exports = Bulkhead;