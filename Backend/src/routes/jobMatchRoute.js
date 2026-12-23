const express = require("express");
const jobMatchRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const jobMatch = require("../controllers/jobMatchController");

jobMatchRouter.post("/:documentId", userMiddleware, jobMatch);

module.exports = jobMatchRouter;
