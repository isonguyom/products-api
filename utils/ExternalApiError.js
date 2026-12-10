class ExternalApiError extends Error {
  constructor(message, statusCode, code) {
    super(message);

    this.name = "ExternalApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    this.isCircuitBreakerFailure = true;
  }
}

module.exports = ExternalApiError;