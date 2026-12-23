/**
 * Takes what the site shows from my-kde's own build (vendor/my-kde/build, made by its tools/build.py)
 * and puts it where the site serves it (D9, D18, D25):
 *
 *   public/mykde/icons/{dark,light}/<name>.svg   Ion's full-colour icons, one file per variant
 *   public/mykde/icons/{dark,light}/<accent>/     the folders, which follow the accent
 *   public/mykde/fonts/*                          Ubuntu Sans and Ubuntu Sans Mono, with their licence
 *   public/mykde/wallpaper.jpg                    the wallpaper
 *   src/generated/glyphs.ts                       Ion's symbolic icons and the window buttons' glyphs,
 *                                                 as paths drawn in the text colour (currentColor)
 *   src/generated/themes.json                     every theme my-kde builds (8 accents, dark and light),
 *                                                 resolved by my-kde's own load_palette in tools/build.py
 *
 * Both outputs are generated, never edited, and stay out of git.
 */
import { execFileSync } from "node:child_process";
import { prune } from "./prune.ts";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const mykde = join(root, "vendor", "my-kde");
const build = join(mykde, "build");
const out = join(root, "public", "mykde");

/** Full-colour icons the site shows, by their name in the icon theme and their folder in Ion. */
export const ICONS: Record<string, string> = {
  "org.kde.dolphin": "apps",
  "org.kde.konsole": "apps",
  "org.kde.kate": "apps",
  systemsettings: "apps",
  "start-here-kde-plasma": "apps",
  okular: "apps",
  firefox: "apps",
  "application-pdf": "mimetypes",
  "text-plain": "mimetypes",
  "text-markdown": "mimetypes",
  "text-x-python": "mimetypes",
  "application-json": "mimetypes",
  "application-x-shellscript": "mimetypes",
  "text-x-qml": "mimetypes",
  "image-png": "mimetypes",
  "image-jpeg": "mimetypes",
  "image-svg+xml": "mimetypes",
  "font-ttf": "mimetypes",
  "application-javascript": "mimetypes",
  "text-css": "mimetypes",
  "application-xml": "mimetypes",
  "application-x-yaml": "mimetypes",
  "application-vnd.debian.binary-package": "mimetypes",
  "text-x-copying": "mimetypes",
  "drive-harddisk": "devices",
};

/** Folders follow the accent (my-kde 2.9.0): one file per variant and accent. */
const FOLDERS = ["folder", "folder-documents", "folder-download"];

/** Symbolic icons, drawn in the text colour; the app menus' own (src/apps/menus.json) are added to them. */
export const SYMBOLIC = [
  // the bar, the system menu and the Control Center
  "my-kde-mark",
  "my-kde-control-center",
  "my-kde-appearance",
  "night-light",
  "notifications-disabled",
  // Dolphin's places
  "user-home",
  "user-desktop",
  "folder-documents",
  "folder-download",
  "folder-music",
  "folder-pictures",
  "folder-videos",
  "folder-network",
  "document-open-recent",
  "external-link",
  "zoom-in",
  "zoom-out",
  "sidebar-show",
  "view-pages-single",
  "transform-move",
  "edit-select-text",
  "draw-highlight",
  "draw-freehand",
  "bookmarks",
  "filter",
  "view-refresh",
  "security-high",
  "non-starred",
  "user-identity",
  "application-x-addon",
  "dialog-warning",
  "dialog-ok-apply",
  "list-add",
  // the above: Welcome Center, Okular and Firefox (D39 to D42)
  "notification-inactive",
  "brightness-high",
  "system-suspend",
  "go-previous",
  "go-next",
  "go-up",
  "go-down",
  "edit-find",
  "edit-clear",
  "pan-end",
  "pan-down",
  "pan-up",
  "arrow-down",
  "arrow-up",
  "window-close",
  "object-select",
  "tab-new",
  "folder-new",
  "edit-copy",
  "edit-move",
  "edit-rename",
  "user-trash",
  "edit-cut",
  "edit-paste",
  "visibility",
  "view-preview",
  "view-filter",
  "utilities-terminal",
  "view-split-left-right",
  "application-menu",
  "drive-harddisk",
  "edit-clear-locationbar-rtl",
  "document-new",
  "document-open",
  "document-save",
  "document-save-as",
  "edit-undo",
  "edit-redo",
  "view-list-details",
  "vcs-branch",
  "code-context",
  "view-list-text",
  "view-grid",
];

/** The window buttons, from the decoration (Aurorae): the glyph of each button's active state. */
const DECORATION = ["minimize", "maximize", "restore", "close"];

function fail(message: string): never {
  console.error("theme-assets: " + message);
  process.exit(1);
}

if (!existsSync(join(build, "icons"))) fail("vendor/my-kde/build is missing: run my-kde's tools/build.py first");

const started = Date.now() - 1;

/**
 * Copies a file and marks it as written now. On btrfs a copy of unchanged bytes can be a reflink
 * that keeps the old modification time, and prune() would then take it for a leftover.
 */
function copy(src: string, dst: string): void {
  copyFileSync(src, dst);
  const now = new Date();
  utimesSync(dst, now, now);
}

// ---------------------------------------------------------------- icons
for (const [variant, set] of [["dark", "my-kde-ion"], ["light", "my-kde-ion-light"]] as const) {
  const dir = join(out, "icons", variant);
  mkdirSync(dir, { recursive: true });
  for (const [name, folder] of Object.entries(ICONS)) {
    const src = join(build, "icons", set, folder, "scalable", name + ".svg");
    if (!existsSync(src)) fail("no icon " + name + " in " + set + "/" + folder);
    copy(src, join(dir, name + ".svg"));
  }
}

// ---------------------------------------------------------------- fonts and wallpaper
mkdirSync(join(out, "fonts"), { recursive: true });
const fonts = join(mykde, "src", "fonts");
const FONTS: Record<string, string> = {
  "UbuntuSans[wdth,wght].ttf": "ubuntu-sans.woff2",
  "UbuntuSans-Italic[wdth,wght].ttf": "ubuntu-sans-italic.woff2",
  "UbuntuSansMono[wght].ttf": "ubuntu-sans-mono.woff2",
  "UbuntuSansMono-Italic[wght].ttf": "ubuntu-sans-mono-italic.woff2",
};
// fontTools and Pillow (requirements.txt), from the project's .venv when there is one (D37)
const python = existsSync(join(root, ".venv", "bin", "python")) ? join(root, ".venv", "bin", "python") : "python3";
const compressCache = join(root, "node_modules", ".cache", "my-site-compress");
const compress = (...args: string[]) =>
  execFileSync(python, ["-I", join(root, "scripts", "compress.py"), compressCache, ...args], { stdio: "inherit" });
compress("fonts", ...Object.entries(FONTS).map(([from, to]) => `${join(fonts, from)}:${join(out, "fonts", to)}`));
copy(join(fonts, "UbuntuFont-LICENCE.txt"), join(out, "fonts", "UbuntuFont-LICENCE.txt"));

// my-kde's own screenshots, as its README shows them
mkdirSync(join(out, "screenshots"), { recursive: true });
for (const f of ["dark.jpg", "light.jpg"])
  copy(join(mykde, "docs", "screenshots", f), join(out, "screenshots", f));

const images = join(build, "wallpaper", "my-kde", "contents", "images");
const wallpaper = readdirSync(images).find((f) => f.endsWith(".jpg"));
if (!wallpaper) fail("no wallpaper image in " + images);
compress("wallpaper", join(images, wallpaper), out);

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
    // Inkscape's leftovers: a color="#000000" on the path would turn its own currentColor black
    .replace(/\s(color|solid-color|stop-color)="#[0-9a-fA-F]{3,8}"/g, "")
    .replace(/\sstyle="[^"]*"/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return { viewBox, body };
}

/** A decoration button's glyph: the path of its active state, which Aurorae draws 4, 4 into a 24 x 24 circle. */
function decoration(name: string): Glyph {
  const file = join(build, "aurorae", "my-kde", name + ".svg");
  if (!existsSync(file)) fail("no decoration button " + name);
  const svg = readFileSync(file, "utf8");
  const active = /<g id="active-center"[\s\S]*?<g transform="translate\(4 4\)">([\s\S]*?)<\/g><\/g>/.exec(svg);
  if (!active) fail("no active state in " + name + ".svg");
  const body = active[1].replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"').replace(/\s+/g, " ").trim();
  return { viewBox: "0 0 16 16", body };
}

const glyphs: Record<string, Glyph> = {};
for (const name of SYMBOLIC) glyphs[name] = symbolic(name);
// an app menu's icon that neither Ion nor Yaru draws as a symbol is left out, and named below
type MenuItem = "-" | { icon?: string };
const menus = JSON.parse(readFileSync(join(root, "src", "apps", "menus.json"), "utf8")) as Record<string, { items: MenuItem[] }[]>;
const undrawn = new Set<string>();
for (const menu of Object.values(menus).flat())
  for (const item of menu.items) {
    if (item === "-" || !item.icon || glyphs[item.icon]) continue;
    if (findSymbolic(item.icon)) glyphs[item.icon] = symbolic(item.icon);
    else undrawn.add(item.icon);
  }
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
import glob, json, os, sys
sys.path.insert(0, sys.argv[1])
import build
# Kate's colour themes, as build.py wrote them, matched by their name
kate = {}
for f in glob.glob(os.path.join(sys.argv[1], "..", "build", "kate", "*.theme")):
    t = json.load(open(f))
    kate[t["metadata"]["name"]] = {"styles": t["text-styles"], "editor": t["editor-colors"]}
themes = {}
for key in build.VARIANTS:
    p = build.load_palette(key)
    themes[p["variant"] + "-" + p["accent_name"]] = {
        "name": p["display_name"], "variant": p["variant"], "accent": p["accent_name"],
        "accentLabel": p["accent_label"], "colors": p["colors"], "ansi": p["ansi"], "opacity": p["opacity"],
        "kate": kate[p["display_name"]],
    }
p = build.load_palette("dark")
json.dump({"version": p["version"], "default": p["accents"]["default"], "accents": list(p["accents"]["colors"]),
           "state": {k: v for k, v in p["state"].items() if not k.endswith("comment")},
           "radius": {k: v for k, v in p["radius"].items() if k != "comment"},
           "panel": p["panel"], "themes": themes}, sys.stdout, indent=1)
`;
const themes = execFileSync("python3", ["-I", "-c", dump, join(mykde, "tools")], { encoding: "utf8" });
const themeCount = Object.keys(JSON.parse(themes).themes).length;
const accents = JSON.parse(themes) as { accents: string[]; default: string };
for (const [variant, base] of [["dark", "my-kde"], ["light", "my-kde-light"]] as const)
  for (const accent of accents.accents) {
    const set = accent === accents.default ? base : `${base}-${accent}`;
    const dir = join(out, "icons", variant, accent);
    mkdirSync(dir, { recursive: true });
    for (const name of FOLDERS) {
      const src = join(build, "icons", set, "places", "scalable", name + ".svg");
      if (!existsSync(src)) fail("no icon " + name + " in " + set);
      copy(src, join(dir, name + ".svg"));
    }
  }
writeFileSync(join(generated, "themes.json"), themes);

/** The README's install block, word for word: the phone page shows it in place of Konsole (D36). */
function installBlock(): string {
  const readme = readFileSync(join(mykde, "README.md"), "utf8");
  const m = /^## Install and update\n+```bash\n([\s\S]*?)\n```/m.exec(readme);
  if (!m) fail("no install block in my-kde's README.md");
  return m[1];
}

/** The wallpaper's name and author as Plasma's Wallpaper page lists them, from the package my-kde builds. */
function wallpaperMeta(): { name: string; author: string } {
  const meta = JSON.parse(readFileSync(join(mykde, "build", "wallpaper", "my-kde", "metadata.json"), "utf8")).KPlugin;
  return { name: meta.Name, author: meta.Authors[0].Name };
}

// the release the site shows: its version, date and licence, from my-kde's CHANGELOG and palette
const changelog = readFileSync(join(mykde, "CHANGELOG.md"), "utf8");
const release = /^## \[(\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})/m.exec(changelog);
if (!release) fail("no release in my-kde's CHANGELOG.md");
const palette = JSON.parse(readFileSync(join(mykde, "palette", "my-kde.json"), "utf8"));
if (palette.version !== release[1]) fail(`palette ${palette.version} and CHANGELOG ${release[1]} disagree`);
writeFileSync(
  join(generated, "release.json"),
  JSON.stringify({ version: release[1], date: release[2], license: palette.license, wallpaper: wallpaperMeta(), install: installBlock() }, null, 2) +
    "\n",
);

prune(out, started);

console.log(
  "theme-assets: %d icons x 2 variants, %d glyphs, %d themes, fonts, wallpaper; menu icons without a symbol: %s",
  Object.keys(ICONS).length,
  Object.keys(glyphs).length,
  themeCount,
  [...undrawn].join(", ") || "none",
);
