const { Notification } = require("../models");
const { sendNotificationToUser } = require("./websocketService");

async function createNotification({
  userId,
  type,
  title,
  message,
  data = null,
  dedupeKey = null,
}) {
  let notification;
  let created = true;

  if (dedupeKey) {
    [notification, created] = await Notification.findOrCreate({
      where: { dedupeKey },
      defaults: {
        userId,
        type,
        title,
        message,
        data,
        dedupeKey,
      },
    });
  } else {
    notification = await Notification.create({
      userId,
      type,
      title,
      message,
      data,
    });
  }

  if (created) {
    sendNotificationToUser(userId, notification.toJSON());
  }

  return notification;
}

async function getUserNotifications(userId, limit = 20, offset = 0) {
  return Notification.findAndCountAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
}

async function getUnreadNotificationCount(userId) {
  return Notification.count({
    where: {
      userId,
      isRead: false,
    },
  });
}

async function markNotificationAsRead(userId, notificationId) {
  const notification = await Notification.findOne({
    where: {
      id: notificationId,
      userId,
    },
  });

  if (!notification) {
    return null;
  }

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();

    await notification.save();
  }

  return notification;
}

module.exports = {
  createNotification,
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
};
