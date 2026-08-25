import { Notification } from "./notification.model.js";
import { getIO } from "../../socket/socket.js";

const createAndEmitNotification = async ({
  recipient = null,
  recipientRole = null,
  sender = null,
  type,
  message,
  meta = {},
}) => {
  if (recipient && recipientRole) {
    throw new Error(
      "recipient এবং recipientRole একসাথে দেওয়া যাবে না। একবারে একটা audience। একাধিক audience এর জন্য createAndEmitMultiple ব্যবহার করুন।"
    );
  }

  if (!recipient && !recipientRole) {
    throw new Error("recipient অথবা recipientRole - যেকোনো একটা অবশ্যই দিতে হবে।");
  }

  const notification = await Notification.create({
    recipient,
    recipientRole,
    sender,
    type,
    message,
    meta,
  });

  const io = getIO();

  if (recipientRole ==="super_admin") {
    io.to("super-admin-room").emit("notification", notification);
  } else if (recipient) {
    io.to(`user-${recipient}`).emit("notification", notification);
  }

  return notification;
};

const createAndEmitMultiple = async (notificationsArray) => {
  const results = await Promise.all(
    notificationsArray.map((n) => createAndEmitNotification(n))
  );

  return results;
};

const getMyNotifications = async (userId, userRole) => {
  const notifications = await Notification.find({
    $or: [{ recipient: userId }, { recipientRole: userRole }],
  }).sort({ createdAt: -1 });

  return notifications;
};

const markAsRead = async (notificationId) => {
  const updated = await Notification.findByIdAndUpdate(
    notificationId,
    { isRead: true },
    { new: true }
  );

  return updated;
};

const markAllAsRead = async (userId, userRole) => {
  const result = await Notification.updateMany(
    {
      $or: [{ recipient: userId }, { recipientRole: userRole }],
      isRead: false,
    },
    { isRead: true }
  );

  return result;
};

const deleteNotification = async (notificationId) => {
  const deleted = await Notification.findByIdAndDelete(notificationId);

  if (!deleted) {
    throw new Error("Notification not found");
  }

  return deleted;
};

const deleteAllNotifications = async (userId, userRole) => {
  const result = await Notification.deleteMany({
    $or: [{ recipient: userId }, { recipientRole: userRole }],
  });

  return result;
};

export const NotificationService = {
  createAndEmitNotification,
  createAndEmitMultiple,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
};