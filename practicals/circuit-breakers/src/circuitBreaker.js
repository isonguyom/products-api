class CircuitBreaker {
  constructor(failureThreshold = 3, resetTimeout = 5000) {
    this.failureThreshold = failureThreshold;
    this.resetTimeout = resetTimeout;

    this.failureCount = 0;
    this.state = "CLOSED";
    this.lastFailureTime = null;
  }

  execute(operation) {
    if (this.state === "OPEN") {
      const elapsedTime = Date.now() - this.lastFailureTime;

      if (elapsedTime < this.resetTimeout) {
        throw new Error("Circuit breaker is OPEN");
      }

      this.state = "HALF_OPEN";
      console.log("Circuit breaker: HALF_OPEN");
    }

    try {
      const result = operation();

      this.failureCount = 0;
      this.state = "CLOSED";
      this.lastFailureTime = null;

      if (this.state === "CLOSED") {
        console.log("Circuit breaker: CLOSED");
      }

      return result;
    } catch (error) {
      this.failureCount++;
      this.lastFailureTime = Date.now();

      if (
        this.failureCount >= this.failureThreshold ||
        this.state === "HALF_OPEN"
      ) {
        this.state = "OPEN";
        console.log("Circuit breaker: OPEN");
      }

      throw error;
    }
  }
}

module.exports = CircuitBreaker;