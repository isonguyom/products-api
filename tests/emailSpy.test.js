const test = require("node:test");
const assert = require("node:assert/strict");

function createEmailSpy() {
  const calls = [];

  return {
    sendEmail(email, message) {
      calls.push({ email, message });

      return { success: true };
    },

    calls,
  };
}

test("should record email function calls", () => {
  const emailSpy = createEmailSpy();

  emailSpy.sendEmail(
    "customer@example.com",
    "Order confirmed"
  );

  assert.strictEqual(emailSpy.calls.length, 1);
  assert.strictEqual(
    emailSpy.calls[0].email,
    "customer@example.com"
  );
});