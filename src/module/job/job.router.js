import express from "express";
import { verifyToken } from "../../middleware/auth.js";
import { restrictTo } from "../../middleware/restrictTo.js";
import { JobControllers } from "./job.controllers.js";


const router = express.Router();

// শুধু organization role এর user job post করতে পারবে
router.post(
  "/",
  verifyToken,
  restrictTo("organization"),
  JobControllers.createJobController
);

// সবাই (login করা যেকোনো user) job list দেখতে পারবে
router.get("/", verifyToken, JobControllers.getAllJobsController);

export const JobRouter = router;