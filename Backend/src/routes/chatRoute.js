const express = require("express");
const chatRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const chatWithDocument = require("../controllers/chatController");
const { getHistory, clearHistory } = require("../controllers/historyController");

chatRouter.get("/:documentId/history", userMiddleware, getHistory);
chatRouter.delete("/:documentId/history", userMiddleware, clearHistory);
chatRouter.post("/:documentId", userMiddleware, chatWithDocument);

module.exports = chatRouter;
