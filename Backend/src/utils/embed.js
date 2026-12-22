const { GoogleGenAI } = require("@google/genai");

const BATCH_SIZE = 100;

const getClient = () => new GoogleGenAI({ apiKey: process.env.GEMINI_KEY });

// taskType: "RETRIEVAL_DOCUMENT" for stored chunks, "RETRIEVAL_QUERY" for questions
const embedTexts = async (texts, taskType = "RETRIEVAL_DOCUMENT") => {
  const ai = getClient();
  const vectors = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    const response = await ai.models.embedContent({
      model: process.env.EMBED_MODEL || "gemini-embedding-001",
      contents: batch,
      config: {
        taskType,
        outputDimensionality: Number(process.env.EMBED_DIM) || 768,
      },
    });

    response.embeddings.forEach((e) => vectors.push(e.values));
  }

  return vectors;
};

module.exports = { embedTexts };
