import { describe, expect, it } from "vitest";
import { PROJECTS } from "../../src/content/projects";
import { docsOf } from "../../src/github/copy";
import { milestones, parse, sentence, withoutRename } from "../../src/github/parse";
import { mark, outline, read, recent, upTo } from "../../src/github/source";

const kde = PROJECTS.find((p) => p.repo === "asya-kde")!;
const connect = PROJECTS.find((p) => p.repo === "asya-connect")!;
const long = "word ".repeat(200);

describe("what a project's repository says", () => {
  it("fills every project's page from the copy kept here", () => {
    for (const p of PROJECTS) {
      const d = docsOf(p);
      if (p !== connect) expect(d.sections[0], p.repo).toMatchObject({ id: "overview", title: "Overview" });
      if (p.release) expect(d.sections.slice(-2).map((s) => s.id)).toEqual([expect.stringMatching(/^(install|packages)/), "whats-new"]);
      else expect(d.roadmap.length, p.repo).toBeGreaterThan(5);
      expect(new Set(d.sections.map((s) => s.id)).size).toBe(d.sections.length);
      expect(new Set(d.roadmap.map((m) => m.id)).size).toBe(d.roadmap.length);
    }
  });
  it("lets no markup, script or foreign address through", () => {
    const d = parse({ readme: `# X\n\n${long}<script>alert(1)</script> <b onclick="x">hi</b> [a](javascript:alert(1)) [b](data:text/html,x) [c](http://example.org) [d](docs/A.md) [e](https://example.org/) ![p](https://example.org/p.png)\n\n<iframe src="https://example.org"></iframe>` }, "asya-kde");
    const s = JSON.stringify(d);
    expect(s).not.toMatch(/<script|<b |iframe|javascript:|data:|http:\/\/|p\.png/);
    expect(s.match(/"to":"[^"]+"/g)).toEqual(['"to":"https://github.com/dogusp/asya-kde/blob/HEAD/docs/A.md"', '"to":"https://example.org/"']);
  });
  it("leaves out badges and empty tables, joins a short start with what follows, and leaves the rest of a README on GitHub", () => {
    const d = parse({ readme: "# X\n\n[![CI](https://a.b/c.svg)](https://a.b)\n\nShort.\n\n| Dark | Light |\n| --- | --- |\n| ![](a.png) | ![](b.png) |\n\n## Why\n\nBecause.\n\n## License\n\nGPL\n\n## Development\n\nBuild it.\n\n## What it does\n\n- one\n- two\n\n## Installing\n\nWords.\n\n```\n./x\n```\n\nMore." }, "x");
    expect(d.sections.map((s) => s.title)).toEqual(["Overview", "What it does", "Installing"]);
    expect(d.sections[2].blocks).toEqual([{ t: "code", v: "./x" }]);
    expect(d.sections[0].blocks).toEqual([{ t: "p", c: ["Short."] }, { t: "h", l: 3, c: ["Why"] }, { t: "p", c: ["Because."] }]);
  });
  it("tells the newest version, never what is not released", () => {
    const log = "# Changelog\n\n## [Unreleased]\n\n- secret\n\n" + [7, 6, 5, 4, 3, 2].map((n) => `## [${n}.0.0] - 2026-12-0${n}\n\n### Added\n\n- thing ${n}\n\n`).join("");
    expect(recent(log).match(/^## .*/gm)).toHaveLength(2);
    const [s] = parse({ changelog: recent(log) }, "x").sections;
    expect(s).toEqual({ id: "whats-new", title: "New in 7.0.0", blocks: [{ t: "h", l: 4, c: ["Added"] }, { t: "ul", i: [[{ t: "p", c: ["thing 7"] }]] }] });
    expect(JSON.stringify(s)).not.toContain("secret");
  });
  it("tells the version that can be downloaded, also when the changelog is ahead of it", () => {
    const s = { readme: "# X", changelog: "## [1.1.1] - 2027-01-01\n\n- Next.\n\n## [1.1.0] - 2027-01-01\n\n- Now.\n" };
    expect(parse(upTo(s, "v1.1.0"), "x").sections.at(-1)!.title).toBe("New in 1.1.0");
    for (const v of ["v1.1.1", "v1.1", "v2.0.0", undefined]) expect(upTo(s, v)).toBe(s);
    expect(mark(upTo(s, "v1.1.0"))).not.toBe(mark(s));
    for (const p of PROJECTS.filter((x) => x.release)) expect(docsOf(p).sections.at(-1)!.title).toBe(`New in ${p.release!.version.slice(1)}`);
  });
  it("leaves out the line that only leads to the download, which the page has a button for", () => {
    const d = parse({ readme: "# X\n\nIt is a program.\n\n**[Download it](https://github.com/dogusp/x/releases/latest)** for Linux.\n\nSee [the releases](https://github.com/dogusp/x/releases) for more.\n" }, "x");
    expect(JSON.stringify(d)).not.toContain("Download it");
    expect(JSON.stringify(d)).toContain("the releases");
  });
  it("follows an address kept at the foot of the text", () => {
    const d = parse({ readme: "# X\n\nSee [the guide][g].\n\n[g]: https://example.org/g", changelog: "## [1.0.0] - 2026-12-27\n\n- First.\n\n[1.0.0]: https://example.org/1" }, "x");
    expect(d.sections[0].blocks).toEqual([{ t: "p", c: ["See ", { t: "a", to: "https://example.org/g", c: ["the guide"] }, "."] }]);
    expect(d.sections[1].title).toBe("New in 1.0.0");
    for (const p of PROJECTS.filter((x) => x.release)) expect(docsOf(p).sections.at(-1)!.title, p.repo).toMatch(/^New in \d+\.\d+\.\d+$/);
  });
  it("sets the first sentence apart, and tells a long paragraph by its first sentence", () => {
    expect(sentence(["A ", { t: "b", c: ["fast"] }, " thing. More", { t: "code", v: "x" }])).toEqual([["A ", { t: "b", c: ["fast"] }, " thing."], ["More", { t: "code", v: "x" }]]);
    expect(sentence(["Only Plasma 6.8 here."])).toBeNull();
    const d = parse({ readme: `# X\n\nOne. Two. Three.\n\nThe start. A ${long}\n\nShort. Kept.\n\n- a\n` }, "x");
    expect(d.sections[0].blocks.slice(0, 4)).toEqual(["One.", "Two. Three.", "The start.", "Short. Kept."].map((s) => ({ t: "p", c: [s] })));
  });
  it("says nothing about a change of name, and keeps the rest", () => {
    for (const p of PROJECTS) {
      const s = JSON.stringify(docsOf(p));
      expect(s, p.repo).not.toMatch(/new name|(was|now|still) called (?!off)|address is now/i);
      if (!p.was) continue;
      expect(s, p.repo).not.toMatch(new RegExp(`${p.was}(?![\\w-])`));
      expect(JSON.stringify(p.release?.news ?? []) + p.text).not.toContain(p.was);
    }
    // words that only look like it
    const kept = "- A key that changes is pointed out, and my-mail asks before it takes a new one in place of one you had.\n- A version that is three months old says so; my-mail installs nothing.";
    expect(withoutRename(kept, "my-mail", "Asya Mail")).toBe(kept);
    expect(withoutRename("**Remove the old version.** Up to 1.2.2 Asya Mail was still called `my-mail` inside. It is free.", "my-mail", "Asya Mail")).toBe("**Remove the old version.** It is free.");
    expect(withoutRename("It starts.\n\n- The name `my-mail` is gone everywhere.\n- It is free.", "my-mail", "Asya Mail")).not.toContain("my-mail");
    const text = "It is a theme. Until 3.0.0 it was called my-kde: all moves. It is free.\n\n- The theme is called **Asya KDE** (it was my-kde).\n- my-kde follows the accent.\n\n```\nmv old my-kde\n```";
    expect(withoutRename(text, "my-kde", "Asya KDE")).toBe("It is a theme. It is free.\n\n- my-kde follows the accent.\n\n```\nmv old my-kde\n```".replace("\n\n- my", "\n\n\n- my"));
    expect(parse({ changelog: "## [2.0.0] - 2026-12-02\n\n### Changed\n\n- It has a new name.\n\n### Fixed\n\n- my-kde starts." }, "asya-kde").sections[0].blocks).toEqual([
      { t: "h", l: 4, c: ["Fixed"] },
      { t: "ul", i: [[{ t: "p", c: ["Asya KDE starts."] }]] },
    ]);
  });
  it("says how far a milestone is only where the roadmap does", () => {
    const md = "| | Part | Done when |\n| --- | --- | --- |\n| P0 | **Settle** every point | it is a decision |\n| P1 | **Operations.** Plan, undo | |\n| B | **Build** | green |\n| M3 | SSH terminal: keys, agent |\n| P2 | VNC: the window |\n| M6 | VNC |\n";
    expect(milestones(outline(md))).toEqual([
      { id: "P0", title: "Settle", text: "It is a decision" },
      { id: "P1", title: "Operations", text: "" },
      { id: "M3", title: "SSH terminal", text: "" },
      { id: "P2", title: "VNC", text: "" },
    ]);
  });
  it("reads a roadmap's milestones in each form, without the notes between them", () => {
    const table = "| M0 | **Skeleton** (done 2026-12-15) | it builds; and more |\n| M1 | **Tree** (built, waiting) | the tree. More |\n| M2 | **Sign-in** | sign in |\n| R1 | **Release** | packages |\n\n**M2, in progress; waiting.** private note\n\n| M0 | again | x |";
    expect(milestones(outline(table))).toEqual([
      { id: "M0", title: "Skeleton", text: "It builds", state: "done" },
      { id: "M1", title: "Tree", text: "The tree", state: "doing" },
      { id: "M2", title: "Sign-in", text: "Sign in", state: "doing" },
      { id: "R1", title: "Release", text: "Packages", state: "planned" },
    ]);
    expect(outline(table)).not.toContain("private");
    expect(milestones("## M0: decisions (done 2026-12-22)\n## M1: skeleton (in progress)\n## M2: rest")).toEqual([
      { id: "M0", title: "Decisions", text: "", state: "done" },
      { id: "M1", title: "Skeleton", text: "", state: "doing" },
      { id: "M2", title: "Rest", text: "", state: "planned" },
    ]);
    const list = "- [ ] M0 (started 2026-12-24)\n- [ ] M1, when the owner says\n\nnote\n\n- **M0 Measure.** Every\n  thing. *Done when* x\n- **M1 Next.** Then";
    expect(outline(list)).not.toContain("note");
    expect(milestones(outline(list))).toEqual([
      { id: "M0", title: "Measure", text: "Every thing", state: "doing" },
      { id: "M1", title: "Next", text: "Then", state: "planned" },
    ]);
  });
});

describe("reading GitHub", () => {
  const site = (files: Record<string, [number, string]>) =>
    (async (url: string) => {
      const [status, text] = files[url.replace("https://raw.githubusercontent.com/dogusp/", "")] ?? [404, ""];
      return new Response(text, { status });
    }) as unknown as typeof fetch;
  it("takes what is there, and never a half answer for a whole one", async () => {
    expect(await read(connect, site({ "asya-connect/HEAD/docs/ROADMAP.md": [200, "## M0: a\r\nnote\r\n"] }))).toEqual({ roadmap: "## M0: a" });
    await expect(read(kde, site({ "asya-kde/HEAD/README.md": [200, "hi"], "asya-kde/HEAD/CHANGELOG.md": [503, ""] }))).rejects.toThrow("503");
  });
  it("knows a changed text from the same one", () => {
    expect(mark({ readme: "a" })).toBe(mark({ readme: "a" }));
    expect(mark({ readme: "a" })).not.toBe(mark({ readme: "b" }));
    expect(mark({ readme: "a" })).not.toBe(mark({ changelog: "a" }));
  });
});
