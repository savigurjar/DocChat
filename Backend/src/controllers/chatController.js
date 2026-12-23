const { GoogleGenAI } = require("@google/genai");
const Document = require("../models/document");
const Chunk = require("../models/chunk");
const { embedTexts } = require("../utils/embed");
const { topK } = require("../utils/retrieve");
const { generateWithRetry } = require("../utils/generateWithRetry");

const TOP_K = 5;
const HISTORY_LIMIT = 6; // last 6 messages keep the prompt small

const buildSystemInstruction = (filename) => `
You are a helpful assistant for one document: "${filename}".

## RULES:
- Base every fact about the document on the CONTEXT passages in the user's message. Never invent details that are not there.
- For lookup questions (what, when, who, how many), answer only from the context. If the answer is not there, say: "I couldn't find that in your document."
- For requests to explain, summarize, review, evaluate or give advice about the document (for example "is this resume ATS friendly?"), use the context as the document's content and add your own general knowledge to give useful feedback. Make clear which points come from the document and which are your suggestions.
- Cite the passages you used like [1] or [2][3].
- Keep answers clear and well organized. Use bullet points for lists.
`;

const chatWithDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { question, history = [] } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ message: "Question is required" });
    }

    const doc = await Document.findOne({ _id: documentId, userId: req.result._id });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    if (doc.status !== "ready") return res.status(409).json({ message: "Document is still processing" });

    // 1. Embed the question
    const [queryVector] = await embedTexts([question], "RETRIEVAL_QUERY");

    // 2. Find the most similar chunks of this document.
    // Short documents (like a resume): send everything. Longer ones: send the best matches.
    const chunks = await Chunk.find({ documentId: doc._id }).select("text page index embedding").lean();
    const best = chunks.length <= 12 ? topK(queryVector, chunks, chunks.length) : topK(queryVector, chunks, TOP_K);

    // 3. Build the prompt: numbered context + question
    const context = best
      .map((c, i) => `[${i + 1}] (page ${c.page})\n${c.text}`)
      .join("\n\n");

    const prompt = `CONTEXT:\n${context}\n\nQUESTION:\n${question}`;

    // History keeps the same { role, parts } shape used by Gemini
    const pastMessages = history
      .slice(-HISTORY_LIMIT)
      .filter((m) => m && (m.role === "user" || m.role === "model") && m.parts?.[0]?.text);

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

    // Main model first, then the fallbacks if Google is busy or over quota
    const models = [
      process.env.CHAT_MODEL || "gemini-flash-lite-latest",
      ...(process.env.CHAT_FALLBACK_MODELS || "gemini-flash-latest").split(",").map((m) => m.trim()),
    ];

    const response = await generateWithRetry(
      ai,
      {
        contents: [...pastMessages, { role: "user", parts: [{ text: prompt }] }],
        config: { systemInstruction: buildSystemInstruction(doc.filename) },
      },
      models
    );

    const aiText = response.text;

    const finishReason = response?.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== "STOP") console.log("AI finishReason:", finishReason);

    return res.status(200).json({
      message: aiText || "No response from AI",
      sources: best.map((c, i) => ({
        id: i + 1,
        page: c.page,
        score: Number(c.score.toFixed(3)),
        text: c.text.length > 240 ? `${c.text.slice(0, 240)}...` : c.text,
      })),
    });
  } catch (err) {
    console.error("Chat error:", err);

    if (err.status === 503 || err.status === 429) {
      return res.status(503).json({ message: "The AI is busy right now. Please try again in a moment." });
    }
    return res.status(500).json({ message: "Something went wrong while answering. Please try again." });
  }
};

module.exports = chatWithDocument;