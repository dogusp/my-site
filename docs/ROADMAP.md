# Roadmap

The site goes live once, when every step below is done (D6 in `DECISIONS.md`). A step is done when the
owner has approved it and this file says so.

## Design

| # | Step | State |
| --- | --- | --- |
| S1 | One-page site (first idea; becomes the phone version, my-kde only) | drawn 2026-12-15; to redo with my-kde only |
| S2 | Desktop: bar, dock, System Settings › Global Theme, my-kde, Konsole | approved 2026-12-17 (redrawn that day to match my-kde 2.4.5, D18) |
| S3 | Launcher open (home, All apps, search), Alt+Tab-style switcher | approved 2026-12-17 |
| S4 | Dolphin, Kate | approved 2026-12-17 |
| S5 | Phone version | drawn 2026-12-17, waiting for the owner's review: `Phone` on the canvas (replaces S1's one-page idea); one open question in DECISIONS |
| S6 | The bar's popups and the lock screen: notifications, the calendar, my-kde's lock screen (D20, D23); System Settings › Wallpaper and About this site | drawn 2026-12-17, waiting for the owner's review: `BarPopups`, `Lock` and `SettingsS6` on the canvas; four open questions in DECISIONS |

## Outside this repo

| # | Step | State |
| --- | --- | --- |
| X1 | my-kde's own app icon in Ion's frame, in the my-kde repository (D21); the site takes it from the next my-kde release | not started |

## Build

Started 2026-12-17, at the owner's word, with S5 still to draw; S5 comes before the phone page is built.

| # | Step | State |
| --- | --- | --- |
| B1 | Project setup: Astro, React, TypeScript, Zustand at their latest versions; my-kde submodule; CI | done 2026-12-17: Astro 7.5.2, React 19.3.1, TypeScript 7.0.2, Zustand 5.1.0, Vitest 5.1.2, Playwright 1.66.0 with axe, my-kde v2.4.5 |
| B2 | Desktop shell: window manager, bar, dock, launcher, switcher | in progress 2026-12-17: windows (move, resize, minimize, maximize, close, focus), two desktops, the bar, the dock, the launcher (pinned, all apps, search, recent, foot), Alt+` switcher, the tray's light/dark switch, Sleep and Shut down; measured against `reference/`. Left: the lock screen and the bar's popups (S6) |
| B3 | System Settings | in progress 2026-12-17: Global Theme (10 accents, dark and light, Dock edition, Apply and Reset; the whole desktop follows). Left: Wallpaper and About this site (S6) |
| B4 | my-kde app | done 2026-12-17: the release, version and date from my-kde's CHANGELOG, the README's description, the screenshot of the theme in use, Install, Changelog, Source (D28) |
| B5 | Konsole, Dolphin, Kate on a virtual file system built from the my-kde repository | done 2026-12-17 (D29–D31): the opening Konsole session of the reference, Dolphin split on the repository and `src`, Kate on `tools/build.py`; launcher Recent, Downloads, the trash and the my-kde app open in them |
| B6 | Phone and no-JavaScript page | not started |
| B7 | Accessibility, tests, size budget | not started |
| B8 | Hosting on Cloudflare, `doguspeynirci.com` | not started |
| R1 | Release | not started |
