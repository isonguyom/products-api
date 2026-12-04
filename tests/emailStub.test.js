const test = require("node:test");
const assert = require("node:assert/strict");

async function sendEmailStub(email, message) {
  return {
    success: true,
    email,
    message,
  };
}

test("should simulate sending an email", async () => {
  const result = await sendEmailStub(
    "customer@example.com",
    "Your order has been confirmed"
  );

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.email, "customer@example.com");
});