const authService = require("../services/authService");
const { safeCreateAuditLog } = require("../services/auditLogService");

async function register(req, res, next) {
  try {
    const userData = req.body;
    const newUser = await authService.registerUser(userData);
    return res
      .status(201)
      .json({ message: "User registered successfully", data: newUser });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const { accessToken, refreshToken, ...userData } =
      await authService.loginUser(email, password, {
        ipAddress: req.ip,
        userAgent: req.get("user-agent"),
      });

    await safeCreateAuditLog({
      userId: userData.id,
      action: "USER_LOGIN",
      resource: "User",
      resourceId: userData.id,
      ipAddress: req.ip,
      userAgent: req.get("user-agent"),
    });

    return res.status(200).json({
      message: "User logged in successfully",
      data: userData,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const userId = req.user.sub;
    const user = await authService.getCurrentUser(userId);
    return res
      .status(200)
      .json({ message: "User profile retrieved successfully", data: user });
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;

    const tokens = await authService.refreshUserToken(refreshToken);

    return res.status(200).json({
      message: "Tokens refreshed successfully",
      ...tokens,
    });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;

    const result = await authService.logoutUser(refreshToken);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;

    await authService.requestPasswordReset(email);

    return res.status(200).json({
      message:
        "If an account exists with that email, password reset instructions will be sent.",
    });
  } catch (error) {
    next(error);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;

    const result = await authService.resetPassword(token, newPassword);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getMe,
  refresh,
  logout,
  forgotPassword,
  resetPassword,
};
