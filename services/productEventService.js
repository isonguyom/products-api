const sseService = require("./sseService");
const websocketService = require("./websocketService");

async function publishProductUpdated(product) {
  sseService.broadcast("product-updated", product);

  await websocketService.broadcastToAll({
    type: "product-updated",
    data: product,
  });
}

module.exports = {
  publishProductUpdated,
};