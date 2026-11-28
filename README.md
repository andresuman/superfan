# Superfan

Quick, free, browser-based games that help sports fans learn their league. No login, mobile-first.

Play: https://andresuman.github.io/superfan/

Product and gameplay decisions live in [DESIGN.md](DESIGN.md).

## Disclaimer

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

## Run locally

ES modules need a local server (opening `index.html` as a file does not work):

```
python3 -m http.server
```

Open http://localhost:8000.

Tests (Node 20+, no install needed):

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
tests/               engine tests
```

## Code guidelines

- Plain HTML, CSS and JavaScript (ES modules). No framework, no dependencies, no build step.
- Engine and UI stay separate: everything in `js/engine/` is a pure function and is covered by tests.
- No league-specific code. Anything about a league comes from its data folder.
- No UI text in code: every string lives in `i18n/`.
- Each game picks its answer options in its own function.
- Small files, clear names. Comment only to explain why, never what.
- Delete unused code instead of commenting it out.

## Working with the repo

- `main` is what is live: GitHub Pages serves it as is.
- Work on a short-lived branch and open a pull request to `main`. One change per pull request.
- Before merging: tests pass and the change was checked on a phone-sized screen.
- If a change alters product behavior, update `DESIGN.md` in the same pull request. It describes how things are, not their history.
- No changelog. Git history is the record.
- Commit messages: short, imperative, in English (e.g. `Add Stadiums game`).
