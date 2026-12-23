const RETRYABLE = [429, 500, 503];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Tries each model in order. Every model gets a few attempts with a growing pause
// when Google says it is busy (503), over quota (429) or has a server error (500).
const generateWithRetry = async (ai, request, models, attempts = 2, delayMs = 1000) => {
  let lastError;

  for (const model of models) {
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        return await ai.models.generateContent({ ...request, model });
      } catch (err) {
        lastError = err;
        if (!RETRYABLE.includes(err.status)) throw err; // bad request, bad key: retrying will not help

        console.warn(`Gemini ${err.status} on ${model} (attempt ${attempt}/${attempts})`);
        if (attempt < attempts) await sleep(delayMs * attempt);
      }
    }
  }

  throw lastError;
};

module.exports = { generateWithRetry };