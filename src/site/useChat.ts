import { useCallback, useEffect, useRef, useState } from "react";
import { type Answer, type AnswerId, byId, exact, match, UNKNOWN } from "../content/answers";
import { still } from "./motion";
import { isOpen, stream } from "./chatStream";

export interface Exchange {
  id: number;
  q: string;
  text: string;
  show?: Answer["show"];
  next: AnswerId[];
  state: "waiting" | "writing" | "done";
  /** Prepared answers come word by word on a clock of their own; the Worker's come as they are written. */
  prepared: boolean;
}

const THINK = 650;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useChat() {
  const [log, setLog] = useState<Exchange[]>([]);
  const latest = useRef(log);
  latest.current = log;
  const ids = useRef(0);
  const running = useRef<AbortController>(null);
  // whether an AI answers here (D77); a question asked before that is known waits for it
  const [ai, setAi] = useState(false);
  const known = useRef<Promise<boolean>>(Promise.resolve(false));
  useEffect(() => {
    const gone = new AbortController();
    known.current = isOpen(gone.signal);
    known.current.then((yes) => !gone.signal.aborted && setAi(yes));
    return () => {
      gone.abort();
      running.current?.abort();
    };
  }, []);

  const ask = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q) return;
    running.current?.abort();
    const stop = new AbortController();
    running.current = stop;
    const id = ++ids.current;
    const change = (part: Partial<Exchange>) => {
      if (!stop.signal.aborted) setLog((l) => l.map((x) => (x.id === id ? { ...x, ...part } : x)));
    };
    const before = latest.current.filter((x) => x.text).map((x) => ({ q: x.q, a: x.text }));
    // a question left behind keeps what it has; one without a word yet goes
    setLog((l) => [
      ...l.filter((x) => x.text).map((x) => ({ ...x, state: "done" as const })),
      { id, q, text: "", next: [], state: "waiting", prepared: true },
    ]);

    const say = async (a: Pick<Answer, "text" | "next" | "show">) => {
      if (!still()) await wait(THINK);
      change({ text: a.text, show: a.show, next: a.next, state: "done", prepared: true });
    };
    const ready = exact(q);
    if (ready) return say(ready);
    if (!(await known.current)) return say(match(q) ?? UNKNOWN);
    try {
      let text = "";
      let about: Answer | undefined;
      for await (const part of stream(q, before, stop.signal)) {
        if (part.show) about = byId(part.show);
        if (part.text) {
          text += part.text;
          change({ text, state: "writing", prepared: false });
        }
      }
      if (!text.trim()) throw new Error("an empty answer");
      change({ text, show: about?.show, next: about?.next ?? UNKNOWN.next, state: "done", prepared: false });
    } catch {
      // no Worker, no budget left or no network: the prepared answers stand in (D56, D57)
      if (!stop.signal.aborted) await say(match(q) ?? UNKNOWN);
    }
  }, []);

  const clear = useCallback(() => {
    running.current?.abort();
    setLog([]);
  }, []);

  return { log, ai, ask, clear, busy: log.at(-1)?.state === "waiting" || log.at(-1)?.state === "writing" };
}
