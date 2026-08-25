import bcrypt from "bcrypt";
import { User } from "./auth.model.js";
import { generatedToken } from "../../utils/generateToken.js";
import { NotificationService } from "../notification/notification.service.js";

const registarUser = async (payLoad) => {
  const { name, email, password, role } = payLoad;

  const userExists = await User.findOne({
    email: payLoad.email,
  });

  if (userExists) {
    throw new Error("User already Exists");
  }

  const hasPassword = await bcrypt.hash(password, 10);

  // -----------------------------
  // CREATE USER
  // role: "organization" হলে name-ই company/organization এর নাম হিসেবে গণ্য হবে
  // -----------------------------
  const user = await User.create({
    name,
    email,
    role,
    password: hasPassword,
  });

  // -----------------------------
  // super_admin দের জানানো + এই user কে নিজেকে "account created" জানানো
  // -----------------------------
  await NotificationService.createAndEmitMultiple([
    {
      recipientRole: "super_admin",
      sender: user._id,
      type: "USER_REGISTERED",
      message: `${user.name} has created a new account as ${user.role}.`,
      meta: { userId: user._id, email: user.email, role: user.role },
    },
    {
      recipient: user._id,
      sender: user._id,
      type: "USER_REGISTERED",
      message: `Your account was created successfully. Welcome to our system!`,
      meta: { userId: user._id },
    },
  ]);

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,

    token: generatedToken(user._id, user.role),
  };
};

const LogInUser = async (payLoad) => {
  const { email, password } = payLoad;

  const user = await User.findOne({
    email,
  });

  if (!user) {
    throw new Error("User Not found");
  }

  const matchPassword = await bcrypt.compare(password, user.password);

  if (!matchPassword) {
    throw new Error("Password Not Match");
  }

  return {
    _id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,

    token: generatedToken(user._id, user.role),
  };
};

export const AuthService = {
  registarUser,
  LogInUser,
};