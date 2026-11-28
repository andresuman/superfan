# Superfan

Quick, free, browser-based games that help sports fans learn their league. No login, mobile-first.

Play: https://andresuman.github.io/superfan/

Product and gameplay decisions live in [DESIGN.md](DESIGN.md).

## Disclaimer

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

Visits are counted anonymously, without cookies, with [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/).

## Run locally

ES modules need a local server (opening `index.html` as a file does not work):

```
python3 -m http.server
```

Open http://localhost:8000.

Tests (Node 22+, no install needed):

```
node --test
```

## Layout

```
index.html
css/                 styles
js/engine/           game logic: pure functions, no DOM, no league-specific code
js/ui/               screens and DOM
js/                  entry point, routing, storage, i18n
i18n/                UI strings, one file per language (en, pt)
leagues/<league>/    league.json and teams.json
assets/logos/<league>/
tests/               engine and data tests
```

## Code guidelines

- Plain HTML, CSS and JavaScript (ES modules). No framework, no dependencies, no build step.
- The only external script is Cloudflare Web Analytics, at the end of `index.html`, with the same token as the other `andresuman.github.io` projects. The game must work when it is blocked.
- Engine and UI stay separate: everything in `js/engine/` is a pure function and is covered by tests.
- No league-specific code. Anything about a league comes from its data folder.
- No UI text in code: every string lives in `i18n/`.
- Each game picks its answer options in its own function.
- Mobile-first CSS: fluid sizes (`rem`, `%`, `clamp()`), no fixed heights, `dvh` with a `vh` fallback, safe-area insets.
- Buttons use `touch-action: manipulation`. Nothing depends on hover.
- Animate only `transform` and `opacity`, and respect `prefers-reduced-motion`.
- Use only features available in every supported browser (see DESIGN.md).
- Small files, clear names. Comment only to explain why, never what.
- Delete unused code instead of commenting it out.

## Working with the repo

- `main` is what is live: GitHub Pages serves it as is.
- Work on a short-lived branch and open a pull request to `main`. One change per pull request.
- Before merging: tests pass (they run on every pull request). For UI changes, the pull request includes screenshots at 320 px and at common iPhone and Android sizes, plus a slow-phone check.
- After merging a UI change: check it on a real iPhone through GitHub Pages.
- If a change alters product behavior, update `DESIGN.md` in the same pull request. It describes how things are, not their history.
- No changelog. Git history is the record.
- Commit messages: short, imperative, in English (e.g. `Add Stadiums game`).
