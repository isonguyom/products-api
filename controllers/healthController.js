const sequelize = require("../config/database");
const redisConnection = require("../config/redis");

// Liveness: confirms that the application process is running.
function livenessCheck(req, res) {
  return res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
}

// Readiness: confirms that critical dependencies are available.
async function readinessCheck(req, res) {
  const checks = {
    api: "ok",
    database: "unknown",
    redis: "unknown",
  };

  try {
    await sequelize.authenticate();
    checks.database = "ok";
  } catch {
    checks.database = "error";
  }

  try {
    await Promise.race([
      redisConnection.ping(),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("Redis health check timed out")),
          2000,
        ),
      ),
    ]);

    checks.redis = "ok";
  } catch {
    checks.redis = "error";
  }

  const isReady = checks.database === "ok" && checks.redis === "ok";

  return res.status(isReady ? 200 : 503).json({
    status: isReady ? "ok" : "error",
    checks,
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  livenessCheck,
  readinessCheck,
};
