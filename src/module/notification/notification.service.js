

// ---------------------------------------------------
// একটা notification document = একটা "audience"।
// audience দুই রকম হতে পারে:
//   - recipient (specific user)
//   - recipientRole (role broadcast, যেমন সব admin)
// দুটো একসাথে দিলে ambiguous হয়ে যায় (isRead কার জন্য?)
// তাই strict validation রাখলাম

import { getIO } from "../../socket/socket.js";
import { Notification } from "./notification.model.js";

// ---------------------------------------------------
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

  // ধাপ ১: DB তে notification save করছি
  const notification = await Notification.create({
    recipient,
    recipientRole,
    sender,
    type,
    message,
    meta,
  });

  // ধাপ ২: real-time emit করছি সংশ্লিষ্ট room এ
  const io = getIO();

  if (recipientRole === "admin") {
    // "admin-room" এ যত admin connected আছে, সবাই একসাথে পাবে
    io.to("admin-room").emit("notification", notification);
  } else if (recipient) {
    // শুধু এই নির্দিষ্ট user এর personal room এ পাঠাচ্ছি
    io.to(`user-${recipient}`).emit("notification", notification);
  }

  return notification;
};

// ---------------------------------------------------
// একসাথে একাধিক audience কে notification পাঠানোর জন্য
// (যেমন: product add করলে -> নিজেকে একটা, admin দের একটা - দুটো আলাদা document)
// Promise.all দিয়ে parallel এ পাঠাচ্ছি, sequential await এর delay এড়াতে
// ---------------------------------------------------
const createAndEmitMultiple = async (notificationsArray) => {
  const results = await Promise.all(
    notificationsArray.map((n) => createAndEmitNotification(n))
  );

  return results;
};

// ---------------------------------------------------
// লগইন করা user এর জন্য তার সব notification আনা
// (specific তার recipient হিসেবে থাকা + তার role অনুযায়ী broadcast পাওয়া, দুটোই)
// ---------------------------------------------------
const getMyNotifications = async (userId, userRole) => {
  const notifications = await Notification.find({
    $or: [{ recipient: userId }, { recipientRole: userRole }],
  }).sort({ createdAt: -1 });

  return notifications;
};

// ---------------------------------------------------
// একটা নির্দিষ্ট notification read হিসেবে mark করা
// ---------------------------------------------------
const markAsRead = async (notificationId) => {
  const updated = await Notification.findByIdAndUpdate(
    notificationId,
    { isRead: true },
    { new: true }
  );

  return updated;
};


//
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


//
const deleteNotification = async (notificationId) => {
  const deleted = await Notification.findByIdAndDelete(notificationId);

  if (!deleted) {
    throw new Error("Notification not found");
  }

  return deleted;
};


// একজন user এর সব notification (personal + তার role broadcast) ডিলিট করা
// -----------------------------------------------------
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