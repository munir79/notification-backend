import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // -----------------------------------------------------
    // এখন শুধু "super_admin" role broadcast এর জন্য ব্যবহার হবে।
    // organization ও candidate সবসময় "recipient" (targeted) দিয়ে পাবে,
    // কারণ প্রতিটা job/application নির্দিষ্ট একটা organization/candidate
    // এর সাথে সম্পর্কিত - broadcast করার দরকার নেই তাদের জন্য
    // -----------------------------------------------------
    recipientRole: {
      type: String,
      enum: ["super_admin", null],
      default: null,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    type: {
      type: String,
      enum: [
        "USER_REGISTERED",
        "USER_LOGIN",
        "PRODUCT_ADDED",
        "JOB_APPLICATION_SUBMITTED", // candidate কে - "আপনার apply সফল হয়েছে"
        "NEW_JOB_APPLICANT", // organization কে - "X আপনার job এ apply করেছে"
        "PLATFORM_NEW_APPLICATION", // super_admin কে - "X, Y company তে apply করেছে"
      ],
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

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