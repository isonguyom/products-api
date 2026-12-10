
const apiClient = require("../utils/apiClient");

async function getExternalProducts(limit = 10) {
  return apiClient.get(`/products?limit=${limit}`);
}

async function getExternalProductById(id) {
  return apiClient.get(`/products/${id}`);
}

module.exports = {
  getExternalProducts,
  getExternalProductById,
};
