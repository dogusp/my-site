# Decisions

Each entry says what was decided, when, and why. Open questions sit at the end until the owner answers
them. D8 to D17 were proposals P1 to P10, and D19 to D21 open questions O1 to O3, all approved by the owner on
2026-12-17.

Design canvas: https://claude.ai/artifact/DRNtbhkBDjpS58tBDF7yK9 (private to the owner).

## Decided

| # | Decision | Date | Why |
| --- | --- | --- | --- |
| D1 | **Concept**: the site is a working KDE Plasma desktop in the browser, with my-kde's look and Plasma 6.8's behaviour. Each open source project is an app on it. | 2026-12-17 | The site shows my-kde by letting people use it; new projects slot in as apps. |
| D2 | **Projects at launch**: my-kde only. my-drive, my-mail and my-cm are added when they are done. | 2026-12-17 | They are still in development. |
| D3 | **Stack**: Astro + React + TypeScript, state in Zustand, latest stable versions. | 2026-12-17 | Astro writes the static HTML (phone, search engines, no JavaScript) and renders the projects' Markdown; the desktop is a React island. Same React, TypeScript and Zustand as the owner's other interfaces. |
| D4 | **Domain**: `doguspeynirci.com`, DNS on Cloudflare. | 2026-12-17 | The owner's domain. |
| D5 | **Repository**: public on GitHub. | 2026-12-17 | Open source like the projects it shows. |
| D6 | **Release**: once, when the whole site is done. | 2026-12-17 | The owner's choice. |
| D7 | **Tracking**: this repo's `docs/`, not InfraWise Desk. | 2026-12-17 | The owner's choice. |
| D8 | **Hosting**: Cloudflare Workers with static assets, deployed from GitHub Actions. | 2026-12-17 | Workers: the domain is already on Cloudflare, and Cloudflare now points new static sites to Workers instead of Pages. Confirmed 2026-12-17 in Cloudflare's guide for a static Astro site (no adapter, `assets.directory` `./dist`, `not_found_handling` `404-page`) and Astro's deploy guide ("Cloudflare recommends using Cloudflare Workers for new projects"). Rejected: Cloudflare Pages; GitHub Pages behind Cloudflare. |
| D9 | **my-kde as the source of truth**: a git submodule pinned to the latest release tag; the build reads my-kde's palette and its generated colour schemes, Konsole and Kate colours, decoration glyphs and wallpaper. | 2026-12-17 | Submodule: copied values drift from the theme; the pinned tag says which release the site shows. Rejected: Copy the values by hand. |
| D10 | **Phones and no-JavaScript visitors** get a one-page site built from the same content; the desktop starts on a wide screen with a mouse. | 2026-12-17 | One page: a desktop does not work on a phone, and search engines read the HTML. Rejected: Desktop everywhere; a Plasma Mobile-style shell. |
| D11 | **Apps**: System Settings (Global Theme: 10 accents, dark and light, Dock edition; Wallpaper; About this site), the my-kde app, Konsole, Dolphin, Kate, launcher, Alt+Tab-style switcher. | 2026-12-17 | All of them: each shows a part of my-kde that a screenshot cannot. Rejected: Fewer apps. |
| D12 | **Browser limits**: Alt+Tab and Meta belong to the visitor's own system; the site uses another key for the switcher. The bar's CPU and memory widget is left out because a browser cannot read those values. | 2026-12-17 | Leave out: a made-up number would be wrong. Rejected: Fake values. |
| D13 | **Quality**: keyboard access everywhere, screen reader labels, `prefers-reduced-motion`; Vitest, Playwright and axe in CI; a size budget for the first load. | 2026-12-17 | All of them. Rejected: Fewer checks. |
| D14 | **Licence**: GPL-3.0-or-later for the code; attribution for Yaru icons (CC BY-SA 4.0) and Ubuntu fonts (Ubuntu Font Licence). No Fedora or KDE logos. | 2026-12-17 | Same licence as the projects. |
| D15 | **No analytics** of any kind. | 2026-12-17 | None: the projects promise no telemetry. Rejected: Privacy-friendly analytics. |
| D16 | **About me**: the owner writes it; nothing is invented. | 2026-12-17 |  |
| D17 | **Leftovers**: the uncommitted `index.html` and `assets/` from 2026-12-15 are deleted when the build starts. | 2026-12-17 | They were written before the design. |
| D18 | **Fidelity: one to one with a real my-kde session.** Every visual comes from my-kde's own build at the pinned release: Ion icons (dark and light sets), Ubuntu Sans, the palette's colours and opacities, the decoration's glyphs and measures, the bar and dock layout (with the dock: desktop dots in the corner, the launcher as the dock's first tile, Downloads and the trash at its foot), no window shadows. Checked by putting the site beside a screenshot of the owner's desktop at the same release. | 2026-12-17 | The owner: "birebir icon, font, everything", with a screenshot of their own desktop. |
| D19 | **No usage widget** on the bar (CPU, memory, network). | 2026-12-17 | A browser cannot read those values and a made-up number would be wrong. Rejected: the page's own download rate only; made-up values. |
| D20 | **Tray**: only items that work in a browser: notifications and the light/dark switch. | 2026-12-17 | An icon that does nothing when clicked is not one to one either. Rejected: every item of the owner's tray, most of them inert. |
| D21 | **my-kde's app icon** is drawn in Ion's frame in the my-kde repository (`tools/ion.py`) and the site takes it from my-kde's build. | 2026-12-17 | The site and the theme share one icon. Rejected: keep the placeholder. |
| D22 | **Reference screenshots** of the owner's real desktop live in the repository under `reference/`, with personal details pixelated. | 2026-12-17 | The owner: anonymised, so they can be public; the side-by-side check in D18 needs them. Rejected: keeping them out of git. |
| D23 | **The launcher's foot** shows the owner's name as in git, "Dogus Peynirci". Lock shows my-kde's lock screen and a click unlocks it; Sleep darkens the screen until the next key or move; Shut down puts the desktop back as it was when the page opened. | 2026-12-17 | Drawn in S3 and approved with it. |
| D24 | **TypeScript 7** checks the code; `@astrojs/check`, which supports only TypeScript 5 and 6, is left out. The `.astro` files stay thin page shells and every piece of logic lives in `.ts` and `.tsx`. | 2026-12-17 | Latest versions (the rule), and the logic still gets a full type check. Rejected: TypeScript 6 with `@astrojs/check`, which also checks `.astro` files but is not the latest. |
| D25 | **my-kde is built inside the site's build**: `npm run theme` runs the submodule's own `tools/build.py` (standard library only, about a second) before `dev` and `build`; my-kde keeps `build/` out of git. | 2026-12-17 | The generated files come from the pinned release itself, never from a copy. |
| D26 | **Keys**: Alt+` opens the window switcher and steps through it (Alt+Shift+` back, letting go of Alt chooses, Escape cancels); Alt+F1 opens the launcher, Plasma's own second key for it. | 2026-12-17 | D12 left the key open. Alt+` is KWin's key for the next window of the same app, sits beside Tab, and the browser leaves it free. Rejected: Ctrl+Tab and Alt+Q, which browsers and keyboard layouts take. |
| D27 | **Icons are looked up as a real session looks them up**: Ion first, then my-kde's Yaru layer, which the site's build makes with my-kde's own `src/yaru/yaru.py` from the Ubuntu package my-kde keeps. The tray shows Ion's `notification-inactive` and `brightness-high`, the icons in the owner's tray. | 2026-12-17 | The launcher's pin (`view-pin`) is Yaru's; the board's hand-drawn bell and half-circle were stand-ins. |
| D28 | **The my-kde app's buttons**: Source opens the GitHub repository in a new tab; Install opens Konsole and Changelog opens Kate, which show them from the repository once B5 builds them. The screenshot is my-kde's own (`docs/screenshots`), the one of the theme in use. | 2026-12-17 | The board drew the buttons without saying where they lead; each goes to the app that shows that part of the repository. |
| D29 | **The file system is the my-kde repository at the pinned tag, read-only**: `/home/dogus/my-kde` holds every file `git ls-files` lists, each with its real size, its permissions and the time of the last commit that changed it (`scripts/repo-fs.ts`); `~/Downloads` and the trash are empty. Nothing is written back: Dolphin's write actions (new folder, copy, move, rename, trash, cut, copy, paste) are greyed, Kate's edits stay in the open document and are not saved, and Konsole runs the commands that read (`ls`, `cd`, `cat`, `head`, `tail`, `git log`, `git status`, `kate`, `dolphin`); `./install.sh`, which needs a real Plasma session, prints its own usage text. An unknown command gets bash's own "command not found". | 2026-12-17 | A file system that pretended to save would lose the visitor's work on reload. Dates come from git because a clone's file times are the clone's. `build/` (generated, not in git) is absent, as in a fresh clone. |
| D30 | **Kate's colours**: Shiki's TextMate grammars find the tokens and each scope maps to the Kate text style KSyntaxHighlighting gives it; the colours are my-kde's Kate theme. The map was checked character by character against `ksyntaxhighlighter6` on my-kde's own files: 100 % on `tools/build.py` and `palette/my-kde.json`, 96 % on `install.sh`, 95 % on `README.md`. The terminal's ANSI colours and Kate's syntax and line number colours are my-kde's own and are kept even where they fall under WCAG AA (axe skips `.term`, `.kate-code`, `.kate-gutter`); every other text on the page passes AA. **For the owner to confirm.** | 2026-12-17 | KSyntaxHighlighting has no browser build; Shiki (4.6.1) runs on its JavaScript regex engine, without WebAssembly, and loads a grammar only when a file needs it. Rejected: pre-rendering with `ksyntaxhighlighter6`, which CI does not have and which leaves typed text uncoloured. Changing my-kde's colours on the site would break D18; raising their contrast belongs in my-kde. |
| D31 | **Konsole's ground is my-kde's `editor` colour at the terminal's opacity**, as `tools/build.py` writes Konsole's scheme (dark `#0d0f12`, light `#e9ecf0`, opaque). | 2026-12-17 | The site had used `bg0`, which only matches in the dark variant. |

## Open

- D30: keeping my-kde's terminal and syntax colours where they fall under WCAG AA (owner to confirm).
- S6, the tray's bell. Plasma keeps the bell in the tray's overflow until a notification arrives
  (`reference/11`, `12`); the site never sends one, so the bell would never show on the bar.
  Options: (a) as Plasma does it: the light/dark switch and the overflow arrow on the bar, the arrow opens
  Status and Notifications with Notifications in it, which says "No unread notifications";
  (b) the bell always on the bar, as D27 drew it, opening the same page. Recommendation: (a), one to one
  (D18); (b) shows a bar no real session shows.
- S6, the lock screen. my-kde does not theme the greeter, so it is Plasma's own (`reference/13`, `14`).
  At rest: the time and the date. A click or a key: the avatar (the initial "D", there is no photo in the
  repository), "Dogus Peynirci" (D23), the password field and Sleep; any password, or an empty one,
  unlocks. Left out because none works in a browser (D20): Switch User, the media controls, the virtual
  keyboard and the battery. Recommendation: as drawn.
- S6, Wallpaper. my-kde ships one wallpaper, Obsidian (`src/wallpaper`). Drawn: Wallpaper type (Image,
  Plain color) and Positioning (Scaled and cropped, Scaled, Scaled keep proportions, Centered, Tiled) work;
  the image grid shows Obsidian; Defaults, Reset, Apply. Left out: the screen picker and "Set for all
  screens" (one screen), "Switch dynamic wallpapers", Get New and Add (there is nothing to download or
  add). Recommendation: as drawn.
- S6, About this site, after About this System (`reference/16`, without the Fedora logo, D14): the site's
  name, the README's own line and the source link; the software in it with its versions, read from
  `package.json` and the submodule's tag at build time; the licences from the README; then **About me**,
  which only the owner can write (D16). Options: (a) the owner writes it now; (b) the page goes up without
  About me and it is added later. Recommendation: (a), since the site has one release (D6).
- S5, the phone page (`Phone` on the canvas, D10): one column on the wallpaper's colours. The bar with the
  site's name and the light/dark switch; the owner's name over a strip of the wallpaper; the my-kde card as
  the desktop's my-kde app shows it (release, README description, the screenshot with Dark and Light), the
  README's own install block with Copy in place of the Install button, Source and Changelog as links to
  GitHub; About me (D16); the licences and the site's source at the foot. The line under the name says the
  site is a Plasma desktop on a wide screen with a mouse. Without JavaScript the switch and Copy are not
  shown and the colours follow `prefers-color-scheme`. Recommendation: as drawn.
- B7, the size budget (D13 set one, not its size). Measured 2026-12-17 on the built site, desktop at
  1440 x 900: 17 requests, 2.95 MB uncompressed. The largest: `ubuntu-sans.ttf` 1.08 MB, the wallpaper
  805 KB, the desktop's script 334 KB, `ubuntu-sans-mono.ttf` 230 KB, React 212 KB, the my-kde screenshot
  185 KB. Options: (a) budget **1.5 MB transferred** for the first load, checked by a Playwright test in CI;
  the fonts as WOFF2 made from my-kde's own TTFs at build time (lossless, same glyphs), the wallpaper
  as WebP at the screen's width with the JPEG kept as the original; (b) the same, and the fonts cut to Latin
  (smaller, but text in other scripts falls back to another font); (c) no number, only a report.
  Recommendation: (a): nothing changes on screen, and a number in CI catches growth. WOFF2 needs a tool:
  `fontTools` with `brotli` (Python, beside my-kde's build) or an npm package; recommendation `fontTools`,
  the reference implementation.

