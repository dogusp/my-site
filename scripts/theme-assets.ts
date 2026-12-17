/**
 * Takes what the site shows from my-kde's own build (vendor/my-kde/build, made by its tools/build.py)
 * and puts it where the site serves it (D9, D18, D25):
 *
 *   public/mykde/icons/{dark,light}/<name>.svg   Ion's full-colour icons, one file per variant
 *   public/mykde/fonts/*                          Ubuntu Sans and Ubuntu Sans Mono, with their licence
 *   public/mykde/wallpaper.jpg                    the wallpaper
 *   src/generated/glyphs.ts                       Ion's symbolic icons and the window buttons' glyphs,
 *                                                 as paths drawn in the text colour (currentColor)
 *   src/generated/themes.json                     every theme my-kde builds (10 accents, dark and light),
 *                                                 resolved by my-kde's own load_palette in tools/build.py
 *
 * Both outputs are generated, never edited, and stay out of git.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mykde = join(root, "vendor", "my-kde");
const build = join(mykde, "build");
const out = join(root, "public", "mykde");

/** Full-colour icons the site shows, by their name in the icon theme and their folder in Ion. */
export const ICONS: Record<string, string> = {
  "org.mykde.launcher": "apps",
  "org.kde.dolphin": "apps",
  "org.kde.konsole": "apps",
  "org.kde.kate": "apps",
  systemsettings: "apps",
  "folder-download-stack": "apps",
  "user-trash": "apps",
  "user-trash-full": "apps",
  folder: "places",
  "folder-documents": "places",
  "text-plain": "mimetypes",
  "text-markdown": "mimetypes",
  "text-x-python": "mimetypes",
  "application-json": "mimetypes",
  "application-x-shellscript": "mimetypes",
};

/** Symbolic icons, drawn in the text colour. */
export const SYMBOLIC = [
  "notification-inactive",
  "brightness-high",
  "view-pin",
  "system-lock-screen",
  "system-suspend",
  "system-shutdown",
  "go-previous",
  "go-next",
  "go-up",
  "go-down",
  "edit-find",
  "edit-clear",
];

/** The window buttons, from the decoration (Aurorae): the glyph of each button's active state. */
const DECORATION = ["minimize", "maximize", "restore", "close"];

function fail(message: string): never {
  console.error("theme-assets: " + message);
  process.exit(1);
}

if (!existsSync(join(build, "icons"))) fail("vendor/my-kde/build is missing: run my-kde's tools/build.py first");

rmSync(out, { recursive: true, force: true });

// ---------------------------------------------------------------- icons
for (const [variant, set] of [["dark", "my-kde-ion"], ["light", "my-kde-ion-light"]] as const) {
  const dir = join(out, "icons", variant);
  mkdirSync(dir, { recursive: true });
  for (const [name, folder] of Object.entries(ICONS)) {
    const src = join(build, "icons", set, folder, "scalable", name + ".svg");
    if (!existsSync(src)) fail("no icon " + name + " in " + set + "/" + folder);
    copyFileSync(src, join(dir, name + ".svg"));
  }
}

// ---------------------------------------------------------------- fonts and wallpaper
mkdirSync(join(out, "fonts"), { recursive: true });
const fonts = join(mykde, "src", "fonts");
const FONTS: Record<string, string> = {
  "UbuntuSans[wdth,wght].ttf": "ubuntu-sans.ttf",
  "UbuntuSans-Italic[wdth,wght].ttf": "ubuntu-sans-italic.ttf",
  "UbuntuSansMono[wght].ttf": "ubuntu-sans-mono.ttf",
  "UbuntuSansMono-Italic[wght].ttf": "ubuntu-sans-mono-italic.ttf",
  "UbuntuFont-LICENCE.txt": "UbuntuFont-LICENCE.txt",
};
for (const [from, to] of Object.entries(FONTS)) copyFileSync(join(fonts, from), join(out, "fonts", to));

// my-kde's own screenshots, as its README shows them
mkdirSync(join(out, "screenshots"), { recursive: true });
for (const f of ["dark.jpg", "light.jpg", "dark-dock.jpg", "light-dock.jpg"])
  copyFileSync(join(mykde, "docs", "screenshots", f), join(out, "screenshots", f));

const images = join(build, "wallpaper", "my-kde", "contents", "images");
const wallpaper = readdirSync(images).find((f) => f.endsWith(".jpg"));
if (!wallpaper) fail("no wallpaper image in " + images);
copyFileSync(join(images, wallpaper), join(out, "wallpaper.jpg"));

// ---------------------------------------------------------------- glyphs
type Glyph = { viewBox: string; body: string };

// Yaru's symbolic layer (my-kde-symbolic), which a real session finds after Ion: made by my-kde's own
// src/yaru/yaru.py from the Ubuntu package my-kde keeps (and checks against its sha256).
const yaruCache = join(root, "node_modules", ".cache", "my-kde-yaru");
const yaru = join(mykde, "src", "yaru");
const deb = readdirSync(yaru).find((f) => f.endsWith(".deb"));
if (!deb) fail("no Yaru package in vendor/my-kde/src/yaru");
const yaruIcons = execFileSync("python3", ["-I", join(yaru, "yaru.py"), "unpack", join(yaru, deb), yaruCache], {
  encoding: "utf8",
})
  .trim()
  .split("\n")
  .at(-1)!;
const layer = join(yaruCache, "layer");
rmSync(layer, { recursive: true, force: true });
execFileSync("python3", ["-I", join(yaru, "yaru.py"), "layer", yaruIcons, layer], { stdio: "ignore" });

/** Where a symbolic icon is found, in a real session's order: Ion, then the Yaru layer. */
function findSymbolic(name: string): string | undefined {
  const ion = join(build, "icons", "my-kde-ion", "symbolic", name + "-symbolic.svg");
  if (existsSync(ion)) return ion;
  for (const context of readdirSync(join(layer, "scalable"))) {
    const file = join(layer, "scalable", context, name + "-symbolic.svg");
    if (existsSync(file)) return file;
  }
  return undefined;
}

/** A symbolic icon as markup in currentColor: drops its style sheet, Ion's glass gradient and the
 *  two invisible marks that hold its size. */
function symbolic(name: string): Glyph {
  const file = findSymbolic(name);
  if (!file) fail("no symbolic icon " + name);
  let svg = readFileSync(file, "utf8");
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 16 16";
  svg = svg.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<defs>[\s\S]*?<\/defs>/g, "");
  let body = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  body = body
    .replace(/<rect [^>]*width="\.1"[^>]*\/>/g, "")
    .replace(/<path [^>]*fill="url\(#[^)]*\)"[^>]*\/>/g, "")
    .replace(/\s*class="[^"]*"/g, "")
    .replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"')
    .replace(/\s+/g, " ")
    .trim();
  return { viewBox, body };
}

/** A decoration button's glyph: the path of its active state, which Aurorae draws 10, 5 into a 36 x 26 button. */
function decoration(name: string): Glyph {
  const file = join(build, "aurorae", "my-kde", name + ".svg");
  if (!existsSync(file)) fail("no decoration button " + name);
  const svg = readFileSync(file, "utf8");
  const active = /<g id="active-center"[\s\S]*?<g transform="translate\(10 5\)">([\s\S]*?)<\/g><\/g>/.exec(svg);
  if (!active) fail("no active state in " + name + ".svg");
  const body = active[1].replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="currentColor"').replace(/\s+/g, " ").trim();
  return { viewBox: "0 0 16 16", body };
}

const glyphs: Record<string, Glyph> = {};
for (const name of SYMBOLIC) glyphs[name] = symbolic(name);
for (const name of DECORATION) glyphs["window-" + name] = decoration(name);

const generated = join(root, "src", "generated");
mkdirSync(generated, { recursive: true });
writeFileSync(
  join(generated, "glyphs.ts"),
  "// Generated by scripts/theme-assets.ts from my-kde's build. Do not edit.\n" +
    "export const glyphs = " + JSON.stringify(glyphs, null, 2) + " as const;\n" +
    "export type GlyphName = keyof typeof glyphs;\n",
);

// ---------------------------------------------------------------- themes
// my-kde's own code works out each theme's colours (the accent tokens are derived, not stored), so the
// site asks it rather than repeating the maths.
const dump = `
import json, sys
sys.path.insert(0, sys.argv[1])
import build
themes = {}
for key in build.VARIANTS:
    p = build.load_palette(key)
    themes[p["variant"] + "-" + p["accent_name"]] = {
        "name": p["display_name"], "variant": p["variant"], "accent": p["accent_name"],
        "accentLabel": p["accent_label"], "colors": p["colors"], "ansi": p["ansi"], "opacity": p["opacity"],
    }
p = build.load_palette("dark")
json.dump({"version": p["version"], "default": p["accents"]["default"], "accents": list(p["accents"]["colors"]),
           "state": {k: v for k, v in p["state"].items() if not k.endswith("comment")},
           "radius": {k: v for k, v in p["radius"].items() if k != "comment"},
           "panel": p["panel"], "themes": themes}, sys.stdout, indent=1)
`;
writeFileSync(
  join(generated, "themes.json"),
  execFileSync("python3", ["-I", "-c", dump, join(mykde, "tools")], { encoding: "utf8" }),
);

// the release the site shows: its version, date and licence, from my-kde's CHANGELOG and palette
const changelog = readFileSync(join(mykde, "CHANGELOG.md"), "utf8");
const release = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})/m.exec(changelog);
if (!release) fail("no release in my-kde's CHANGELOG.md");
const palette = JSON.parse(readFileSync(join(mykde, "palette", "my-kde.json"), "utf8"));
if (palette.version !== release[1]) fail(`palette ${palette.version} and CHANGELOG ${release[1]} disagree`);
writeFileSync(
  join(generated, "release.json"),
  JSON.stringify({ version: release[1], date: release[2], license: palette.license }, null, 2) + "\n",
);

console.log(
  "theme-assets: %d icons x 2 variants, %d glyphs, 20 themes, fonts, wallpaper",
  Object.keys(ICONS).length,
  Object.keys(glyphs).length,
);
