
const notificationService = require("../services/notificationService");

async function getMyNotifications(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const offset = (page - 1) * limit;

    console.log("Authenticated user ID:", req.user.sub);

    const result = await notificationService.getUserNotifications(
      req.user.sub,
      limit,
      offset
    );

    const unreadCount =
      await notificationService.getUnreadNotificationCount(req.user.sub);

    res.status(200).json({
      success: true,
      data: result.rows,
      pagination: {
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
      },
      unreadCount,
    });
  } catch (error) {
    next(error);
  }
}

async function markAsRead(req, res, next) {
  try {
    const notification = await notificationService.markNotificationAsRead(
      req.user.sub,
      req.params.id
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getMyNotifications,
  markAsRead,
};
