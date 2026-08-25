import bcrypt from "bcrypt";
import { User } from "./auth.model.js";
import { NotificationService } from "../notification/notification.service.js";
import { generatedToken } from "../../utils/generateToken.js";


// ---------------------------------------------------
// REGISTER: নতুন user account তৈরি
// ---------------------------------------------------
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
  // -----------------------------
  const user = await User.create({
    name,
    email,
    role,
    password: hasPassword,
  });

  // -----------------------------
  // দুইটা আলাদা audience কে notification পাঠাচ্ছি (parallel এ):
  //
  // 1. admin-room -> "X নামে একজন account create করেছে"
  //    -> live emit হবে (admin সাধারণত সবসময় connected থাকে)
  //
  // 2. এই নতুন user নিজে -> "আপনার account সফলভাবে তৈরি হয়েছে"
  //    -> শুধু DB তে save হবে এখন, কারণ এই user এখনো socket
  //       connect করেনি (token-ই তো এখনো পায়নি)
  //    -> user login করার পর getMyNotifications API দিয়ে
  //       এটা bell এ দেখতে পাবে
  // -----------------------------
  await NotificationService.createAndEmitMultiple([
    {
      recipientRole: "admin",
      sender: user._id,
      type: "USER_REGISTERED",
      message: `${user.name} has created a new account.`,
      meta: { userId: user._id, email: user.email },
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
  // RETURN USER
  // -----------------------------
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,

    token: generatedToken(user._id, user.role),
  };
};

// ---------------------------------------------------
// LOGIN: existing user login করা
// এখানে ইচ্ছাকৃতভাবে কোনো নতুন notification তৈরি করছি না।
// কারণ: প্রতিবার login এ নতুন notification বানালে bell এ
// একই মেসেজ বারবার জমা হয়ে spam হয়ে যাবে।
// "account created successfully" মেসেজটা register এর সময়েই
// DB তে তৈরি হয়ে গেছে - login এর পর frontend সেটা fetch করে দেখাবে।
// ---------------------------------------------------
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