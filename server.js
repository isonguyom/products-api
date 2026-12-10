require("dotenv").config();

const app = require("./app");
const sequelize = require("./config/database");
const connectMongoDB = require("./config/mongodb");

// Register Sequelize models before syncing.
require("./models");

require("./workers/orderWorker");

require("./workers/webhookWorker");

const processOutboxEvents = require("./processors/outboxProcessor");

const port = process.env.PORT || 8080;

const logger = require("./utils/logger");

let isProcessingOutbox = false;

function startOutboxProcessor() {
  setInterval(async () => {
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

    startOutboxProcessor();

    // Start Express server after both connections succeed
    app.listen(port, () => {
      logger.info({ port }, "Server started successfully");
    });
  } catch (error) {
    logger.error({ err: error }, "Unable to start the server");

    process.exit(1);
  }
}

startServer();
