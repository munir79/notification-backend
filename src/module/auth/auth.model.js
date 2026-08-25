import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      // role === "organization" হলে এই field-ই company/organization এর নাম হিসেবে ব্যবহার হবে
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    // -----------------------------------------------------
    // super_admin   -> পুরো platform এর owner (আগে যেটা "admin" ছিল)
    // organization  -> company account, তারা job post করবে
    // candidate     -> job seeker, তারা job এ apply করবে (আগে যেটা "user" ছিল)
    // -----------------------------------------------------
    role: {
      type: String,
      enum: ["super_admin", "organization", "candidate"],
      default: "candidate",
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model("User", userSchema);