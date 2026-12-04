
const { AuditLog } = require("../models");
const logger = require("../utils/logger");

async function createAuditLog({
  userId = null,
  action,
  resource = null,
  resourceId = null,
  details = null,
  ipAddress = null,
  userAgent = null,
}) {
  return AuditLog.create({
    userId,
    action,
    resource,
    resourceId,
    details,
    ipAddress,
    userAgent,
  });
}

async function safeCreateAuditLog(data) {
  try {
    await createAuditLog(data);
  } catch (error) {
    logger.error(
      { err: error, action: data.action },
      "Audit logging failed"
    );
  }
}

module.exports = {
  createAuditLog,
  safeCreateAuditLog,
};
