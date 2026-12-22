const cosine = (a, b) => {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
};

// Returns the k most similar chunks, best first, with a score.
const topK = (queryVector, chunks, k = 5) =>
  chunks
    .map((chunk) => ({ ...chunk, score: cosine(queryVector, chunk.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

module.exports = { topK, cosine };
