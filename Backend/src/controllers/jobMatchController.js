const { GoogleGenAI } = require("@google/genai");
const Document = require("../models/document");
const Chunk = require("../models/chunk");
const { generateWithRetry } = require("../utils/generateWithRetry");
const {
  MIN_JD_CHARS,
  MAX_JD_CHARS,
  MAX_DOC_CHARS,
  buildSystemInstruction,
  buildPrompt,
  parseModelJson,
  normalizeResult,
} = require("../utils/jobMatch");

const jobMatch = async (req, res) => {
  try {
    const { documentId } = req.params;
    const jobDescription = (req.body.jobDescription || "").trim();

    if (jobDescription.length < MIN_JD_CHARS) {
      return res.status(400).json({ message: "Paste the full job description (at least a few lines)." });
    }
    if (jobDescription.length > MAX_JD_CHARS) {
      return res.status(400).json({ message: "The job description is too long. Paste the main parts only." });
    }

    const doc = await Document.findOne({ _id: documentId, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.status !== "ready") return res.status(409).json({ message: "Document is still processing" });

    // A resume is short, so the AI reads the whole document instead of searching it.
    const chunks = await Chunk.find({ documentId: doc._id }).sort({ index: 1 }).select("text").lean();
    const docText = chunks.map((c) => c.text).join("\n").slice(0, MAX_DOC_CHARS);

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

    const models = [
      process.env.CHAT_MODEL || "gemini-flash-lite-latest",
      ...(process.env.CHAT_FALLBACK_MODELS || "gemini-flash-latest").split(",").map((m) => m.trim()),
    ];

    const response = await generateWithRetry(
      ai,
      {
        contents: [{ role: "user", parts: [{ text: buildPrompt(docText, jobDescription) }] }],
        config: {
          systemInstruction: buildSystemInstruction(),
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      },
      models
    );

    let result;
    try {
      result = normalizeResult(parseModelJson(response.text));
    } catch (parseError) {
      console.error("Job match parse error:", parseError.message);
      return res.status(502).json({ message: "The AI returned an unreadable answer. Please try again." });
    }

    return res.status(200).json({ result, filename: doc.filename });
  } catch (err) {
    console.error("Job match error:", err);

    if (err.status === 503 || err.status === 429) {
      return res.status(503).json({ message: "The AI is busy right now. Please try again in a moment." });
    }
    return res.status(500).json({ message: "Something went wrong while comparing. Please try again." });
  }
};

module.exports = jobMatch;
