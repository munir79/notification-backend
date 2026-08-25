import express from "express";
import { verifyToken } from "../../middleware/auth.js";
import { restrictTo } from "../../middleware/restrictTo.js";
import { ApplicationControllers } from "./application.controllers.js";


const router = express.Router();

// শুধু candidate role এর user apply করতে পারবে
router.post(
  "/:jobId/apply",
  verifyToken,
  restrictTo("candidate"),
  ApplicationControllers.applyToJobController
);

router.get(
  "/my-applications",
  verifyToken,
  restrictTo("candidate"),
  ApplicationControllers.getMyApplicationsController
);

export const ApplicationRouter = router;