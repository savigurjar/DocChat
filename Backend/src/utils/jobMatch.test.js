const assert = require("assert");
const { parseModelJson, normalizeResult, buildPrompt } = require("./jobMatch");

// 1. plain JSON, fenced JSON and JSON wrapped in a sentence all parse
assert.deepStrictEqual(parseModelJson('{"a":1}'), { a: 1 });
assert.deepStrictEqual(parseModelJson('```json\n{"a":1}\n```'), { a: 1 });
assert.deepStrictEqual(parseModelJson('Here you go: {"a":1} Hope it helps'), { a: 1 });
assert.throws(() => parseModelJson("no json here"));
assert.throws(() => parseModelJson(""));

// 2. a messy model reply is cleaned into the shape the UI expects
const result = normalizeResult({
  matchScore: "142.6",
  summary: "  Good fit.  ",
  matchedKeywords: ["React", "react", " Node.js ", 42, ""],
  missingKeywords: [
    "Docker",
    { keyword: "Jest", importance: "high" },
    { keyword: "AWS", importance: "urgent" },
    { keyword: "" },
  ],
  strengths: ["Strong projects"],
  improvements: ["Add metrics", { section: "Projects", suggestion: "Name the stack first" }, { section: "X" }],
  bulletRewrites: [{ original: "Built app", suggested: "Built app used by [X] users" }, { original: "only original" }],
});

assert.strictEqual(result.matchScore, 100, "score is clamped to 100");
assert.strictEqual(result.summary, "Good fit.");
assert.deepStrictEqual(result.matchedKeywords, ["React", "Node.js"], "deduplicated, trimmed, strings only");
assert.deepStrictEqual(result.missingKeywords, [
  { keyword: "Docker", importance: "medium" },
  { keyword: "Jest", importance: "high" },
  { keyword: "AWS", importance: "medium" },
]);
assert.deepStrictEqual(result.improvements, [
  { section: "General", suggestion: "Add metrics" },
  { section: "Projects", suggestion: "Name the stack first" },
]);
assert.strictEqual(result.bulletRewrites.length, 1);

// 3. missing or broken input still returns a safe shape
const empty = normalizeResult({});
assert.strictEqual(empty.matchScore, 0);
assert.deepStrictEqual(empty.missingKeywords, []);
assert.deepStrictEqual(normalizeResult(undefined).strengths, []);

// 4. the prompt contains both inputs
const prompt = buildPrompt("RESUME TEXT", "JOB TEXT");
assert.ok(prompt.includes("RESUME TEXT") && prompt.includes("JOB TEXT"));

console.log("jobMatch OK");
