# my-site

The source of [doguspeynirci.com](https://doguspeynirci.com), my personal site. It has three pages, and none of
them scrolls: **Ask**, a chat that answers questions about me; **Climb**, my CV as steps; **Build**, my open source
projects with their latest releases. Each
project has a page of its own, made from its README, changelog or roadmap on GitHub.

The work, done and open: [docs/ROADMAP.md](docs/ROADMAP.md). Why it is built the way it is:
[docs/DECISIONS.md](docs/DECISIONS.md).

## Build

Needs Node 26.

```bash
git clone https://github.com/dogusp/my-site.git
cd my-site
npm ci
npm run dev
```

| Command | Does |
| --- | --- |
| `npm run build` | builds the site into `dist/` |
| `npm run github` | takes the projects' texts from GitHub again, for the next build |
| `npm run preview` | the built site with its Worker, as Cloudflare serves it; the chat asks the real model, so it needs `wrangler login`; with `-- --env offline` it needs no account and the prepared answers speak |
| `npm run check` | type check (TypeScript 7) |
| `npm test` | unit tests (Vitest) |
| `npm run e2e` | browser tests with an accessibility check (Playwright, axe) and the 1.5 MB first-load budget, on the built site; a stand-in answers for the model, so they need no account |

## Licence

GPL-3.0-or-later. Ubuntu Sans and Ubuntu Sans Mono are under the Ubuntu Font Licence 1.0.
