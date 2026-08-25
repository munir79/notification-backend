import { User } from "../auth/auth.model.js";
import { Product } from "../product/product.model.js";
import { Notification } from "../notification/notification.model.js";
import {
  getOnlineUsers,
  getUserStatus,
  sendToRoom,
  notifyAdmins,
} from "../../socket/socket.manager.js";

// 1. Get Dashboard Stats
const getDashboardStats = async () => {
  const onlineUsers = getOnlineUsers();

  // Get total users
  const totalUsers = await User.countDocuments();

  // Get total products
  const totalProducts = await Product.countDocuments({ isActive: true });

  // Get unread notifications count
  const unreadNotifications = await Notification.countDocuments({
    isRead: false,
  });

  const stats = {
    totalUsers,
    totalProducts,
    unreadNotifications,
    onlineUsers: onlineUsers.length,
    onlineUsersList: onlineUsers,
    lastUpdated: new Date().toISOString(),
  };

  return stats;
};

// 2. Get User Activity
const getUserActivity = async (userId) => {
  const status = getUserStatus(userId);

  // Get user info
  const user = await User.findById(userId).select("name email role");

  if (!user) {
    throw new Error("User not found");
  }

  // Get recent notifications
  const notifications = await Notification.find({ userId })
    .sort({ createdAt: -1 })
    .limit(5);

  return {
    user,
    status: status.status || "offline",
    lastSeen: status.lastSeen || null,
    recentNotifications: notifications,
    lastActivity: status.lastSeen || null,
  };
};

// 3. Get All Users (Admin Only)
const getAllUsers = async () => {
  const users = await User.find()
    .select("name email role createdAt")
    .sort({ createdAt: -1 });

  // Add online status to each user
  const usersWithStatus = users.map((user) => {
    const isOnline = getOnlineUsers().includes(user._id.toString());
    return {
      ...user.toObject(),
      isOnline,
    };
  });

  return usersWithStatus;
};

// 4. Get System Stats
const getSystemStats = async () => {
  const [totalUsers, totalProducts, totalNotifications, unreadNotifications, onlineUsers] =
    await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ isActive: true }),
      Notification.countDocuments(),
      Notification.countDocuments({ isRead: false }),
      Promise.resolve(getOnlineUsers().length),
    ]);

  return {
    totalUsers,
    totalProducts,
    totalNotifications,
    unreadNotifications,
    onlineUsers,
    timestamp: new Date().toISOString(),
  };
};

// 5. Send Real-time Dashboard Update
const sendDashboardUpdate = async () => {
  const stats = await getDashboardStats();

  // Send to admin room
  sendToRoom("admin_room", "dashboard_update", {
    ...stats,
    timestamp: new Date().toISOString(),
  });

  // Also notify admins
  notifyAdmins({
    type: "dashboard_update",
    data: stats,
  });

  return stats;
};

export const AdminService = {
  getDashboardStats,
  getUserActivity,
  getAllUsers,
  getSystemStats,
  sendDashboardUpdate,
};