const { User, RefreshToken, PasswordReset } = require("../models");
const { hashPassword, comparePassword } = require("../utils/password");
const AppError = require("../utils/AppError");
const generateAccessToken = require("../utils/token");
const sequelize = require("../config/database");
const { sendEmail } = require("../config/email");
const { safeCreateAuditLog } = require("./auditLogService");

const {
  generateRefreshToken,
  hashRefreshToken,
} = require("../utils/refreshToken");

const {
  generatePasswordResetToken,
  hashPasswordResetToken,
} = require("../utils/passwordResetToken");

async function registerUser(userData) {
  if (!userData || typeof userData !== "object" || Array.isArray(userData)) {
    throw new AppError("Invalid user data", 400);
  }
  const { name, email, password } = userData;

  // 1. Validate required fields
  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }

  // 2. Validate name
  if (typeof name !== "string" || name.trim() === "") {
    throw new AppError("Name must be a non-empty string", 400);
  }

  // 3. Normalize and validate email
  if (typeof email !== "string") {
    throw new AppError("A valid email is required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError("A valid email is required", 400);
  }

  // 4. Validate password
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }

  // 5. Check for existing user
  const existingUser = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  // 6. Hash password
  const passwordHash = await hashPassword(password);

  try {
    // 7. Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    // 8. Return safe user information
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      throw new AppError("Failed to create user, User already exists", 409);
    }
    throw error;
  }
}

async function loginUser(
  email,
  password,
  { ipAddress = null, userAgent = null } = {},
) {
  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError("Email and password must be strings", 400);
  }
  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError("A valid email is required", 400);
  }

  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    await safeCreateAuditLog({
      action: "FAILED_LOGIN",
      resource: "User",
      ipAddress,
      userAgent,
      details: {
        email: normalizedEmail,
        reason: "USER_NOT_FOUND",
      },
    });

    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    await safeCreateAuditLog({
      userId: user.id,
      action: "FAILED_LOGIN",
      resource: "User",
      resourceId: user.id,
      ipAddress,
      userAgent,
      details: {
        email: normalizedEmail,
        reason: "ACCOUNT_INACTIVE",
      },
    });

    throw new AppError("Account is inactive", 403);
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);

  if (!isPasswordValid) {
    await safeCreateAuditLog({
      userId: user.id,
      action: "FAILED_LOGIN",
      resource: "User",
      resourceId: user.id,
      ipAddress,
      userAgent,
      details: {
        email: normalizedEmail,
        reason: "INVALID_PASSWORD",
      },
    });

    throw new AppError("Invalid email or password", 401);
  }

  const accessToken = generateAccessToken(user);

  const refreshToken = generateRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await RefreshToken.create({
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accessToken,
    refreshToken,
  };
}

async function getCurrentUser(userId) {
  if (!userId) {
    throw new AppError("User ID is required", 400);
  }

  const user = await User.findByPk(userId, {
    attributes: ["id", "name", "email", "role", "isActive"],
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }
  return user;
}

async function refreshUserToken(refreshToken) {
  if (typeof refreshToken !== "string" || !refreshToken.trim()) {
    throw new AppError("A valid refresh token is required", 400);
  }

  const tokenHash = hashRefreshToken(refreshToken);

  const storedToken = await RefreshToken.findOne({
    where: {
      token_hash: tokenHash,
    },
  });

  if (!storedToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (storedToken.revoked_at) {
    throw new AppError("Refresh token has been revoked", 401);
  }

  if (new Date(storedToken.expires_at) <= new Date()) {
    throw new AppError("Refresh token has expired", 401);
  }

  const user = await User.findByPk(storedToken.user_id);

  if (!user || !user.isActive) {
    throw new AppError("User account is unavailable", 401);
  }

  // Generate a new access token
  const accessToken = generateAccessToken(user);

  // Generate a new refresh token
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);

  // Set the new refresh token expiration
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await sequelize.transaction(async (transaction) => {
    // Revoke the old refresh token
    const [updatedCount] = await RefreshToken.update(
      { revoked_at: new Date() },
      {
        where: {
          id: storedToken.id,
          revoked_at: null,
        },
        transaction,
      },
    );

    if (updatedCount !== 1) {
      throw new AppError("Refresh token is no longer valid", 401);
    }

    // Save the replacement refresh token
    await RefreshToken.create(
      {
        user_id: user.id,
        token_hash: newTokenHash,
        expires_at: expiresAt,
      },
      { transaction },
    );
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

async function logoutUser(refreshToken) {
  if (typeof refreshToken !== "string" || !refreshToken.trim()) {
    throw new AppError("A valid refresh token is required", 400);
  }

  const tokenHash = hashRefreshToken(refreshToken);

  const storedToken = await RefreshToken.findOne({
    where: {
      token_hash: tokenHash,
    },
  });

  if (!storedToken) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (storedToken.revoked_at) {
    throw new AppError("Refresh token has already been revoked", 401);
  }

  if (new Date(storedToken.expires_at) <= new Date()) {
    throw new AppError("Refresh token has expired", 401);
  }

  storedToken.revoked_at = new Date();

  await storedToken.save();

  return {
    message: "Logged out successfully",
  };
}

async function requestPasswordReset(email) {
  if (!email || typeof email !== "string") {
    throw new AppError("Email is required", 400);
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new AppError("A valid email is required", 400);
  }

  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

  // Return without revealing whether the account exists.
  if (!user) return;

  if (!user.isActive) return;

  // Invalidate previous unused reset tokens.
  await PasswordReset.update(
    { used_at: new Date() },
    {
      where: {
        user_id: user.id,
        used_at: null,
      },
    },
  );

  // Generate a new reset token.
  const resetToken = generatePasswordResetToken();

  // Store only its hash.
  const tokenHash = hashPasswordResetToken(resetToken);

  // Token expires after 15 minutes.
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await PasswordReset.create({
    user_id: user.id,
    token_hash: tokenHash,
    expires_at: expiresAt,
  });
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  await sendEmail({
    to: user.email,
    subject: "Password Reset Request",
    text: `
You requested a password reset.

Use the following link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request this reset, you can ignore this email.
  `,
    html: `
    <h2>Password Reset Request</h2>
    <p>You requested a password reset for your account.</p>
    <p>
      <a href="${resetUrl}">Reset your password</a>
    </p>
    <p>This link expires in 15 minutes.</p>
    <p>If you did not request this reset, you can ignore this email.</p>
  `,
  });
}

async function resetPassword(token, newPassword) {
  if (
    typeof token !== "string" ||
    !token.trim() ||
    typeof newPassword !== "string"
  ) {
    throw new AppError("Reset token and new password are required", 400);
  }

  if (newPassword.length < 8) {
    throw new AppError("Password must be at least 8 characters long", 400);
  }

  const tokenHash = hashPasswordResetToken(token);

  const storedToken = await PasswordReset.findOne({
    where: {
      token_hash: tokenHash,
      used_at: null,
    },
  });

  if (!storedToken) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  if (new Date(storedToken.expires_at) <= new Date()) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  const passwordHash = await hashPassword(newPassword);

  await sequelize.transaction(async (transaction) => {
    const [updatedCount] = await PasswordReset.update(
      { used_at: new Date() },
      {
        where: {
          id: storedToken.id,
          used_at: null,
        },
        transaction,
      },
    );

    if (updatedCount !== 1) {
      throw new AppError("Invalid or expired reset token", 400);
    }

    const [userUpdated] = await User.update(
      { passwordHash },
      {
        where: { id: storedToken.user_id },
        transaction,
      },
    );

    if (userUpdated !== 1) {
      throw new AppError("User account not found", 404);
    }

    await RefreshToken.update(
      { revoked_at: new Date() },
      {
        where: {
          user_id: storedToken.user_id,
          revoked_at: null,
        },
        transaction,
      },
    );
  });

  return { message: "Password reset successfully" };
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  refreshUserToken,
  logoutUser,
  requestPasswordReset,
  resetPassword,
};
