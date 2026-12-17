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

## Open

None.
