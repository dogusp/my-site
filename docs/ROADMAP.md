# Roadmap

The site goes live once, when every step below is done (D6 in `DECISIONS.md`). A step is done when the
owner has approved it and this file says so.

## Design

| # | Step | State |
| --- | --- | --- |
| S1 | One-page site (first idea) | replaced by S5 2026-12-17 |
| S2 | Desktop: bar, dock, System Settings › Global Theme, my-kde, Konsole | approved 2026-12-17 (redrawn that day to match my-kde 2.4.5, D18) |
| S3 | Launcher open (home, All apps, search), Alt+Tab-style switcher | approved 2026-12-17 |
| S4 | Dolphin, Kate | approved 2026-12-17 |
| S5 | Phone version | approved 2026-12-17 (D36) |
| S6 | The bar's popups and the lock screen: notifications, the calendar, my-kde's lock screen (D20, D23); System Settings › Wallpaper and About this site | approved 2026-12-17 (D32–D35) |
| S7 | The owner: Welcome Center, the card on the wallpaper, the CV in Okular (D39–D41); Firefox (D42) | approved 2026-12-17; Firefox by description, its board added after the build |
| S8 | GitHub in the desktop's Firefox (D44): the profile and a repository's README | approved 2026-12-17 |
| S9 | The 404 page: Konsole's `No such file or directory` on the wallpaper, and the way home | approved 2026-12-17 |
| S10 | The desktop on my-kde v2.9.0 (D48-D52): the bar with the app's menus, the system menu, Overview, the Control Center, the task bar, the windows in the new look | approved 2026-12-23 (seven boards; the boards of the 2.4.5 look were taken off the canvas at the owner's word) |
| S11 | The owner's own site: Ask, Climb, Build (D54, D55), desktop and phone | approved 2026-12-28 (canvas page "Ask, Climb, Build") |

## Outside this repo

| # | Step | State |
| --- | --- | --- |
| X1 | my-kde's own app icon in Ion's frame, in the my-kde repository (D21); the site takes it from the next my-kde release | closed 2026-12-23: the mark in my-kde v2.9.0 is used (D52) |

## Build

Started 2026-12-17, at the owner's word.

| # | Step | State |
| --- | --- | --- |
| B1 | Project setup: Astro, React, TypeScript, Zustand at their latest versions; my-kde submodule; CI | done 2026-12-17: Astro 7.5.2, React 19.3.1, TypeScript 7.0.2, Zustand 5.1.0, Vitest 5.1.2, Playwright 1.66.0 with axe, my-kde v2.4.5 |
| B2 | Desktop shell: window manager, bar, dock, launcher, switcher | done 2026-12-17 (D32, D33, D38): windows (move, resize, minimize, maximize, close, focus), two desktops, the bar, the dock, the launcher (pinned, all apps, search, recent, foot), Alt+` switcher, the tray (light/dark switch; the overflow with Notifications and Do not disturb), the clock's month calendar (Days, Months, Years), Lock (Plasma's greeter, any password), Sleep (back to the lock screen when it slept from there) and Shut down; measured against `reference/` |
| B3 | System Settings | done 2026-12-17 (D34, D35): Global Theme (10 accents, dark and light, Dock edition, Apply and Reset; the whole desktop follows); Wallpaper (Image or Plain Color, the four positions with Blur or Solid color around, Defaults, Reset, Apply); About this site (versions read at build time, licences, Copy Details). About me from `src/content/profile.ts` (D16, B9) |
| B4 | my-kde app | done 2026-12-17: the release, version and date from my-kde's CHANGELOG, the README's description, the screenshot of the theme in use, Install, Changelog, Source (D28) |
| B5 | Konsole, Dolphin, Kate on a virtual file system built from the my-kde repository | done 2026-12-17 (D29–D31): the opening Konsole session of the reference, Dolphin split on the repository and `src`, Kate on `tools/build.py`; launcher Recent, Downloads, the trash and the my-kde app open in them |
| B6 | Phone and no-JavaScript page | done 2026-12-17 (D10, D36): the S5 page is the site's HTML; the desktop island hydrates only on `(min-width: 1024px) and (min-height: 600px) and (pointer: fine)`, so a phone loads none of its script, and the page steps aside once it starts. The install block is the README's, read at build time; its comments are in the muted colour, not the board's faint, to pass AA. Without JavaScript the switch, Dark/Light and Copy are hidden and the colours and screenshot follow `prefers-color-scheme` |
| B7 | Accessibility, tests, size budget | done 2026-12-17 (D13, D37, D38): axe on every screen and popup, on the desktop, the phone and without JavaScript, keyboard paths in the browser tests, `prefers-reduced-motion` stops every transition and animation; 49 unit and 24 browser tests in CI; the first load at 849 KiB against the 1.5 MB budget (was 2.95 MB): fonts as WOFF2, the wallpaper at the screen's width |
| B8 | Hosting on Cloudflare, `doguspeynirci.com` | done 2026-12-17 (D8): `wrangler.jsonc` (static assets, `doguspeynirci.com` as a Custom Domain, no telemetry), `public/_headers` (Astro's hashed bundles cached for a year), `wrangler deploy --dry-run` in CI, and `.github/workflows/deploy.yml`, started by hand only (D6). Its `check` mode confirmed Cloudflare accepts `CLOUDFLARE_API_TOKEN` for the account in `CLOUDFLARE_ACCOUNT_ID`; its `deploy` mode tests and uploads, at R1 |
| B9 | The owner: Welcome Center, the card, the CV in Okular and as a PDF, Firefox | done 2026-12-17 (D16, D39–D42): `src/content/profile.ts` for every text; Welcome Center on the first visit; the card; Okular with Save As; `/cv/` printed to `/Dogus-Peynirci-CV.pdf` by the build; Firefox with this site's pages and the blocked-page for the rest; every external link on the desktop through it; About me on the phone page with LinkedIn, GitHub and the PDF; 55 unit and 28 browser tests |
| B10 | LinkedIn as a plain link to a new tab (D43) | done 2026-12-17 |
| B11 | GitHub in Firefox (D44) | done 2026-12-17: `src/apps/github.ts` (addresses, GitHub's public API kept for the visit, the README cleaned) and `GitHubPage.tsx`; profiles and repositories in Firefox, back and forward without asking again, the hourly limit said in words; GitHub's other pages and LinkedIn in a new tab (D43); 60 unit and 30 browser tests, GitHub's API mocked in them |
| B12 | The desktop on my-kde v2.9.0 (S10, D48–D53) | done 2026-12-23: the bar with the active app's menus, the system menu, the task bar, Overview, the Control Center, Force Quit, macOS's colours with eight accents, folders in the accent, Dolphin's places; the dock and the launcher removed; windows open whole above the task bar on every screen size; the phone page and the 404 page in the new colours; `reference/` taken again. 75 unit and 38 browser tests, axe on every new screen. Live since R3 |
| R1 | Release | done 2026-12-17: Deploy (`mode: deploy`) tested and uploaded the site; `https://doguspeynirci.com` serves it as a Custom Domain, checked live (desktop, Welcome Center, GitHub from the API, the CV and its PDF, the phone page). The first run stopped before uploading: the workflow lacked `npm run theme`, added |
| R2 | After the release: done 2026-12-17 | `www.doguspeynirci.com` redirect done 2026-12-17 (D45: the owner's Redirect Rule, `http.host eq "www.doguspeynirci.com"` to `concat("https://doguspeynirci.com", http.request.uri)`, 301; checked with path and query); `http://` to `https://` done 2026-12-17 (Cloudflare's Always Use HTTPS, switched on by the owner; checked: one 301, path and query kept); the 404 page done 2026-12-17 (S9, D46: `src/pages/404.astro`, 3 browser tests; live, status 404) |
| R3 | The v2.9.0 look goes live | done 2026-12-23: Deploy (`mode: deploy`) tested and uploaded it; checked live: the desktop, the system menu, Overview, the Control Center in light, GitHub from the API, Welcome Center on a short screen, the phone page, the CV's PDF, 404, the `www` redirect |

## Build: Ask, Climb, Build

Started 2026-12-28, at the owner's word, on the branch `ask-climb-build`. The live site stays as it is until R4.

| # | Step | State |
| --- | --- | --- |
| N1 | Decisions, roadmap, packages at their latest versions | done 2026-12-28 (`oxc-transform-react` stays at 0.156.0: @astrojs/react 7.1.11 takes nothing newer) |
| N2 | Content in one place: the CV, the projects, the prepared answers (`src/content/`) | built; every job in the CV holds the owner's own text (D73) |
| N3 | The frame: `/`, `/cv`, `/projects`, the header, the moving colours, page changes, no JavaScript | done 2026-12-28 |
| N4 | Ask | done 2026-12-28 |
| N5 | Climb, and the CV's PDF from the new content | built |
| N6 | Build | done 2026-12-28 |
| N7 | The Worker: chat, ceiling, rate limit, releases | built and tested, with a stand-in and with the real Gemma (D80) |
| N8 | The 404 page in the new look (the desktop at `/my-kde` was built here too, and removed again: D68) | done 2026-12-28 |
| N9 | Accessibility, keyboard, reduced motion, size budget, hostile questions to the chat, a real phone | in progress: 48 unit and 112 browser tests pass (axe, keyboard, reduced motion, no JavaScript, 1.5 MB); hostile questions were put to Gemma (D80); a real phone is left |
| N10 | A page for every project, fed from GitHub (D67); the desktop removed (D68); Asya Connect's link at its new repository | done 2026-12-28 |
| R4 | Release, after the owner has walked through it on localhost and no job in the CV is a draft | done 2026-12-28: live at doguspeynirci.com from `ask-climb-build`, now merged into `main` and deleted |

## Next: downloads by platform

Asked by the owner on 2026-12-31; built (D81), waiting for Asya Drive. Download links for each platform on Build and on the
project's own page, the same for every app, and good to look at.

**What the releases hold** (looked up 2026-12-31)

- Asya Mail v1.3.0: Windows `x86_64-setup.exe` (124 MB), macOS `universal.dmg` (348 MB), and for Linux `x86_64.rpm` built
  for Fedora 45 (32 MB), `amd64.deb` (123 MB), `x86_64.flatpak` (30 MB), `x86_64.AppImage` (148 MB). Not downloads for
  a visitor: `sources.tar`, `.zsync`, `SHA256SUMS`.
- Asya KDE v3.0.1: no files. It keeps "Get", which leads to the release.
- Asya Connect, Files and Terminal: no release yet, so no downloads.
- The packages are not signed: Windows and macOS warn before the first start. The release notes link to the guide's
  "Installing" part, and the page should too.

**Released with Asya Drive 1.0.0** (2026-12-31, the owner's OK): the downloads (D81), the two bars (D82), the chosen
project in the address (D83), the steps of a project's plan that fit at every width, Asya Drive as a released app, and
Asya KDE 3.0.1. Asya Drive has five packages for each Linux system; the sheet shows one line for the system, which leads to
the release's page.

- 2027-01-01: Asya Drive 1.1.0 with new pictures, a SharePoint library in front, and its "How to install" leads to the guide,
  which is right again.
- In the sheet one row is lit at a time and the windows behind stand still.
- Not looked at in Firefox, Safari or on a real phone.
- 2027-01-02: Asya for Git 1.0.1 (D84) and Asya Drive 1.1.1, released with the owner's OK. The steps of a plan are read from the
  roadmaps' new forms, and say how far they are only where the roadmap does.
