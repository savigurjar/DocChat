const Document = require("../models/document");
const Chunk = require("../models/chunk");
const parseFile = require("../utils/parseFile");
const chunkText = require("../utils/chunkText");
const { embedTexts } = require("../utils/embed");
const Conversation = require("../models/conversation");

const MAX_CHUNKS = 500; // protects the embedding quota

const uploadDocument = async (req, res) => {
  let doc;
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "No file uploaded" });

    const userId = req.result._id;

    const pages = await parseFile(file);
    const chunks = chunkText(pages);

    if (chunks.length === 0) {
      return res.status(400).json({ message: "No readable text found in this file" });
    }
    if (chunks.length > MAX_CHUNKS) {
      return res.status(400).json({ message: "File is too large. Try a smaller document." });
    }

    doc = await Document.create({
      userId,
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      pageCount: pages.length,
      status: "processing",
    });

    const vectors = await embedTexts(chunks.map((c) => c.text), "RETRIEVAL_DOCUMENT");

    await Chunk.insertMany(
      chunks.map((c, i) => ({
        documentId: doc._id,
        userId,
        text: c.text,
        page: c.page,
        index: c.index,
        embedding: vectors[i],
      }))
    );

    doc.chunkCount = chunks.length;
    doc.status = "ready";
    await doc.save();

    res.status(201).json({ document: doc, message: "Document is ready" });
  } catch (err) {
    console.error("Upload error:", err);

    // Do not leave half-processed documents behind
    if (doc) {
      await Chunk.deleteMany({ documentId: doc._id });
      await Document.findByIdAndDelete(doc._id);
    }

    res.status(err.status || 500).json({ message: err.message || "Failed to process document" });
  }
};

const getDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.result._id }).sort({ createdAt: -1 });
    res.status(200).json({ documents });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    await Chunk.deleteMany({ documentId: doc._id });
    await Chunk.deleteMany({ documentId: doc._id });
    await Conversation.deleteMany({ documentId: doc._id });
    await doc.deleteOne();
    

    res.status(200).json({ message: "Document deleted" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { uploadDocument, getDocuments, deleteDocument };
