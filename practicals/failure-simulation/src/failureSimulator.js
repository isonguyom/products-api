class FailureSimulator {
  constructor() {
    this.failures = {};
  }

  setFailure(serviceName, failureType) {
    this.failures[serviceName] = failureType;

    console.log(
      `${serviceName} failure set to: ${failureType}`
    );
  }

  clearFailure(serviceName) {
    delete this.failures[serviceName];

    console.log(`${serviceName} failure cleared`);
  }

  async execute(serviceName, operation) {
    const failure = this.failures[serviceName];

    if (failure === "crash") {
      throw new Error(`${serviceName} is unavailable`);
    }

    if (failure === "timeout") {
      await new Promise((resolve) =>
        setTimeout(resolve, 3000)
      );

      throw new Error(`${serviceName} request timed out`);
    }

    if (failure === "slow") {
      await new Promise((resolve) =>
        setTimeout(resolve, 2000)
      );
    }

    return operation();
  }
}

module.exports = FailureSimulator;