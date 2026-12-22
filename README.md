# Superfan

Quick, free, browser-based games that help sports fans learn their league. No login, mobile-first.

Play: https://andresuman.github.io/superfan/

Product and gameplay decisions live in [DESIGN.md](DESIGN.md).

Made by André Suman: [GitHub](https://github.com/andresuman) · [Instagram](https://www.instagram.com/andresuman/).

## Disclaimer

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB, NBA, NHL or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

## Run locally

ES modules need a local server (opening `index.html` as a file does not work):

```
python3 -m http.server
```

Open http://localhost:8000. Tests (Node 22+, no install needed): `node --test`.

## Layout

```
index.html, 404.html,   entry pages (the start page, one per league, game and
                        finder team, plus the 404 page),
<league>/               all written by tools/pages.js
js/engine/              game logic: pure functions, no DOM (run.js: question games; board.js: Conferences; finder.js: Which team fits you?;
                        outcome.js: what the end and challenge screens say)
js/ui/                  screens (run.js: what both game formats share while a run is on screen)
js/                     entry point, routing, storage, i18n, share
i18n/                   UI strings (en, pt)
leagues/                index.json (the leagues on the start page)
leagues/<league>/       league.json (which games it has, conferences, icon), teams.json and
                        finder.json (Which team fits you? data)
assets/                 logos, link preview images, icon
css/, fonts/
tools/                  pages.js (entry pages), images.mjs (preview images, app icon PNGs),
                        logo-scale.mjs (logoScale in teams.json)
tests/                  engine, data, entry page and screen tests (no browser needed; the screens' timers
                        run on a mocked clock)
```

Each league and game has a small entry page with its own link preview. Each page also announces every script and its league's data to the browser, so they load in parallel. After changing `tools/pages.js` or adding a league, a game or a script file, run `node tools/pages.js` (a test fails while the pages are out of date).

Generated images. After adding a game or changing a game's name or color, run `node tools/images.mjs`: it redraws the start page's link preview (`assets/og/home.png`), every league's (`assets/og/<league>/`) and the app icon PNGs from i18n, `css/style.css`, the icons and `assets/icon.svg`. After adding or replacing a logo, run `node tools/logo-scale.mjs <league> --write`. Both need Playwright with Chromium; it is a development tool only, the site itself has no dependencies.

## Challenge links

A challenge link replays a run from its seed (`#c=<score>.<seconds>.<seed>`). The run also depends on the order of the teams in `teams.json` and on each game's rules for picking options and boards. Changing either makes every link already shared open a different run, so a challenge is no longer fair. Do it only on purpose; tests pin a known run in each league and fail when that happens.

## Finder weights

The finder's scoring matrix (`leagues/<league>/finder.json`) must keep DESIGN's rules, and tests check them on every change: a color weighs at most 2, answering as a team's fan lands on that team, and the biggest fanbases (listed in `tests/finder.test.js`) win at least an even share of every possible answer set, counted exhaustively.

## Adding a league

A league is data and words; the code only changes if the league breaks an assumption below. A league may start with fewer games (`games` in `league.json`), even with only the finder.

**1. Choose the games.** Which of the six make sense for the league, and does it fit the app?

- Conferences and Divisions need conferences and divisions. Teams without a division are not supported yet: the data tests require one, and the end screen of Cities, Stadiums and Teams shows it.
- A Conferences board fits 320×568 with up to 16 logos and divisions of up to 8 (above 5, the division's name goes on top of its logos).
- Draft needs one well-known player per team, drafted and kept by that team under its current name.
- Promotion and relegation change the teams every season, and with them every challenge link already shared (see Challenge links).
- The start page shows a sport per card, by the sport's name only. A second league of the same sport needs a name of its own that is not a trademark. Four cards fill a 320×568 screen and the start page's preview image: a fifth sport needs both rearranged.

**2. Data**, in `leagues/<league>/` (fields in DESIGN, "Data"; copy the shape of the league that is most alike):

- `league.json` and the league's line in `leagues/index.json`.
- `teams.json`, one team per line. The order is final once the league is live: shared links depend on it.
- Check stadium names against the current season, and each pick's team, year and number against draft records. Watch for what a season renames or moves.
- `region` for a team whose place contains another team's city (Texas, New York, Golden State).
- Logos in `assets/logos/<league>/`, square PNGs with a transparent background, each team's current one; then `node tools/logo-scale.mjs <league> --write`. Look at them all side by side.

**3. Words**, in `i18n/en.js` and `i18n/pt.js`, always both:

- `sports.<sport>`, and the league's name in the disclaimers (`aboutText`, README, DESIGN).
- What the sport calls things (`leagues.<league>.games`, `.gameTitles`, `.gameDescriptions`, `.conferences`): a stadium may be a ballpark or an arena. In Portuguese, use what Brazilian media says, not a literal translation.
- Division words in `directions`. A division name that does not carry its conference goes through `fullDivision`: read the prompt and the end screen aloud ("Quem mais é da Divisão do Atlântico?").
- `SPORTS` in `tools/pages.js` (link previews).

**4. Finder**, `finder.json` plus `leagues.<league>.finder` in the language files:

- Ten questions. Those that are not about the sport repeat the other leagues' words and emojis exactly; only the ones about the game itself (player, style) are new, and a color no team wears gives its place to one that some do (hockey has teal, not purple). Words follow DESIGN's rules (gender-neutral, no player names, nothing that expires).
- Weights follow "Finder weights" above. Write them from what each team is, then adjust the shares; restore any obvious trait an adjustment removed (red for the Bulls).
- Add the league to the list in `tests/finder.test.js` with the teams most popular in Brazil, and have the weights reviewed by someone who knows the sport.

**5. Icons**, in `js/ui/icons.js`: the sport's icon, and a Teams icon (`gameIcons`) that says the sport even cropped on its tile. Phosphor first.

**6. Generate and test:** `node tools/pages.js`, `node tools/images.mjs`, then `node --test`. The tests list what is missing; add the league's row to the pinned runs in `tests/engine.test.js`. Then play every game in both languages at 320×568, to a miss and to gold, and open the link previews.

**7. Around the code:** DESIGN (whatever the league does its own way), and the repository's description and topics on GitHub.

Logos and names are the leagues' trademarks: DESIGN, "Logos" and "Disclaimer", says where they may appear.

## Code guidelines

- Plain HTML, CSS and JavaScript (ES modules). No framework, no dependencies, no build step.
- The only external script is Cloudflare Web Analytics. The game must work when it is blocked.
- `js/engine/` is pure functions covered by tests. No league-specific code: a league is data.
- No game-specific code in the screens: a game declares how it is shown (`answers`, `labels`, `endCard`, `format` in `js/engine/games.js`), and the screens read those, never a game's id.
- No UI text in code: strings live in `i18n/` (link preview text in `tools/pages.js`). What depends on the sport lives under `sports.<sport>`; a league's own game names under `leagues.<league>`.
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
