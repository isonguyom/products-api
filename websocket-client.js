const WebSocket = require("ws");
const fs = require("node:fs");
const path = require("node:path");

const API_URL = "http://localhost:8080/api/products";
const WS_URL = "ws://localhost:8080/ws";
const TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlZTk0ZTlkYS00MDhmLTQ5YjMtODE3ZC1mN2RlMTVjYzVjY2QiLCJyb2xlIjoiY3VzdG9tZXIiLCJpYXQiOjE3OTcyNTIwODYsImV4cCI6MTc5NzI1Mjk4Nn0.WL2jHNLYT4jG0i3So69taPcVZA9nMTar1M_40C8DlZs";

let ws;
let reconnectDelay = 1000;
let reconnectTimer = null;

const MAX_RECONNECT_DELAY = 30000;
const CHECKPOINT_FILE = path.join(__dirname, "websocket-checkpoint.json");

let lastChecked = loadCheckpoint();
const processedUpdates = {};

function loadCheckpoint() {
  try {
    if (!fs.existsSync(CHECKPOINT_FILE)) {
      return new Date(0).toISOString();
    }

    const savedData = fs.readFileSync(CHECKPOINT_FILE, "utf8");
    const checkpoint = JSON.parse(savedData);

    if (
      typeof checkpoint.lastChecked !== "string" ||
      Number.isNaN(Date.parse(checkpoint.lastChecked))
    ) {
      throw new Error("Invalid checkpoint timestamp");
    }

    return new Date(checkpoint.lastChecked).toISOString();
  } catch (error) {
    console.error("Failed to load checkpoint:", error.message);
    return new Date(0).toISOString();
  }
}

function saveCheckpoint(timestamp) {
  try {
    const checkpoint = {
      lastChecked: timestamp,
    };

    fs.writeFileSync(
      CHECKPOINT_FILE,
      JSON.stringify(checkpoint, null, 2),
      "utf8",
    );

    console.log("Checkpoint saved:", timestamp);
    return true;
  } catch (error) {
    console.error("Failed to save checkpoint:", error.message);
    return false;
  }
}

function processProductUpdate(product) {
  const productId = product.id;
  const updatedAt = product.updatedAt;

  const lastProcessed = processedUpdates[productId];

  // Ignore duplicate or older updates.
  if (lastProcessed && updatedAt <= lastProcessed) {
    console.log(`Skipping duplicate update: ${product.name}`);
    return false;
  }

  // Record the latest processed timestamp.
  processedUpdates[productId] = updatedAt;

  console.log("Processing product update:", product);

  return true;
}

async function recoverMissedUpdates(since) {
  try {
    const response = await fetch(
      `${API_URL}/updates?since=${encodeURIComponent(since)}`,
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Recovery failed: HTTP ${response.status}`);
    }

    const result = await response.json();
    if (
      typeof result.recoveryWatermark !== "string" ||
      Number.isNaN(Date.parse(result.recoveryWatermark))
    ) {
      throw new Error("Invalid recovery watermark received");
    }

    console.log("Recovered updates:", result.count);

    for (const product of result.data) {
      processProductUpdate(product);
    }

    const checkpointSaved = saveCheckpoint(result.recoveryWatermark);

    if (!checkpointSaved) {
      throw new Error("Could not persist recovery checkpoint");
    }

    lastChecked = result.recoveryWatermark;

    return true;
  } catch (error) {
    console.error("Update recovery error:", error.message);
    return false;
  }
}

function connect() {
  // Prevent multiple simultaneous connections.
  if (ws && ws.readyState === WebSocket.OPEN) {
    return;
  }

  ws = new WebSocket(WS_URL, {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  });

  ws.on("open", async () => {
    console.log("Connected to WebSocket server");

    reconnectDelay = 1000;

    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }

    await recoverMissedUpdates(lastChecked);
  });

  ws.on("message", (data) => {
    let message;

    try {
      message = JSON.parse(data.toString());
    } catch (error) {
      console.error("Invalid WebSocket message:", error.message);
      return;
    }

    if (message.type === "product-updated") {
      processProductUpdate(message.data);
      return;
    }

    console.log("Received:", message);
  });

  ws.on("close", (code, reason) => {
    console.log(`Disconnected: ${code} ${reason.toString()}`);

    scheduleReconnect();
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error.message);
  });
}

function scheduleReconnect() {
  // Prevent multiple simultaneous reconnect timers.
  if (reconnectTimer) {
    return;
  }

  console.log(`Reconnecting in ${reconnectDelay / 1000} seconds...`);

  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, reconnectDelay);

  // Double the delay for the next attempt.
  reconnectDelay = Math.min(reconnectDelay * 2, MAX_RECONNECT_DELAY);
}

connect();
