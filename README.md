# my-site

The source of [doguspeynirci.com](https://doguspeynirci.com): a KDE Plasma desktop that runs in the browser,
dressed in [my-kde](https://github.com/dogusp/my-kde). Each of my open source projects is an app on it;
my-kde is the first.

Not live yet: the site goes up once, when every step in [docs/ROADMAP.md](docs/ROADMAP.md) is done. Why it
is built the way it is: [docs/DECISIONS.md](docs/DECISIONS.md).

## Build

Needs Node 26 and Python 3. my-kde is a submodule pinned to its release tag, and its own build runs first.

```bash
git clone --recurse-submodules https://github.com/dogusp/my-site.git
cd my-site
npm ci
npm run dev
```

| Command | Does |
| --- | --- |
| `npm run build` | builds my-kde, then the site into `dist/` |
| `npm run check` | type check (TypeScript 7) |
| `npm test` | unit tests (Vitest) |
| `npm run e2e` | browser tests with an accessibility check (Playwright, axe), on the built site |

## Licence

GPL-3.0-or-later. Ubuntu Sans and Ubuntu Sans Mono are under the Ubuntu Font Licence; Yaru's icons, under
my-kde's Ion set, are CC BY-SA 4.0.
