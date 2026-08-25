import express from "express";
import { AuthControllers } from "./auth.controllers.js";
import { verifyToken } from "../../middleware/auth.js";
import { restrictTo } from "../../middleware/restrictTo.js";

const router = express.Router();

router.post("/sign-up", AuthControllers.registarUserControllers);
router.post("/sign-in", AuthControllers.LogInUSerControllers);
// শুধু super_admin এই list দেখতে পারবে
router.get(
  "/organizations",
  verifyToken,
  restrictTo("super_admin"),
  AuthControllers.getAllOrganizationsController,
);

export const AuthRouter = router;
