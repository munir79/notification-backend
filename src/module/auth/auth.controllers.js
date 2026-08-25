import { AuthService } from "./auth.service.js";

const registarUserControllers = async (req, res, next) => {
  try {
    const payLoad = req.body;

    const result = await AuthService.registarUser(payLoad);

    res.status(200).json({
      success: true,
      message: "User Created Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const LogInUSerControllers = async (req, res, next) => {
  try {
    const payLoad = req.body;

    const result = await AuthService.LogInUser(payLoad);

    res.status(200).json({
      success: true,
      message: "User Login Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getAllOrganizationsController = async (req, res, next) => {
  try {
    const result = await AuthService.getAllOrganizations();

    res.status(200).json({
      success: true,
      message: "Organizations Fetched Successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const AuthControllers = {
  registarUserControllers,
  LogInUSerControllers,
  getAllOrganizationsController,
};