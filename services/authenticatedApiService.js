const apiClient = require("../utils/apiClient");

async function getAccount() {
  const apiKey = process.env.EXTERNAL_API_KEY;

  if (!apiKey) {
    throw new Error("External API key is not configured.");
  }

  return apiClient.get("/account", {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
}

module.exports = {
  getAccount,
};