const RETRYABLE = [429, 500, 503];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Opens a Gemini stream and reads its first piece.
// A failure before the first piece is retried and falls back to the next model, like generateWithRetry.
// Once the first piece has arrived the model is fixed, so later problems have to be reported to the user.
const openStreamWithRetry = async (ai, request, models, attempts = 2, delayMs = 1000) => {
  let lastError;

  for (const model of models) {
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        const stream = await ai.models.generateContentStream({ ...request, model });
        const iterator = stream[Symbol.asyncIterator]();
        const first = await iterator.next();
        return { model, iterator, first };
      } catch (err) {
        lastError = err;
        if (!RETRYABLE.includes(err.status)) throw err; // bad request, bad key, cancelled: retrying will not help

        console.warn(`Gemini stream ${err.status} on ${model} (attempt ${attempt}/${attempts})`);
        if (attempt < attempts) await sleep(delayMs * attempt);
      }
    }
  }

  throw lastError;
};

module.exports = { openStreamWithRetry };
