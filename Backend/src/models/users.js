const mongoose = require("mongoose");
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, minLength: 2, maxLength: 30, trim: true },
    emailId: { type: String, required: true, unique: true, lowercase: true, trim: true, immutable: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
);

const User = mongoose.model("user", userSchema);
module.exports = User;
