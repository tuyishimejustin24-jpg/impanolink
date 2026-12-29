const UserNotification = require("../models/UserNotification");

function formatUserNotification(notification, relatedUser = null) {
  return {
    id: notification._id.toString(),
    type: notification.type,
    title: notification.title,
    message: notification.message,
    show_id: notification.show_id,
    group_id: notification.group_id || null,
    related_user: relatedUser
      ? {
          id: relatedUser.id || relatedUser._id?.toString(),
          name: relatedUser.name || relatedUser.chat_settings?.displayName || relatedUser.full_name,
          talent: relatedUser.talent || relatedUser.chat_settings?.talent || "",
          bio: relatedUser.bio || relatedUser.chat_settings?.bio || "",
        }
      : null,
    read: Boolean(notification.read_at),
    created_at: notification.created_at,
  };
}

async function createUserNotification(io, details) {
  const notification = await UserNotification.create({
    recipient_id: details.recipient_id,
    type: details.type,
    title: details.title,
    message: details.message,
    show_id: details.show_id || null,
    group_id: details.group_id || null,
    related_user_id: details.related_user?.id || details.related_user?._id || null,
  });
  const payload = formatUserNotification(notification, details.related_user);

  io.to(`user:${details.recipient_id}`).emit("notification:new", payload);
  return payload;
}

module.exports = { createUserNotification, formatUserNotification };
