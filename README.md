# Superfan

Quick, free, browser-based games that help sports fans learn their league. No login, mobile-first.

Play: https://andresuman.github.io/superfan/

Product and gameplay decisions live in [DESIGN.md](DESIGN.md).

Made by André Suman: [GitHub](https://github.com/andresuman) · [Instagram](https://www.instagram.com/andresuman/).

## Disclaimer

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

## Run locally

ES modules need a local server (opening `index.html` as a file does not work):

```
python3 -m http.server
```

Open http://localhost:8000. Tests (Node 22+, no install needed): `node --test`.

## Layout

```
index.html, 404.html,   entry pages (one per league and game, plus the 404 page),
<league>/               written by tools/pages.js
js/engine/              game logic: pure functions, no DOM (run.js: question games; board.js: Conferences)
js/ui/                  screens
js/                     entry point, routing, storage, i18n, share
i18n/                   UI strings (en, pt)
leagues/<league>/       league.json and teams.json
assets/                 logos, link preview images, icon
css/, fonts/
tests/                  engine, data, entry page and play screen tests (no browser needed)
```

Each league and game has a small entry page with its own link preview. After changing `tools/pages.js` or adding a league or game, run `node tools/pages.js` (a test fails while the pages are out of date).

## Code guidelines

- Plain HTML, CSS and JavaScript (ES modules). No framework, no dependencies, no build step.
- The only external script is Cloudflare Web Analytics. The game must work when it is blocked.
- `js/engine/` is pure functions covered by tests. No league-specific code: a league is data.
- No UI text in code: strings live in `i18n/` (link preview text in `tools/pages.js`).
- Mobile-first CSS, light animations (`transform` and `opacity` only) that respect reduced motion, nothing that depends on hover.
- Use only features available in every supported browser (see DESIGN.md).
- Small files, clear names. Comment only to explain why. Delete unused code.

## Working with the repo

- `main` is what is live: GitHub Pages serves it as is.
- Work on a short-lived branch and open a pull request to `main`. One change per pull request.
- Before merging: tests pass (they run on every pull request). UI changes include screenshots at 320 px and common iPhone and Android sizes, plus a slow-phone check.
- After merging a UI change: check it on a real iPhone.
- If a change alters product behavior, update `DESIGN.md` in the same pull request. It describes how things are, not their history.
- No changelog. Git history is the record.
- Commit messages: short, imperative, in English.
