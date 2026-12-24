const assert = require("assert");
const { parseOptions, sampleChunks, buildContext, normalizeQuiz, buildSystemInstruction } = require("./quiz");

// 1. options fall back to safe defaults and stay in range
assert.deepStrictEqual(parseOptions({}), { count: 5, difficulty: "medium" });
assert.deepStrictEqual(parseOptions({ count: 99, difficulty: "hard" }), { count: 10, difficulty: "hard" });
assert.deepStrictEqual(parseOptions({ count: 1, difficulty: "extreme" }), { count: 3, difficulty: "medium" });
assert.deepStrictEqual(parseOptions({ count: "abc" }), { count: 5, difficulty: "medium" });

// 2. short documents are sent whole, long ones are sampled evenly and in order
const small = [{ text: "a".repeat(100), page: 1 }, { text: "b".repeat(100), page: 2 }];
assert.strictEqual(sampleChunks(small, 1000).length, 2);

const big = Array.from({ length: 100 }, (_, i) => ({ text: "x".repeat(800), page: i + 1 }));
const sampled = sampleChunks(big, 24000);
const chars = sampled.reduce((n, c) => n + c.text.length, 0);
assert.ok(chars <= 24000, "stays inside the budget");
assert.ok(sampled.length >= 20 && sampled.length < 100);
assert.strictEqual(sampled[0].page, 1, "starts at the beginning");
assert.ok(sampled[sampled.length - 1].page > 80, "reaches the end of the document");
assert.ok(sampled.every((c, i) => i === 0 || c.page > sampled[i - 1].page), "keeps document order");
assert.ok(buildContext(small).startsWith("[page 1]\naaaa"));

// 3. validation drops bad questions
const good = { question: "What is 2+2?", options: ["3", "4", "5", "6"], answerIndex: 1, explanation: "Math.", page: 3 };
const quiz = normalizeQuiz(
  {
    questions: [
      good,
      { ...good }, // duplicate question
      { question: "Two options only", options: ["a", "b"], answerIndex: 0 },
      { question: "Repeated option", options: ["a", "a", "b", "c"], answerIndex: 0 },
      { question: "Bad index", options: ["a", "b", "c", "d"], answerIndex: 4 },
      { question: "Empty option", options: ["a", "", "c", "d"], answerIndex: 0 },
      { question: "", options: ["a", "b", "c", "d"], answerIndex: 0 },
      { question: "No page", options: ["a", "b", "c", "d"], answerIndex: "2", explanation: "  ok  " },
    ],
  },
  10
);
assert.strictEqual(quiz.length, 2);
assert.strictEqual(quiz[0].page, 3);
assert.strictEqual(quiz[1].page, null);
assert.strictEqual(quiz[1].explanation, "ok");

// 4. shuffling keeps the correct answer pointing at the right text, whatever the random order
for (const rng of [() => 0, () => 0.99, () => 0.5, Math.random]) {
  const [q] = normalizeQuiz({ questions: [good] }, 5, rng);
  assert.strictEqual(q.options[q.answerIndex], "4");
  assert.deepStrictEqual([...q.options].sort(), ["3", "4", "5", "6"]);
}

// 5. count limit and empty input
assert.strictEqual(normalizeQuiz({ questions: Array.from({ length: 8 }, (_, i) => ({ ...good, question: `Q${i}` })) }, 3).length, 3);
assert.deepStrictEqual(normalizeQuiz({}), []);
assert.deepStrictEqual(normalizeQuiz(undefined), []);
assert.ok(buildSystemInstruction(7, "hard").includes("exactly 7 questions"));

console.log("quiz utils OK");
