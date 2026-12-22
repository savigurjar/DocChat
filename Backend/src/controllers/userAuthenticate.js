const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/users");
const redisClient = require("../config/redis");
const { validateRegister } = require("../utils/validator");

const COOKIE_MAX_AGE = 60 * 60 * 1000; // 1 hour

const cookieOptions = () => ({
  maxAge: COOKIE_MAX_AGE,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
});

const publicUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  emailId: user.emailId,
  role: user.role,
});

const signToken = (user) =>
  jwt.sign({ _id: user._id, emailId: user.emailId, role: user.role }, process.env.JWT_KEY, {
    expiresIn: "1h",
  });

const register = async (req, res) => {
  try {
    validateRegister(req.body);

    const { firstName, emailId, password } = req.body;
    const exists = await User.findOne({ emailId: emailId.toLowerCase() });
    if (exists) return res.status(409).json({ message: "Email already registered" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ firstName, emailId, password: hashed, role: "user" });

    res.cookie("token", signToken(user), cookieOptions());
    res.status(201).json({ user: publicUser(user), message: "Registered successfully" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { emailId, password } = req.body;
    if (!emailId || !password) return res.status(400).json({ message: "Invalid credentials" });

    const user = await User.findOne({ emailId: emailId.toLowerCase() });
    const match = user && (await bcrypt.compare(password, user.password));
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    res.cookie("token", signToken(user), cookieOptions());
    res.status(200).json({ user: publicUser(user), message: "Logged in successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const logout = async (req, res) => {
  try {
    const { token } = req.cookies;
    const payload = jwt.decode(token);

    // Block the token until it would have expired anyway
    if (redisClient.isReady) {
      await redisClient.set(`token:${token}`, "blocked");
      await redisClient.expireAt(`token:${token}`, payload.exp);
    }

    res.cookie("token", "", { ...cookieOptions(), maxAge: 0 });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const check = (req, res) => {
  res.status(200).json({ user: publicUser(req.result), message: "Valid User" });
};

module.exports = { register, login, logout, check };
