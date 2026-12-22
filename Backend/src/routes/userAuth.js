const express = require("express");
const authRouter = express.Router();
const { register, login, logout, check } = require("../controllers/userAuthenticate");
const userMiddleware = require("../middleware/userMiddleware");

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/logout", userMiddleware, logout);
authRouter.get("/check", userMiddleware, check);

module.exports = authRouter;
