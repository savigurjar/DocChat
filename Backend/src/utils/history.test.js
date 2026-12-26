const assert = require("assert");
const Conversation = require("../models/conversation");
const { toClientMessages, toModelHistory } = require("./history");

// client shape: sources only on answers
const client = toClientMessages([
  { role: "user", text: "What is the CGPA?" },
  { role: "model", text: "It is 8.3 [1].", sources: [{ id: 1, page: 1, score: 0.9, text: "CGPA 8.3" }] },
  { role: "model", text: "No sources here", sources: [] },
]);
assert.deepStrictEqual(client[0], { role: "user", parts: [{ text: "What is the CGPA?" }] });
assert.deepStrictEqual(client[1].sources, [{ id: 1, page: 1, score: 0.9, text: "CGPA 8.3" }]);
assert.ok(!("sources" in client[2]), "empty sources are left out");
assert.deepStrictEqual(toClientMessages(undefined), []);

// model history: starts with a user turn and drops junk
const history = toModelHistory([
  { role: "model", text: "stray answer" },
  { role: "user", text: "Q1" },
  { role: "model", text: "A1" },
  { role: "system", text: "ignored" },
  { role: "user", text: "" },
]);
assert.deepStrictEqual(history, [
  { role: "user", parts: [{ text: "Q1" }] },
  { role: "model", parts: [{ text: "A1" }] },
]);
assert.deepStrictEqual(toModelHistory(undefined), []);

// schema accepts a real conversation and rejects bad ones
(async () => {
  const id = "64b7f0c2a1b2c3d4e5f60718";
  const ok = new Conversation({
    userId: id,
    documentId: id,
    messages: [{ role: "user", text: "hi" }, { role: "model", text: "hello", sources: [{ id: 1, page: 2, score: 0.5, text: "x" }] }],
  });
  await ok.validate();
  assert.strictEqual(ok.messages[0].sources, undefined, "user messages have no sources array");
  assert.ok(ok.toObject().messages[1].sources[0].page === 2);

  await assert.rejects(new Conversation({ userId: id, documentId: id, messages: [{ role: "robot", text: "x" }] }).validate(), "bad role rejected");
  await assert.rejects(new Conversation({ userId: id, messages: [] }).validate(), "documentId required");

  console.log("history OK");
})();
