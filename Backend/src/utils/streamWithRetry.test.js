const assert = require("assert");
const { openStreamWithRetry } = require("./streamWithRetry");

const fail = (status) => Object.assign(new Error("fail"), { status });

// a fake Gemini: each model has a script of what happens when a stream is opened
const makeAi = (script) => {
  const opened = [];
  return {
    opened,
    models: {
      generateContentStream: async ({ model }) => {
        opened.push(model);
        const step = script[model]?.shift();
        if (step instanceof Error) throw step;
        const pieces = step || ["ok"];
        return (async function* () {
          for (const p of pieces) {
            if (p instanceof Error) throw p;
            yield { text: p };
          }
        })();
      },
    },
  };
};

(async () => {
  const sleepless = (fn) => fn;

  // 1. works first time and hands over the first piece
  let ai = makeAi({ a: [["Hel", "lo"]] });
  let r = await openStreamWithRetry(ai, { contents: "x" }, ["a", "b"], 2, 1);
  assert.strictEqual(r.model, "a");
  assert.strictEqual(r.first.value.text, "Hel");
  assert.strictEqual((await r.iterator.next()).value.text, "lo");
  assert.strictEqual((await r.iterator.next()).done, true);

  // 2. busy when opening, then fine on the same model
  ai = makeAi({ a: [fail(503), ["ok"]] });
  r = await openStreamWithRetry(ai, { contents: "x" }, ["a", "b"], 2, 1);
  assert.deepStrictEqual(ai.opened, ["a", "a"]);

  // 3. a stream that dies before its first piece counts as a failure and moves to the next model
  ai = makeAi({ a: [[fail(503)], [fail(503)]], b: [["from b"]] });
  r = await openStreamWithRetry(ai, { contents: "x" }, ["a", "b"], 2, 1);
  assert.strictEqual(r.model, "b");
  assert.strictEqual(r.first.value.text, "from b");

  // 4. non-retryable error stops at once
  ai = makeAi({ a: [fail(400)] });
  await assert.rejects(() => openStreamWithRetry(ai, { contents: "x" }, ["a", "b"], 2, 1), { status: 400 });
  assert.deepStrictEqual(ai.opened, ["a"]);

  // 5. everything busy: the last error is thrown
  ai = makeAi({ a: [fail(503), fail(503)], b: [fail(429), fail(429)] });
  await assert.rejects(() => openStreamWithRetry(ai, { contents: "x" }, ["a", "b"], 2, 1), { status: 429 });
  assert.strictEqual(ai.opened.length, 4);

  // 6. an error after the first piece is not hidden: it reaches whoever reads the stream
  ai = makeAi({ a: [["start", fail(503)]] });
  r = await openStreamWithRetry(ai, { contents: "x" }, ["a"], 2, 1);
  assert.strictEqual(r.first.value.text, "start");
  await assert.rejects(() => r.iterator.next(), { status: 503 });

  console.log("streamWithRetry OK");
})().catch((e) => { console.error("FAIL", e); process.exit(1); });
