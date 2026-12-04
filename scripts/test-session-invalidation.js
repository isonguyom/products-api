require("dotenv").config();

const {
  loginUser,
  requestPasswordReset,
  resetPassword,
  refreshUserToken,
} = require("../services/authService");

async function test() {
  try {
    // 1. Login and obtain an active refresh token
    const login = await loginUser(
      "validation.test@example.com",
      "UpdatedSecurePass123",
    );

    const oldRefreshToken = login.refreshToken;

    console.log("Login successful:", Boolean(oldRefreshToken));

    // 2. Generate a password-reset token
    const resetToken = await requestPasswordReset(
      "validation.test@example.com",
    );

    // 3. Reset the password
    await resetPassword(resetToken, "FinalSecurePass123");

    console.log("Password reset successful");

    // 4. Attempt to use the old refresh token
    try {
      await refreshUserToken(oldRefreshToken);
      console.log("ERROR: Old refresh token was accepted");
    } catch (error) {
      console.log("Old refresh token rejected:", error.message);
    }
  } catch (error) {
    console.error("Test failed:", error);
  } finally {
    process.exit();
  }
}

test();