require("dotenv").config();

const http = require("node:http");
const mongoose = require("mongoose");

const app = require("./app");
const sequelize = require("./config/database");
const connectMongoDB = require("./config/mongodb");
const redisConnection = require("./config/redis");
const {
  initializeWebSocketServer,
  closeWebSocketServer,
} = require("./services/websocketService");

// Register Sequelize models before syncing.
require("./models");

const port = process.env.PORT || 8080;
const ENABLE_BACKGROUND_PROCESSING =
  process.env.ENABLE_BACKGROUND_PROCESSING !== "false";

const orderWorker = ENABLE_BACKGROUND_PROCESSING
  ? require("./workers/orderWorker")
  : null;

const webhookWorker = ENABLE_BACKGROUND_PROCESSING
  ? require("./workers/webhookWorker")
  : null;
const orderQueue = ENABLE_BACKGROUND_PROCESSING
  ? require("./queues/orderQueue")
  : null;

const webhookQueue = ENABLE_BACKGROUND_PROCESSING
  ? require("./queues/webhookQueue")
  : null;

const failedJobsQueue = ENABLE_BACKGROUND_PROCESSING
  ? require("./queues/failedJobsQueue")
  : null;

const processOutboxEvents = ENABLE_BACKGROUND_PROCESSING
  ? require("./processors/outboxProcessor")
  : null;
const logger = require("./utils/logger");

let server;

let isProcessingOutbox = false;

let outboxInterval;
let isShuttingDown = false;

function startOutboxProcessor() {
  outboxInterval = setInterval(async () => {
    if (isProcessingOutbox) return;

    isProcessingOutbox = true;

    try {
      await processOutboxEvents();
    } catch (error) {
      logger.error({ err: error }, "Outbox processing cycle failed");
    } finally {
      isProcessingOutbox = false;
    }
  }, 5000);
}

async function startServer() {
  try {
    logger.info(
      { port, environment: process.env.NODE_ENV },
      "Starting application",
    );

    // Connect to PostgreSQL
    await sequelize.authenticate();

    logger.info("PostgreSQL connection established.");

    await sequelize.sync();

    logger.info("PostgreSQL tables synchronized.");

    // Connect to MongoDB
    await connectMongoDB();

    if (ENABLE_BACKGROUND_PROCESSING) {
      startOutboxProcessor();
    }

    // Start Express server after both connections succeed
    server = http.createServer(app);

    // Initialize WebSocket server and Redis subscription.
    await initializeWebSocketServer(server);

    server.listen(port, () => {
      logger.info({ port }, "Server started successfully");
    });
  } catch (error) {
    logger.error({ err: error }, "Unable to start the server");

    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info({ signal }, "Shutdown initiated");

  if (isShuttingDown) return;

  isShuttingDown = true;

  let httpServerClosePromise;

  if (server) {
    httpServerClosePromise = new Promise((resolve) => {
      server.close((error) => {
        if (error) {
          logger.error({ err: error }, "Error closing HTTP server");
        } else {
          logger.info("HTTP server closed");
        }

        resolve();
      });
    });
  }

  // Stop future outbox processing cycles.
  if (outboxInterval) {
    clearInterval(outboxInterval);
  }

  // Wait for an active outbox cycle to finish.
  while (isProcessingOutbox) {
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  logger.info("Outbox processor stopped");

  try {
    await closeWebSocketServer();
    logger.info("WebSocket server and Redis subscriber closed");
  } catch (error) {
    logger.error({ err: error }, "Error closing WebSocket server");
  }

  if (httpServerClosePromise) {
    await httpServerClosePromise;
  }

  if (ENABLE_BACKGROUND_PROCESSING) {
    try {
      await Promise.all([orderWorker.close(), webhookWorker.close()]);
      logger.info("BullMQ workers closed");
    } catch (error) {
      logger.error({ err: error }, "Error closing BullMQ workers");
    }
  }

  if (ENABLE_BACKGROUND_PROCESSING) {
    try {
      await Promise.all([
        orderQueue.close(),
        webhookQueue.close(),
        failedJobsQueue.close(),
      ]);
      logger.info("BullMQ queues closed");
    } catch (error) {
      logger.error({ err: error }, "Error closing BullMQ queues");
    }
  }

  try {
    await Promise.all([sequelize.close(), mongoose.connection.close()]);
    logger.info("PostgreSQL and MongoDB connections closed");
  } catch (error) {
    logger.error({ err: error }, "Error closing database connections");
  }

  try {
    await redisConnection.quit();
    logger.info("Shared Redis connection closed");
  } catch (error) {
    logger.error({ err: error }, "Error closing Redis connection");
  }

  process.exitCode = 0;
  logger.info("Graceful shutdown completed");
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
