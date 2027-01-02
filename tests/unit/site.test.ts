import { describe, expect, it } from "vitest";
import { ANSWERS, byId, CARDS, match, UNKNOWN, wantsCv } from "../../src/content/answers";
import { drafts, duration, STEPS } from "../../src/content/cv";
import { PROJECTS } from "../../src/content/projects";
import { hops } from "../../src/site/motion";
import { merge } from "../../src/site/useReleases";
import { pathOf, placeAt, titleOf } from "../../src/site/views";

describe("the CV's steps", () => {
  it("climb from the first job to today", () => {
    expect(STEPS.map((s) => s.from.slice(-4))).toEqual(["2009", "2014", "2020", "2021", "2021", "2025", "2025"]);
    expect(STEPS.at(-1)).toMatchObject({ company: "EasyContact AI", to: null, place: "Tallinn, Estonia, remote" });
    expect(STEPS[0].company).toBe("Novatek");
  });
  it("count the time in a job with both months, as LinkedIn does", () => {
    const now = new Date(2026, 11, 28);
    expect(duration("Feb 2025", "Oct 2025", now)).toBe("9 mos");
    expect(duration("Dec 2021", "Feb 2025", now)).toBe("3 yrs 3 mos");
    expect(duration("Nov 2025", null, now)).toBe("1 yr 2 mos");
    expect(duration("Jan 2020", "Dec 2020", now)).toBe("1 yr");
  });
  it("name every draft that is left, so that none goes live", () => {
    expect(drafts()).toHaveLength(STEPS.filter((s) => s.detail?.draft).length);
    for (const s of STEPS) expect(s.detail?.did.length, s.title).toBeGreaterThan(0);
  });
});

describe("the prepared answers", () => {
  it("find their own question, and lead only to questions that exist", () => {
    for (const a of ANSWERS) {
      expect(match(a.q)?.id).toBe(a.id);
      for (const id of a.next) expect(byId(id), id).toBeDefined();
      for (const app of a.show?.apps ?? []) expect(PROJECTS.some((p) => p.repo === app)).toBe(true);
      for (const job of a.show?.jobs ?? []) expect(STEPS.some((s) => s.company === job), job).toBe(true);
    }
    for (const id of [...UNKNOWN.next, ...CARDS.map((c) => c.id)]) expect(byId(id)).toBeDefined();
  });
  it("answer about every job from Climb", () => {
    for (const s of STEPS) expect(match(`What did you do at ${s.company}?`)?.show?.jobs).toContain(s.company);
  });
  it("know every project by its new name and its old one", () => {
    for (const p of PROJECTS) for (const name of [p.name, ...(p.was ? [p.was] : [])]) expect(match(`tell me about ${name}`)?.show?.apps, name).toContain(p.repo);
    expect(match("what is Asya?")?.id).toBe("all");
  });
  it("tell the work with AI from the company that has it in its name", () => {
    for (const q of ["have you worked with AI?", "do you know Langflow?", "which LLM do you use?"]) expect(match(q)?.id, q).toBe("ai");
    expect(match("what is EasyContact AI?")?.id).toBe("easy");
    for (const q of ["Who are you?", "I need an email"]) expect(match(q)?.id, q).not.toBe("ai");
  });
  it("know a wish for the CV from a word that only looks like it", () => {
    for (const q of ["show me your CV", "cv", "your résumé please", "CV'ni göster", "Resume?"]) expect(wantsCv(q), q).toBe(true);
    for (const q of ["cvs pharmacy", "do you resumes", "What is Asya KDE?"]) expect(wantsCv(q), q).toBe(false);
  });
});

describe("the pages", () => {
  it("answer at their address, with or without the last slash", () => {
    expect(["/", "/cv", "/cv/", "/projects", "/nowhere"].map((p) => placeAt(p).view)).toEqual(["ask", "climb", "climb", "build", "ask"]);
    for (const p of PROJECTS) {
      const place = placeAt(`/projects/${p.repo}/`);
      expect(place).toEqual({ view: "build", project: p });
      expect(pathOf(place)).toBe(`/projects/${p.repo}`);
      expect(titleOf(place)).toBe(`${p.name} — Dogus Peynirci`);
    }
  });
  it("take a release only from a known project and only when it is one", () => {
    const base = { "asya-kde": { version: "v2.9.0", date: "2026-12-23", news: ["x"] } };
    expect(merge(base, { "asya-kde": { version: "v2.9.0", date: "2026-12-23" } })["asya-kde"].news).toEqual(["x"]);
    expect(merge(base, { "asya-kde": { version: "v3.0.0", date: "2027-01-01" } })["asya-kde"]).toEqual({ version: "v3.0.0", date: "2027-01-01", news: [] });
    expect(merge(base, { other: { version: "v1", date: "2027-01-01" }, "my-cm": { version: "javascript:x", date: "2027-01-01" } })).toEqual(base);
  });
  it("send the ball over every step between, down to its rest", () => {
    const spots = [0, 1, 2, 3].map((i) => ({ x: i * 100, y: 90 - i * 30 }));
    const f = hops(spots, 0, 3, false);
    expect(f).toHaveLength(8);
    expect(f[0].transform).toContain("translate(-300px,90px)");
    expect(f.at(-1)!.transform).toBe("translate(0px,0px) scale(1,1)");
  });
});
