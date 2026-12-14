const clients = new Map();

function addClient(clientId, res) {
  clients.set(clientId, res);
}

function removeClient(clientId) {
  clients.delete(clientId);
}

function getClientCount() {
  return clients.size;
}

function broadcast(eventName, payload) {
  const message = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;

  for (const [clientId, res] of clients) {
    if (res.destroyed || res.writableEnded) {
      removeClient(clientId);
      continue;
    }

    try {
      res.write(message);
    } catch (error) {
      removeClient(clientId);
    }
  }
}

module.exports = {
  addClient,
  removeClient,
  getClientCount,
  broadcast,
};