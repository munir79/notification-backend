import express from "express";
import { verifyToken } from "../../middleware/auth.js";
import { NotificationControllers } from "./notification.controller.js";

const router = express.Router();

router.get(
  "/my-notifications",
  verifyToken,
  NotificationControllers.getMyNotificationsController
);

router.patch(
  "/:notificationId/read",
  verifyToken,
  NotificationControllers.markAsReadController
);

router.patch(
  "/mark-all-read",
  verifyToken,
  NotificationControllers.markAllAsReadController
);
// -----------------------------------------------------
// "/delete-all" রুটটা "/:notificationId" এর আগে বসাতে হবে,
// নাহলে Express এটাকে notificationId = "delete-all" হিসেবে ধরে ফেলবে
// -----------------------------------------------------
router.delete(
  "/delete-all",
  verifyToken,
  NotificationControllers.deleteAllNotificationsController
);

router.delete(
  "/:notificationId",
  verifyToken,
  NotificationControllers.deleteNotificationController
);

export const NotificationRouter = router;


