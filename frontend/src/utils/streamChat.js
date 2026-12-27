import axiosClient from "./axiosClient";
import { parseSse } from "./sse";

// Asks a question and calls onEvent for every event the server sends:
//   { type: "sources", sources }  { type: "token", text }  { type: "done" }  { type: "error", message }
// axios cannot read a response while it is still arriving, so this uses fetch.
// Throws an Error with a readable message if the server refuses the request.
export const streamChat = async (documentId, question, { signal, onEvent }) => {
  const response = await fetch(`${axiosClient.defaults.baseURL}/chat/${documentId}/stream`, {
    method: "POST",
    credentials: "include", // sends the login cookie
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
    signal,
  });

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    try {
      const data = await response.json();
      if (data.message) message = data.message;
    } catch (err) {
      // the body was not JSON: keep the general message
    }
    throw new Error(message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parsed = parseSse(buffer);
    buffer = parsed.rest;
    parsed.events.forEach(onEvent);
  }

  // an event that arrived without its final blank line
  const last = parseSse(`${buffer + decoder.decode()}\n\n`);
  last.events.forEach(onEvent);
};
