const express = require("express");
const quizRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const makeQuiz = require("../controllers/quizController");

quizRouter.post("/:documentId", userMiddleware, makeQuiz);

module.exports = quizRouter;
