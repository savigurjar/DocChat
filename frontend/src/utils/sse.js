// Splits received text into complete server-sent events.
// Returns the events found so far and the unfinished rest, to be joined with the next piece of text.
export const parseSse = (buffer) => {
  const parts = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = parts.pop(); // the last piece may be cut in half
  const events = [];

  for (const part of parts) {
    const data = part
      .split("\n")
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");

    if (!data) continue;

    try {
      events.push(JSON.parse(data));
    } catch (err) {
      // ignore a piece that is not valid JSON
    }
  }

  return { events, rest };
};
