const WebSocket = require("ws");
const jwt = require("jsonwebtoken");

const { publishEvent, subscribeToEvents } = require("./realtimePubSubService");

const JWT_SECRET = process.env.JWT_SECRET;

let wss;
let redisSubscriber;
let heartbeatInterval;

const userConnections = new Map();
const groupConnections = new Map();

function registerConnection(userId, ws) {
  if (!userConnections.has(userId)) {
    userConnections.set(userId, new Set());
  }

  userConnections.get(userId).add(ws);
}

function unregisterConnection(userId, ws) {
  const connections = userConnections.get(userId);

  if (!connections) {
    return;
  }

  connections.delete(ws);

  if (connections.size === 0) {
    userConnections.delete(userId);
  }
}

function sendNotificationToUser(userId, notification) {
  const connections = userConnections.get(userId);

  if (!connections) {
    return 0;
  }

  const message = JSON.stringify({
    type: "notification",
    data: notification,
  });

  let deliveredCount = 0;

  connections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(message);
      deliveredCount++;
    }
  });

  return deliveredCount;
}

function broadcastToLocalClients(message) {
  const payload = JSON.stringify(message);

  let deliveredCount = 0;

  wss.clients.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
      deliveredCount++;
    }
  });

  return deliveredCount;
}

async function broadcastToAll(message) {
  return publishEvent(message);
}

function joinGroup(groupId, ws) {
  if (!groupConnections.has(groupId)) {
    groupConnections.set(groupId, new Set());
  }

  groupConnections.get(groupId).add(ws);
}

function joinUserConnectionsToGroup(userId, groupId) {
  const connections = userConnections.get(userId);

  if (!connections) {
    return 0;
  }

  let joinedCount = 0;

  connections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      joinGroup(groupId, ws);
      joinedCount++;
    }
  });

  return joinedCount;
}

function leaveGroup(groupId, ws) {
  const connections = groupConnections.get(groupId);

  if (!connections) {
    return;
  }

  connections.delete(ws);

  if (connections.size === 0) {
    groupConnections.delete(groupId);
  }
}

function removeConnectionFromAllGroups(ws) {
  groupConnections.forEach((connections, groupId) => {
    connections.delete(ws);

    if (connections.size === 0) {
      groupConnections.delete(groupId);
    }
  });
}

function broadcastToGroup(groupId, message) {
  const connections = groupConnections.get(groupId);

  if (!connections) {
    return 0;
  }

  const payload = JSON.stringify(message);

  let deliveredCount = 0;

  connections.forEach((ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
      deliveredCount++;
    }
  });

  return deliveredCount;
}

async function initializeWebSocketServer(server) {
  wss = new WebSocket.Server({
    noServer: true,
    maxPayload: 64 * 1024,
  });

  redisSubscriber = await subscribeToEvents((event) => {
    broadcastToLocalClients(event);
  });

  console.log("WebSocket Redis subscriber connected");

  server.on("upgrade", (req, socket, head) => {
    if (req.url !== "/ws") {
      socket.destroy();
      return;
    }

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    const token = authHeader.substring(7);

    if (!JWT_SECRET) {
      socket.write("HTTP/1.1 500 Internal Server Error\r\n\r\n");
      socket.destroy();
      return;
    }

    let decoded;

    try {
      decoded = jwt.verify(token, JWT_SECRET);
    } catch {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    if (!decoded.sub) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      ws.userId = decoded.sub;
      wss.emit("connection", ws, req);
    });
  });

  wss.on("connection", (ws, req) => {
    registerConnection(ws.userId, ws);

    ws.isAlive = true;

    ws.on("pong", () => {
      ws.isAlive = true;
    });

    ws.send(
      JSON.stringify({
        type: "connected",
        message: "WebSocket connection established",
      }),
    );

    ws.on("close", () => {
      unregisterConnection(ws.userId, ws);
      removeConnectionFromAllGroups(ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error.message);
    });
  });

  heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (!ws.isAlive) {
        ws.terminate();
        return;
      }

      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeatInterval);
  });

  return wss;
}

async function closeWebSocketServer() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }

  if (redisSubscriber) {
    await redisSubscriber.quit();
    redisSubscriber = null;
  }

  if (!wss) return;

  const websocketServer = wss;

  // Ask all connected clients to close gracefully.
  websocketServer.clients.forEach((ws) => {
    ws.close(1001, "Server shutting down");
  });

  // Give clients up to 5 seconds to complete the close handshake.
  await new Promise((resolve) => {
    const timeout = setTimeout(() => {
      websocketServer.clients.forEach((ws) => {
        ws.terminate();
      });
    }, 5000);

    websocketServer.close(() => {
      clearTimeout(timeout);
      resolve();
    });
  });

  wss = null;
}

module.exports = {
  initializeWebSocketServer,
  sendNotificationToUser,
  broadcastToAll,
  broadcastToLocalClients,
  joinGroup,
  leaveGroup,
  broadcastToGroup,
  removeConnectionFromAllGroups,
  joinUserConnectionsToGroup,
  closeWebSocketServer,
};
