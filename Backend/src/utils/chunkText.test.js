const assert = require("assert");
const chunkText = require("./chunkText");

const sentence = "RAG retrieves relevant passages before the model answers. ";
const pages = [
  { page: 1, text: sentence.repeat(60) },
  { page: 2, text: "Short page that is long enough to keep as a single chunk." },
  { page: 3, text: "   " },
];

const chunks = chunkText(pages, 800, 150);

assert.ok(chunks.length > 3, "long page should split into several chunks");
assert.ok(chunks.every((c) => c.text.length <= 800), "no chunk exceeds the size limit");
assert.deepStrictEqual(chunks.map((c) => c.index), chunks.map((_, i) => i), "indexes are sequential");
assert.ok(chunks.some((c) => c.page === 2), "page 2 is kept");
assert.ok(!chunks.some((c) => c.page === 3), "blank page is skipped");
assert.ok(chunks[0].text.endsWith("."), "chunks end on a sentence when possible");

console.log(`chunkText OK (${chunks.length} chunks)`);
