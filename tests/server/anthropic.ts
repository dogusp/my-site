/** Stands in for Anthropic in the browser tests: the same stream of events, no key and no cost. */
import { createServer } from "node:http";

/** What the "model" says for a question with this word in it. */
const REPLIES: [RegExp, string[]][] = [
  [/coffee/i, ["[[no", "ne]]\n", "I haven’t written ", "about that here. ", "LinkedIn is the place to ask."]],
  [/plasma/i, ["[[kde]]\nIt is ", "my desktop theme."]],
];

createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.method !== "POST") return res.end("ready");
    const messages = JSON.parse(body).messages as { content: string }[];
    const q = messages.at(-1)!.content;
    if (/overloaded/i.test(q)) {
      res.writeHead(529, { "content-type": "application/json" });
      return res.end(JSON.stringify({ type: "error", error: { type: "overloaded_error", message: "Overloaded" } }));
    }
    const refused = /refuse/i.test(q);
    const say = refused ? ["[[none]]\nThis is"] : (REPLIES.find(([m]) => m.test(q))?.[1] ?? ["[[none]]\nTurns: ", String(messages.length)]);
    res.writeHead(200, { "content-type": "text/event-stream" });
    const send = (type: string, data: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    const usage = { input_tokens: 40, cache_creation_input_tokens: 0, cache_read_input_tokens: 2000, output_tokens: 1 };
    send("message_start", { message: { id: "msg_test", type: "message", role: "assistant", model: "claude-haiku-5-5", content: [], stop_reason: null, stop_sequence: null, usage } });
    send("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const text of say) send("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
    send("content_block_stop", { index: 0 });
    send("message_delta", { delta: { stop_reason: refused ? "refusal" : "end_turn", stop_sequence: null }, usage: { output_tokens: 30 } });
    send("message_stop", {});
    res.end();
  });
}).listen(4323, "127.0.0.1");
