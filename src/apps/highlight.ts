/**
 * Kate's syntax colours (B5). Kate highlights with KSyntaxHighlighting, which has no browser build, so
 * Shiki's TextMate grammars find the tokens and each scope is mapped to the Kate text style that
 * KSyntaxHighlighting gives the same token (checked against `ksyntaxhighlighter6` on my-kde's own
 * files: python, markdown, json, bash). The colours are then my-kde's Kate theme for the active
 * theme, so switching themes recolours without tokenizing again.
 */
import { createHighlighterCore, type HighlighterCore, type ThemeRegistrationRaw } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

/** Kate's text styles, plus the colour Kate's Markdown definition gives inline code itself. */
export const STYLES = [
  "Normal",
  "Keyword",
  "Function",
  "Variable",
  "ControlFlow",
  "Operator",
  "BuiltIn",
  "Extension",
  "Preprocessor",
  "Attribute",
  "Char",
  "SpecialChar",
  "String",
  "VerbatimString",
  "SpecialString",
  "Import",
  "DataType",
  "DecVal",
  "BaseN",
  "Float",
  "Constant",
  "Comment",
  "Documentation",
  "Annotation",
  "CommentVar",
  "RegionMarker",
  "Information",
  "Warning",
  "Alert",
  "Others",
  "Error",
  // Markdown, as Kate draws it: headings bold, links underlined, code in its own blue
  "Heading",
  "Link",
  "LinkPunctuation",
  "Image",
  "Code",
  "Table",
  "Bold",
  "Italic",
  // JSON: Kate's structure marks are bold
  "JsonObject",
  "JsonArray",
] as const;
export type Style = (typeof STYLES)[number];

/** Scope selectors per style; the most specific selector wins, as in any TextMate theme. */
const SCOPES: Partial<Record<Style, string[]>> = {
  Comment: [
    "comment",
    "punctuation.definition.comment",
    "string.quoted.docstring",
    "string.quoted.docstring punctuation.definition.string",
    "comment.line.shebang",
  ],
  Keyword: [
    "keyword",
    "storage.type",
    "storage.modifier",
    "keyword.control.import",
    "keyword.operator.logical",
    "keyword.operator.word",
    "keyword.operator.in",
    "keyword.operator.logical.python",
    "keyword.operator.list.shell",
    "keyword.operator.pipe.shell",
    "keyword.operator.logical.shell",
    "punctuation.definition.logical-expression.shell",
    "punctuation.definition.group.shell",
    "punctuation.terminator.statement.semicolon.shell",
  ],
  ControlFlow: [
    "keyword.control",
    "keyword.control.flow",
    "keyword.control.conditional",
    "keyword.control.repeat",
    "keyword.control.return",
    "keyword.control.exception",
    "keyword.control.shell",
  ],
  Operator: ["keyword.operator", "keyword.operator.assignment", "keyword.operator.arithmetic", "keyword.operator.comparison", "keyword.operator.redirect.shell"],
  String: ["string", "punctuation.definition.string", "constant.character.escape.python"],
  SpecialChar: ["constant.other.placeholder", "constant.character.format.placeholder", "constant.character.escape"],
  BuiltIn: [
    "support.function.builtin",
    "support.type",
    "support.function.builtin.shell",
    "entity.name.function.call.builtin",
    "entity.name.command.shell",
    "support.function.external.shell",
    "entity.name.function.call.shell",
    "storage.modifier.shell",
    "storage.type.shell",
  ],
  Function: ["entity.name.function.shell"],
  Normal: ["string.unquoted.argument.shell", "string.unquoted.shell", "meta.argument.shell"],
  DecVal: ["constant.numeric", "constant.other.option"],
  Constant: ["constant.language.json"],
  Variable: ["variable.other.normal.shell", "variable.parameter"],
  Attribute: ["entity.name.function.decorator", "meta.function.decorator"],
  Heading: ["markup.heading", "entity.name.section", "punctuation.definition.heading"],
  Link: ["string.other.link.title", "string.other.link.description"],
  LinkPunctuation: ["punctuation.definition.link", "markup.underline.link", "punctuation.definition.metadata"],
  Image: [
    "meta.image.inline",
    "meta.image.inline punctuation",
    "meta.image.inline punctuation.definition.link",
    "meta.image.inline punctuation.definition.metadata",
    "meta.image.inline punctuation.definition.string",
    "meta.image.inline markup.underline.link",
    "meta.image.inline string.other.link.description",
  ],
  Code: ["markup.inline.raw", "markup.inline.raw punctuation.definition.raw"],
  Table: ["punctuation.definition.table", "punctuation.separator.table"],
  Bold: ["markup.bold"],
  Italic: ["markup.italic"],
  JsonObject: ["punctuation.definition.dictionary", "punctuation.separator.dictionary", "punctuation.separator.dictionary.key-value"],
  JsonArray: ["punctuation.definition.array", "punctuation.separator.array"],
};
// JSON keys are cyan in Kate (its DataType)
SCOPES.DataType = ["support.type.property-name.json", "support.type.property-name"];

/** A colour per style, so a token's colour tells which style it took. */
const code = (i: number) => "#0000" + (i + 1).toString(16).padStart(2, "0");
const byCode = new Map(STYLES.map((s, i) => [code(i), s]));

const probe: ThemeRegistrationRaw = {
  name: "kate-styles",
  type: "dark",
  settings: [
    { settings: { foreground: code(0), background: "#000000" } },
    ...Object.entries(SCOPES).map(([style, scope]) => ({
      scope,
      settings: { foreground: code(STYLES.indexOf(style as Style)) },
    })),
  ],
};

/** The language each of my-kde's file types is read as. */
const LANGS: Record<string, () => Promise<unknown>> = {
  python: () => import("shiki/langs/python.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  shellscript: () => import("shiki/langs/shellscript.mjs"),
  qml: () => import("shiki/langs/qml.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  xml: () => import("shiki/langs/xml.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  ini: () => import("shiki/langs/ini.mjs"),
};

/** Kate's name for the mode, as its status bar shows it, and the grammar it maps to. */
export function mode(name: string): { label: string; lang: string | null } {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  if (name === ".editorconfig") return { label: "INI Files", lang: "ini" };
  switch (ext) {
    case "py":
      return { label: "Python", lang: "python" };
    case "md":
      return { label: "Markdown", lang: "markdown" };
    case "json":
      return { label: "JSON", lang: "json" };
    case "sh":
      return { label: "Bash", lang: "shellscript" };
    case "qml":
      return { label: "QML", lang: "qml" };
    case "js":
      return { label: "JavaScript", lang: "javascript" };
    case "css":
      return { label: "CSS", lang: "css" };
    case "xml":
    case "svg":
      return { label: "XML", lang: "xml" };
    case "yml":
    case "yaml":
      return { label: "YAML", lang: "yaml" };
    case "service":
    case "path":
      return { label: "INI Files", lang: "ini" };
    default:
      return { label: "Normal", lang: null };
  }
}

let core: Promise<HighlighterCore> | null = null;
const loaded = new Set<string>();

async function highlighter(lang: string): Promise<HighlighterCore> {
  core ??= createHighlighterCore({ themes: [probe], langs: [], engine: createJavaScriptRegexEngine({ forgiving: true }) });
  const h = await core;
  if (!loaded.has(lang)) {
    const mod = (await LANGS[lang]()) as { default: Parameters<HighlighterCore["loadLanguage"]>[0] };
    await h.loadLanguage(mod.default);
    loaded.add(lang);
  }
  return h;
}

/**
 * The commands Kate's Bash definition names as Unix commands (blue); a command it does not know, the
 * script's own functions among them, is a builtin's cyan. Listed from `ksyntaxhighlighter6` on
 * my-kde's own scripts.
 */
const UNIX = new Set(
  "awk basename bash cat chmod chown cp cut date diff dirname find git grep head hostname id install ls mkdir mktemp mv rm rmdir sed seq sha256sum sleep sort sudo tail touch tr true w wc".split(
    " ",
  ),
);
const SH_BUILTINS = new Set(["local", "declare", "export", "readonly", "typeset"]);
/** Python words Kate draws as plain keywords where the grammar sees flow control. */
const PY_KEYWORDS = new Set(["in", "as", "or", "and", "not", "is"]);

function fix(lang: string, line: Token[]): Token[] {
  if (lang === "python") return line.map((t) => (t.s === "ControlFlow" && PY_KEYWORDS.has(t.t.trim()) ? { ...t, s: "Keyword" } : t));
  if (lang === "shellscript")
    return line.map((t) => {
      const w = t.t.trim();
      if (t.s === "BuiltIn" && UNIX.has(w)) return { ...t, s: "Function" };
      if (t.s === "Keyword" && SH_BUILTINS.has(w)) return { ...t, s: "BuiltIn" };
      if (t.s === "ControlFlow" && w === "in") return { ...t, s: "Keyword" };
      return t;
    });
  return line;
}

export interface Token {
  t: string;
  s: Style;
}

/** Each line's tokens, with the Kate style each one takes. */
export async function tokenize(text: string, lang: string | null): Promise<Token[][]> {
  const lines = text.split("\n");
  if (!lang) return lines.map((t) => [{ t, s: "Normal" }]);
  const h = await highlighter(lang);
  return h
    .codeToTokensBase(text, { lang, theme: "kate-styles" })
    .map((line) => fix(lang, line.map((tok) => ({ t: tok.content, s: byCode.get((tok.color ?? "").toLowerCase()) ?? "Normal" }))));
}

export interface KateTheme {
  styles: Record<string, { "text-color"?: string; bold?: boolean; italic?: boolean; underline?: boolean }>;
  editor: Record<string, string>;
}

/** The CSS a style takes in a theme. */
export function styleOf(theme: KateTheme, s: Style, dark: boolean): { color?: string; fontWeight?: number; fontStyle?: string; textDecoration?: string } {
  const k = theme.styles;
  const from = (name: string, extra: object = {}) => {
    const st = k[name] ?? {};
    return {
      color: st["text-color"],
      fontWeight: st.bold ? 700 : undefined,
      fontStyle: st.italic ? "italic" : undefined,
      textDecoration: st.underline ? "underline" : undefined,
      ...extra,
    };
  };
  switch (s) {
    case "Heading":
      return from("Function", { fontWeight: 700 });
    case "Link":
      return from("Others", { textDecoration: "underline" });
    case "LinkPunctuation":
      return from("Comment", { fontStyle: undefined });
    case "Image":
      return from("Alert", { fontWeight: undefined });
    case "Code":
      // Kate's Markdown definition sets this colour itself, one for dark themes and one for light
      return { color: dark ? "#62a9ef" : "#0054a7" };
    case "Table":
      return from("Preprocessor");
    case "Bold":
      return from("Normal", { fontWeight: 700 });
    case "Italic":
      return from("Normal", { fontStyle: "italic" });
    case "JsonObject":
      return from("Function", { fontWeight: 700 });
    case "JsonArray":
      return from("BuiltIn", { fontWeight: 700 });
    default:
      return from(s);
  }
}
