# Roadmap

The site goes live once, when every step below is done (D6 in `DECISIONS.md`). A step is done when the
owner has approved it and this file says so.

## Design

| # | Step | State |
| --- | --- | --- |
| S1 | One-page site (first idea; becomes the phone version, my-kde only) | drawn 2026-12-15; to redo with my-kde only |
| S2 | Desktop: bar, dock, System Settings › Global Theme, my-kde, Konsole | approved 2026-12-17 (redrawn that day to match my-kde 2.4.5, D18) |
| S3 | Launcher open (home, All apps, search), Alt+Tab-style switcher | approved 2026-12-17 |
| S4 | Dolphin, Kate | drawn 2026-12-17 from `reference/`, my-kde's Dolphin layout, colour scheme and Kate theme; waiting for review |
| S5 | Phone version | not started |

## Outside this repo

| # | Step | State |
| --- | --- | --- |
| X1 | my-kde's own app icon in Ion's frame, in the my-kde repository (D21); the site takes it from the next my-kde release | not started |

## Build

Starts after the design is approved and the open questions in `DECISIONS.md` are answered.

| # | Step | State |
| --- | --- | --- |
| B1 | Project setup: Astro, React, TypeScript, Zustand at their latest versions; my-kde submodule; CI | not started |
| B2 | Desktop shell: window manager, bar, dock, launcher, switcher | not started |
| B3 | System Settings | not started |
| B4 | my-kde app | not started |
| B5 | Konsole, Dolphin, Kate on a virtual file system built from the my-kde repository | not started |
| B6 | Phone and no-JavaScript page | not started |
| B7 | Accessibility, tests, size budget | not started |
| B8 | Hosting on Cloudflare, `doguspeynirci.com` | not started |
| R1 | Release | not started |
