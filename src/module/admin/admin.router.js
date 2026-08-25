import express from "express";
import { AdminController } from "./admin.controller.js";

const router = express.Router();

// Get Dashboard Stats
router.get("/dashboard/stats", AdminController.getDashboardStats);

// Get User Activity
router.get("/user/:userId/activity", AdminController.getUserActivity);

// Get All Users
router.get("/users", AdminController.getAllUsers);

// Get System Stats
router.get("/system/stats", AdminController.getSystemStats);

// Send Dashboard Update (Manual Trigger)
router.post("/dashboard/update", AdminController.sendDashboardUpdate);

export const AdminRouter = router;