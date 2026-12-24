const { GoogleGenAI } = require("@google/genai");
const Document = require("../models/document");
const Chunk = require("../models/chunk");
const { generateWithRetry } = require("../utils/generateWithRetry");
const { parseModelJson } = require("../utils/jobMatch");
const {
  parseOptions,
  sampleChunks,
  buildContext,
  buildSystemInstruction,
  buildPrompt,
  normalizeQuiz,
} = require("../utils/quiz");

const makeQuiz = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { count, difficulty } = parseOptions(req.body);

    const doc = await Document.findOne({ _id: documentId, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.status !== "ready") return res.status(409).json({ message: "Document is still processing" });

    const chunks = await Chunk.find({ documentId: doc._id }).sort({ index: 1 }).select("text page index").lean();
    const context = buildContext(sampleChunks(chunks));

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

    const models = [
      process.env.CHAT_MODEL || "gemini-flash-lite-latest",
      ...(process.env.CHAT_FALLBACK_MODELS || "gemini-flash-latest").split(",").map((m) => m.trim()),
    ];

    const response = await generateWithRetry(
      ai,
      {
        contents: [{ role: "user", parts: [{ text: buildPrompt(context) }] }],
        config: {
          systemInstruction: buildSystemInstruction(count, difficulty),
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      },
      models
    );

    let questions;
    try {
      questions = normalizeQuiz(parseModelJson(response.text), count);
    } catch (parseError) {
      console.error("Quiz parse error:", parseError.message);
      return res.status(502).json({ message: "The AI returned an unreadable quiz. Please try again." });
    }

    if (questions.length === 0) {
      return res.status(502).json({ message: "Could not build a quiz from this document. Please try again." });
    }

    return res.status(200).json({ questions, difficulty, filename: doc.filename });
  } catch (err) {
    console.error("Quiz error:", err);

    if (err.status === 503 || err.status === 429) {
      return res.status(503).json({ message: "The AI is busy right now. Please try again in a moment." });
    }
    return res.status(500).json({ message: "Something went wrong while making the quiz. Please try again." });
  }
};

module.exports = makeQuiz;
