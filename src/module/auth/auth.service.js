import bcrypt from "bcrypt";
import { User } from "./auth.model.js";
import { NotificationService } from "../notification/notification.service.js";
import { LiveEventService } from "../../socket/liveEvent.service.js";
import { generatedToken } from "../../utils/generateToken.js";


const registarUser = async (payLoad) => {
  const { name, email, password, role } = payLoad;

  const userExists = await User.findOne({
    email: payLoad.email,
  });

  if (userExists) {
    throw new Error("User already Exists");
  }

  const hasPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    role,
    password: hasPassword,
  });

  // -----------------------------
  // Bell notification (super_admin + নিজে)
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

  // -----------------------------
  // Dashboard table এর জন্য raw structured data broadcast
  // (এখন এটা LiveEventService এর মাধ্যমে - auth.service.js
  // socket.io এর ব্যাপারে কিছুই সরাসরি জানে না)
  // -----------------------------
  if (user.role === "organization") {
    LiveEventService.emitToRoom("super-admin-room", "new-organization", {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    });
  }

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

const getAllOrganizations = async () => {
  const organizations = await User.find({ role: "organization" })
    .select("-password")
    .sort({ createdAt: -1 });

  return organizations;
};

export const AuthService = {
  registarUser,
  LogInUser,
  getAllOrganizations,
};