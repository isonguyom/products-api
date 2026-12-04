const AppError = require("../utils/AppError");

async function fetchExternalData(url) {
  const maxRetries = 3;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 5000);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new AppError(
          `Failed to fetch data from external API: ${response.statusText}`,
          response.status,
        );
      }

      return await response.json();
    } catch (error) {
      if (
        error.statusCode >= 400 &&
        error.statusCode < 500 &&
        error.statusCode !== 429
      ) {
        throw error;
      }
      if (attempt === maxRetries) {
        throw error;
      }

      await new Promise((resolve) => {
        setTimeout(resolve, 1000);
      });
    } finally {
      clearTimeout(timeout);
    }
  }
}

module.exports = { fetchExternalData };
