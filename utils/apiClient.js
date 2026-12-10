const ExternalApiError = require("./ExternalApiError");
const circuitBreaker = require("./circuitBreaker");

const BASE_URL = "https://dummyjson.com";
const MAX_ATTEMPTS = 3;

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function requestWithRetry(endpoint, options = {}) {
  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 5000);

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "GET",
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...options.headers,
        },
      });

      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;

        const error = new ExternalApiError(
          `External API returned status ${response.status}.`,
          502,
          "EXTERNAL_API_HTTP_ERROR",
        );

        error.retryable = retryable;
        throw error;
      }

      return await response.json();
    } catch (error) {
      if (error instanceof ExternalApiError) {
        lastError = error;
      } else if (error.name === "AbortError") {
        lastError = new ExternalApiError(
          "External API request timed out.",
          504,
          "EXTERNAL_API_TIMEOUT",
        );
      } else {
        lastError = new ExternalApiError(
          "Unable to connect to the external API.",
          502,
          "EXTERNAL_API_NETWORK_ERROR",
        );
      }

      const shouldRetry =
        lastError.code !== "EXTERNAL_API_HTTP_ERROR" ||
        lastError.retryable === true;

      if (!shouldRetry || attempt === MAX_ATTEMPTS) {
        throw lastError;
      }

      await wait(500 * 2 ** (attempt - 1));
    } finally {
      clearTimeout(timeout);
    }
  }
}

async function get(endpoint, options = {}) {
  return circuitBreaker.executeRequest(() =>
    requestWithRetry(endpoint, options),
  );
}

module.exports = { get };
