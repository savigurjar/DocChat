// Splits pages into overlapping chunks, breaking at sentence or word boundaries.
// Returns [{ text, page, index }, ...]
const chunkText = (pages, size = 800, overlap = 150) => {
  const chunks = [];
  let index = 0;

  for (const { page, text } of pages) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) continue;

    let start = 0;
    while (start < clean.length) {
      let end = Math.min(start + size, clean.length);

      if (end < clean.length) {
        // prefer ending on a sentence, otherwise on a space
        const windowText = clean.slice(start, end);
        const sentenceEnd = Math.max(
          windowText.lastIndexOf(". "),
          windowText.lastIndexOf("? "),
          windowText.lastIndexOf("! ")
        );
        const spaceEnd = windowText.lastIndexOf(" ");

        if (sentenceEnd > size * 0.5) end = start + sentenceEnd + 1;
        else if (spaceEnd > size * 0.5) end = start + spaceEnd;
      }

      const piece = clean.slice(start, end).trim();
      if (piece.length > 20) chunks.push({ text: piece, page, index: index++ });

      if (end >= clean.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }

  return chunks;
};

module.exports = chunkText;
