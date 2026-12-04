require("dotenv").config();

const testSequelize = require("../config/testDatabase");

async function checkConnection() {
  try {
    await testSequelize.authenticate();
    console.log("Test database connection established successfully.");
  } catch (error) {
    console.error("Unable to connect to test database:", error.message);
  } finally {
    await testSequelize.close();
  }
}

checkConnection();