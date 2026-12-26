const Document = require("../models/document");
const Conversation = require("../models/conversation");
const { toClientMessages } = require("../utils/history");

const getHistory = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    const conversation = await Conversation.findOne({ userId: req.result._id, documentId: doc._id }).lean();

    return res.status(200).json({ messages: toClientMessages(conversation?.messages) });
  } catch (err) {
    console.error("Get history error:", err);
    return res.status(500).json({ message: "Could not load the conversation." });
  }
};

const clearHistory = async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    await Conversation.deleteOne({ userId: req.result._id, documentId: doc._id });

    return res.status(200).json({ message: "Conversation cleared" });
  } catch (err) {
    console.error("Clear history error:", err);
    return res.status(500).json({ message: "Could not clear the conversation." });
  }
};

module.exports = { getHistory, clearHistory };
