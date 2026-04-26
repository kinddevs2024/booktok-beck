const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    profile: {
      name: { type: String, default: "" },
      locale: { type: String, default: "en" },
    },
    preferences: {
      ambienceEnabled: { type: Boolean, default: true },
      narrationOnly: { type: Boolean, default: false },
      theme: { type: String, enum: ["system", "light", "dark"], default: "system" },
      defaultVoice: { type: String, default: "alloy" },
    },
    usage: {
      freeBooksUsed: { type: Number, default: 0, min: 0 },
      freeBooksLimit: { type: Number, default: 3, min: 1 },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
