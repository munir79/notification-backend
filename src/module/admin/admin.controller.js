import { AdminService } from "./admin.service.js";

// 1. Get Dashboard Stats
const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await AdminService.getDashboardStats();
    
    res.status(200).json({
      success: true,
      message: "Dashboard stats fetched successfully",
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

// 2. Get User Activity
const getUserActivity = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const activity = await AdminService.getUserActivity(userId);
    
    res.status(200).json({
      success: true,
      message: "User activity fetched successfully",
      data: activity,
    });
  } catch (err) {
    next(err);
  }
};

// 3. Get All Users (Admin Only)
const getAllUsers = async (req, res, next) => {
  try {
    const users = await AdminService.getAllUsers();
    
    res.status(200).json({
      success: true,
      message: "All users fetched successfully",
      data: users,
    });
  } catch (err) {
    next(err);
  }
};

// 4. Get System Stats (Admin Only)
const getSystemStats = async (req, res, next) => {
  try {
    const stats = await AdminService.getSystemStats();
    
    res.status(200).json({
      success: true,
      message: "System stats fetched successfully",
      data: stats,
    });
  } catch (err) {
    next(err);
  }
};

// 5. Send Dashboard Update (Manual Trigger)
const sendDashboardUpdate = async (req, res, next) => {
  try {
    await AdminService.sendDashboardUpdate();
    
    res.status(200).json({
      success: true,
      message: "Dashboard update sent successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const AdminController = {
  getDashboardStats,
  getUserActivity,
  getAllUsers,
  getSystemStats,
  sendDashboardUpdate,
};