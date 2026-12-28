/** Stands in for Workers AI in the browser tests: the same stream of events, no account and no cost. */
import { createServer } from "node:http";

/** What the "model" says for a question with this word in it. */
const REPLIES: [RegExp, string[]][] = [
  [/coffee/i, ["[[no", "ne]]\n", "I haven’t written ", "about that here. ", "LinkedIn is the place to ask."]],
  [/plasma/i, ["[[kde]]\nIt is ", "my desktop theme."]],
];

let hung = 0;
createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    if (req.method !== "POST") return res.end("ready");
    const messages = JSON.parse(body).messages as { role: string; content: string }[];
    const q = messages.at(-1)!.content;
    if (/overloaded/i.test(q)) {
      res.writeHead(429);
      return res.end("4006: you have used up your daily free allocation");
    }
    // the first request with this word is left hanging, the next is answered
    if (/queue/i.test(q) && hung++ % 2 === 0) return;
    const refused = /refuse/i.test(q);
    const say = refused ? ["[[none]]\nThis is"] : (REPLIES.find(([m]) => m.test(q))?.[1] ?? ["[[none]]\nTurns: ", String(messages.filter((m) => m.role !== "system").length)]);
    res.writeHead(200, { "content-type": "text/event-stream" });
    const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);
    const chunk = (content: string, finish_reason: string | null = null) =>
      send({ object: "chat.completion.chunk", choices: [{ index: 0, delta: { reasoning_content: null, content }, finish_reason }], usage: { prompt_tokens: 0, completion_tokens: 1 } });
    for (const text of say) chunk(text);
    chunk("", refused ? "content_filter" : "stop");
    send({ response: "", usage: { prompt_tokens: 2570, completion_tokens: 30, total_tokens: 2600 } });
    res.write("data: [DONE]\n\n");
    res.end();
  });
}).listen(4323, "127.0.0.1");
