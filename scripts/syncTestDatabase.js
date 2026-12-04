require("dotenv").config();
process.env.NODE_ENV = "test";

const sequelize = require("../config/database");
require("../models");

async function syncTestDatabase() {
  try {
    await sequelize.authenticate();
    console.log("Test database connected.");

    await sequelize.sync();
    console.log("Test database tables synchronized.");
  } catch (error) {
    console.error("Test database synchronization failed:", error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

syncTestDatabase();