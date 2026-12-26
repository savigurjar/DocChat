const HISTORY_LIMIT = 6; // messages sent to Gemini as context
const MAX_MESSAGES = 200; // messages kept per conversation

// Shape the chat page uses: { role, parts: [{ text }], sources? }
const toClientMessages = (messages = []) =>
  messages.map((m) => ({
    role: m.role,
    parts: [{ text: m.text }],
    ...(m.sources?.length ? { sources: m.sources } : {}),
  }));

// Shape Gemini expects. Gemini wants the conversation to start with a user turn.
const toModelHistory = (messages = []) => {
  const valid = messages
    .filter((m) => m && (m.role === "user" || m.role === "model") && typeof m.text === "string" && m.text)
    .map((m) => ({ role: m.role, parts: [{ text: m.text }] }));

  while (valid.length > 0 && valid[0].role !== "user") valid.shift();
  return valid;
};

module.exports = { HISTORY_LIMIT, MAX_MESSAGES, toClientMessages, toModelHistory };
