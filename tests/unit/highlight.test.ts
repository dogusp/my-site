import { describe, expect, it } from "vitest";
import { tokenize } from "../../src/apps/highlight";

const styles = (lines: { t: string; s: string }[][]) =>
  Object.fromEntries(lines.flat().filter((t) => t.t.trim()).map((t) => [t.t.trim(), t.s]));

describe("Kate's styles", () => {
  it("colours Python as KSyntaxHighlighting does", async () => {
    const s = styles(await tokenize('import os\nfor x in range(3):\n    return "a%s" % 2  # note', "python"));
    expect(s).toMatchObject({ import: "Keyword", for: "ControlFlow", in: "Keyword", range: "BuiltIn", return: "ControlFlow", "%s": "SpecialChar", "2": "DecVal", "# note": "Comment" });
  });
  it("tells Unix commands from the script's own in Bash", async () => {
    const s = styles(await tokenize("local a=1\ngrep x f\nsetcfg y\nif true; then echo; fi", "shellscript"));
    expect(s).toMatchObject({ local: "BuiltIn", grep: "Function", setcfg: "BuiltIn", if: "ControlFlow" });
  });
  it("leaves a file with no mode plain", async () => {
    expect(await tokenize("GNU GENERAL PUBLIC LICENSE", null)).toEqual([[{ t: "GNU GENERAL PUBLIC LICENSE", s: "Normal" }]]);
  });
});
