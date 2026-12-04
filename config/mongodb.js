
const mongoose = require("mongoose");
const logger = require("../utils/logger");

const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    logger.info("MongoDB connection established.");
  } catch (error) {
    logger.error(
      { err: error },
      "MongoDB connection failed."
    );

    throw error;
  }
};

module.exports = connectMongoDB;
