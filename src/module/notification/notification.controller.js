
// ---------------------------------------------------
// লগইন করা user এর notification list দেখানো
// req.user টা verifyToken middleware থেকে সেট হবে

import { NotificationService } from "./notification.service.js";

// ---------------------------------------------------
const getMyNotificationsController = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    const result = await NotificationService.getMyNotifications(id, role);

    res.status(200).json({
      success: true,
      message: "Notifications Fetched Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// ---------------------------------------------------
// একটা notification read হিসেবে mark করা
// ---------------------------------------------------
const markAsReadController = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    const result = await NotificationService.markAsRead(notificationId);

    res.status(200).json({
      success: true,
      message: "Notification Marked As Read",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};


const markAllAsReadController = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    const result = await NotificationService.markAllAsRead(id, role);

    res.status(200).json({
      success: true,
      message: "All Notifications Marked As Read",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
//

const deleteNotificationController = async (req, res, next) => {
  try {
    const { notificationId } = req.params;

    const result = await NotificationService.deleteNotification(notificationId);

    res.status(200).json({
      success: true,
      message: "Notification Deleted Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const deleteAllNotificationsController = async (req, res, next) => {
  try {
    const { id, role } = req.user;

    const result = await NotificationService.deleteAllNotifications(id, role);

    res.status(200).json({
      success: true,
      message: "All Notifications Deleted Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const NotificationControllers = {
  getMyNotificationsController,
  markAsReadController,
  markAllAsReadController,
   deleteNotificationController,
  deleteAllNotificationsController
};