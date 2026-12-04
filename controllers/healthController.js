const sequelize = require("../config/database");
const redisConnection = require("../config/redis");

async function healthCheck(req, res) {
  const checks = {
    api: "ok",
    database: "unknown",
    redis: "unknown",
  };

  try {
    await sequelize.authenticate();
    checks.database = "ok";
  } catch (error) {
    checks.database = "error";
  }

  try {
    await redisConnection.ping();
    checks.redis = "ok";
  } catch (error) {
    checks.redis = "error";
  }

  const isHealthy =
    checks.database === "ok" &&
    checks.redis === "ok";

  return res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "error",
    checks,
    timestamp: new Date().toISOString(),
  });
}

module.exports = { healthCheck };