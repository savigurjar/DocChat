const express = require("express");
const documentRouter = express.Router();
const userMiddleware = require("../middleware/userMiddleware");
const upload = require("../middleware/upload");
const { uploadDocument, getDocuments, deleteDocument } = require("../controllers/documentController");

documentRouter.post("/upload", userMiddleware, upload.single("file"), uploadDocument);
documentRouter.get("/", userMiddleware, getDocuments);
documentRouter.delete("/:id", userMiddleware, deleteDocument);

module.exports = documentRouter;
