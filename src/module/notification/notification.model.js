import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    // ---------------------------------------------------
    // এই notification টা কার জন্য - দুই ধরনের হতে পারে:
    // 1. recipient      -> নির্দিষ্ট একজন user (specific user targeted)
    // 2. recipientRole  -> role-based broadcast (যেমন সব admin কে)
    // দুটোর মধ্যে যেকোনো একটাই থাকবে, দুটো একসাথে না (service লেয়ারে validate হবে)
    // ---------------------------------------------------
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    recipientRole: {
      type: String,
      enum: ["admin", "user", null],
      default: null,
    },

    // কে এই ঘটনাটা ঘটিয়েছে (যেমন যে user register করলো / product add করলো)
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    type: {
      type: String,
      enum: ["USER_REGISTERED", "USER_LOGIN", "PRODUCT_ADDED"],
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    // extra flexible data (productId, userId ইত্যাদি) - frontend পরে এটা ব্যবহার করে redirect/detail দেখাতে পারবে
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // ---------------------------------------------------
    // NOTE (গুরুত্বপূর্ণ ডিজাইন সিদ্ধান্ত):
    // এখন আমরা সহজ single isRead রাখছি।
    // এর মানে: recipientRole-based (admin broadcast) notification এ
    // একজন admin read করলে সবার জন্যই read হয়ে যাবে (shared status)।
    // recipient-based (specific user) notification এ এটা কোনো সমস্যা না,
    // কারণ ওটা একজনের জন্যই।
    // পরে চাইলে "readBy: [userId]" array দিয়ে per-admin read status
    // আলাদা করে দেওয়া যাবে - এখন MVP হিসেবে simple রাখছি।
    // ---------------------------------------------------
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Notification = mongoose.model("Notification", notificationSchema);