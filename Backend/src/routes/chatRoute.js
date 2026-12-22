const express = require("express");
const chatRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const chatWithDocument = require("../controllers/chatController");

chatRouter.post("/:documentId", userMiddleware, chatWithDocument);

module.exports = chatRouter;
