require("dotenv").config();

const { createAuditLog } = require("../services/auditLogService");

async function testAuditLog() {
  try {
    const log = await createAuditLog({
      action: "TEST_EVENT",
      resource: "User",
      details: {
        message: "Testing audit logging",
      },
      ipAddress: "127.0.0.1",
      userAgent: "Thunder Client",
    });

    console.log("Audit log created:", log.toJSON());
  } catch (error) {
    console.error("Audit log failed:", error);
  }

  process.exit();
}

testAuditLog();