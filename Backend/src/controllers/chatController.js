const { GoogleGenAI } = require("@google/genai");
const Document = require("../models/document");
const Chunk = require("../models/chunk");
const Conversation = require("../models/conversation");
const { embedTexts } = require("../utils/embed");
const { topK } = require("../utils/retrieve");
const { generateWithRetry } = require("../utils/generateWithRetry");
const { openStreamWithRetry } = require("../utils/streamWithRetry");
const { HISTORY_LIMIT, MAX_MESSAGES, toModelHistory } = require("../utils/history");

const TOP_K = 5;

const buildSystemInstruction = (filename) => `
You are a helpful assistant for one document: "${filename}".

## RULES:
- Base every fact about the document on the CONTEXT passages in the user's message. Never invent details that are not there.
- For lookup questions (what, when, who, how many), answer only from the context. If the answer is not there, say: "I couldn't find that in your document."
- For requests to explain, summarize, review, evaluate or give advice about the document (for example "is this resume ATS friendly?"), use the context as the document's content and add your own general knowledge to give useful feedback. Make clear which points come from the document and which are your suggestions.
- Cite the passages you used like [1] or [2][3].
- Keep answers clear and well organized. Use bullet points for lists.
`;

const BUSY_MESSAGE = "The AI is busy right now. Please try again in a moment.";
const FAILED_MESSAGE = "Something went wrong while answering. Please try again.";

// Everything both endpoints need before they call Gemini.
// Returns { error: { status, message } } or the pieces of the request.
const prepareChat = async (req) => {
  const { documentId } = req.params;
  const question = typeof req.body.question === "string" ? req.body.question.trim() : "";

  if (!question) return { error: { status: 400, message: "Question is required" } };

  const doc = await Document.findOne({ _id: documentId, userId: req.result._id });
  if (!doc) return { error: { status: 404, message: "Document not found" } };
  if (doc.status !== "ready") return { error: { status: 409, message: "Document is still processing" } };

  // 1. Embed the question
  const [queryVector] = await embedTexts([question], "RETRIEVAL_QUERY");

  // 2. Find the most similar chunks of this document.
  // Short documents (like a resume): send everything. Longer ones: send the best matches.
  const chunks = await Chunk.find({ documentId: doc._id }).select("text page index embedding").lean();
  const best = chunks.length <= 12 ? topK(queryVector, chunks, chunks.length) : topK(queryVector, chunks, TOP_K);

  // 3. Build the prompt: numbered context + question
  const context = best.map((c, i) => `[${i + 1}] (page ${c.page})\n${c.text}`).join("\n\n");
  const prompt = `CONTEXT:\n${context}\n\nQUESTION:\n${question}`;

  // The earlier messages come from the saved conversation, not from the browser
  const conversation = await Conversation.findOne({ userId: req.result._id, documentId: doc._id })
    .select({ messages: { $slice: -HISTORY_LIMIT } })
    .lean();
  const pastMessages = toModelHistory(conversation?.messages);

  // Main model first, then the fallbacks if Google is busy or over quota
  const models = [
    process.env.CHAT_MODEL || "gemini-flash-lite-latest",
    ...(process.env.CHAT_FALLBACK_MODELS || "gemini-flash-latest").split(",").map((m) => m.trim()),
  ];

  const sources = best.map((c, i) => ({
    id: i + 1,
    page: c.page,
    score: Number(c.score.toFixed(3)),
    text: c.text.length > 240 ? `${c.text.slice(0, 240)}...` : c.text,
  }));

  return {
    doc,
    question,
    sources,
    models,
    ai: new GoogleGenAI({ apiKey: process.env.GEMINI_KEY }),
    request: {
      contents: [...pastMessages, { role: "user", parts: [{ text: prompt }] }],
      config: { systemInstruction: buildSystemInstruction(doc.filename) },
    },
  };
};

// Saves the question and answer. A saving problem must not break the answer itself.
const saveExchange = async (userId, doc, question, answer, sources) => {
  try {
    await Conversation.updateOne(
      { userId, documentId: doc._id },
      {
        $push: {
          messages: {
            $each: [
              { role: "user", text: question },
              { role: "model", text: answer, sources },
            ],
            $slice: -MAX_MESSAGES,
          },
        },
      },
      { upsert: true }
    );
  } catch (saveError) {
    console.error("Could not save conversation:", saveError.message);
  }
};

// Whole answer in one response
const chatWithDocument = async (req, res) => {
  try {
    const prepared = await prepareChat(req);
    if (prepared.error) return res.status(prepared.error.status).json({ message: prepared.error.message });

    const { doc, question, sources, models, ai, request } = prepared;

    const response = await generateWithRetry(ai, request, models);
    const aiText = response.text;

    const finishReason = response?.candidates?.[0]?.finishReason;
    if (finishReason && finishReason !== "STOP") console.log("AI finishReason:", finishReason);

    if (aiText) await saveExchange(req.result._id, doc, question, aiText, sources);

    return res.status(200).json({ message: aiText || "No response from AI", sources });
  } catch (err) {
    console.error("Chat error:", err);

    if (err.status === 503 || err.status === 429) return res.status(503).json({ message: BUSY_MESSAGE });
    return res.status(500).json({ message: FAILED_MESSAGE });
  }
};

// Answer sent piece by piece as server-sent events:
//   { type: "sources", sources }  { type: "token", text }  { type: "done" }  { type: "error", message }
const send = (res, event) => res.write(`data: ${JSON.stringify(event)}\n\n`);

const streamChat = async (req, res) => {
  let started = false;
  let clientGone = false;
  const controller = new AbortController();

  try {
    const prepared = await prepareChat(req);
    if (prepared.error) return res.status(prepared.error.status).json({ message: prepared.error.message });

    const { doc, question, sources, models, ai, request } = prepared;

    // If the browser leaves (new chat, another document, closed tab), stop asking Gemini
    res.on("close", () => {
      if (!res.writableFinished) {
        clientGone = true;
        controller.abort();
      }
    });

    // Errors before the first piece (busy, over quota) still get a normal JSON error response
    const { iterator, first } = await openStreamWithRetry(
      ai,
      { ...request, config: { ...request.config, abortSignal: controller.signal } },
      models
    );

    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // tells proxies such as nginx not to hold the stream back
    res.flushHeaders();
    started = true;

    send(res, { type: "sources", sources });

    let answer = "";
    let finishReason;
    let result = first;

    while (!result.done && !clientGone) {
      const text = result.value?.text;
      if (text) {
        answer += text;
        send(res, { type: "token", text });
      }
      finishReason = result.value?.candidates?.[0]?.finishReason ?? finishReason;
      result = await iterator.next();
    }

    if (clientGone) return; // a cancelled answer is not saved

    if (finishReason && finishReason !== "STOP") console.log("AI finishReason:", finishReason);

    if (!answer) {
      send(res, { type: "error", message: "The AI returned an empty answer. Please try again." });
      return res.end();
    }

    await saveExchange(req.result._id, doc, question, answer, sources);

    send(res, { type: "done" });
    return res.end();
  } catch (err) {
    if (clientGone) return;
    console.error("Stream chat error:", err);

    const busy = err.status === 503 || err.status === 429;

    if (!started) return res.status(busy ? 503 : 500).json({ message: busy ? BUSY_MESSAGE : FAILED_MESSAGE });

    if (!res.writableEnded) {
      send(res, { type: "error", message: busy ? BUSY_MESSAGE : "The answer was interrupted. Please try again." });
      res.end();
    }
  }
};

module.exports = { chatWithDocument, streamChat };
