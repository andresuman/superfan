# Superfan — Design

Superfan is a set of quick, free, browser-based games that help sports fans learn their league and test what they know. No login, no backend, mobile-first. NFL first; other leagues (MLB next) are added as data, not new code.

This document is the source of truth for product and gameplay decisions. Keep it current: describe how things are, not how they got here.

## Principles

- **Tap only.** Every interaction is tapping one of a few big buttons. No dragging, typing or complex gestures.
- **Fast.** A run takes from seconds to a couple of minutes. One tap from the home screen to the first question; one tap to play again.
- **Learning happens while playing.** There is no separate study area. Every mistake teaches.
- **Works for beginners and experts.** Games are ordered by difficulty but never locked.
- **No accounts.** Records and medals live in the browser (`localStorage`).
- **Mobile-first.** Primary targets: iPhone Safari and desktop Chrome.

## Structure

```
Superfan (brand)
└── League (NFL, later MLB, …)
    └── Game (Teams, Cities, Stadiums, Divisions, later other formats)
```

- One game engine shared by all leagues. A league is a data folder.
- Nothing assumes a team count. The NFL has 32 teams, MLB 30; the goal is always "all teams".
- League picker screen exists but stays hidden while only one league is available.
- Every league and game has its own URL, e.g. `/nfl/` and `/nfl/divisions/`. Each is a small static entry page with its own link preview (see Sharing) that boots the same app.

## Home screen

- Small Superfan wordmark, with the language toggle (`PT | EN`) at the top right.
- The league's games in a 2×2 grid, in difficulty order. Each card shows the game name, a level chip (**Rookie**, **Pro** or **All-Pro**) and the player's best result with its medal, or "Play ▸" if not played yet. The medal color tints the card edge.
- All games are playable from the start.
- The disclaimer sits in a small footer.

## Run flow (current game format: "Perfect Season")

1. Tapping a game starts the run immediately. First time only: a one-line instruction ("Get every team right. One miss and it's over."). A challenge link shows the challenge card first (see Sharing).
2. Each team appears once per run, in an order and with options generated from a random seed, so the same seed replays the same run.
3. **Question screen:** at the top, a thin progress bar with a tick at the player's best score (or the friend's score in a challenge), `14/32` and the running time. The question large in the middle. 4 stacked answer buttons at the bottom, at least 56 px tall.
4. **Correct:** the button fills green with ✓ and pulses; the next question slides in about 400 ms after the tap.
5. **Medal reached mid-run:** when the score hits the bronze or silver threshold, the medal pops on the progress bar. In a challenge, passing the friend's score shows "Passed!".
6. **Wrong:** the chosen button turns red with ✕ and shakes; the right one turns green with ✓. This stays on screen for about 1.2 s, so the player sees the right answer; a tap skips it. Then the end screen.
7. **End screen** (fits a 320×568 screen without scrolling):
   - Result (`14/32`, time), whether it is a new record and, in a challenge, the difference to the friend (`+4` or `−2`).
   - A card with what was missed: the player's answer, the right answer and the right team's logo, with a context line built from the data: full team name, division, stadium and where it is (e.g. `New England Patriots · AFC East · Gillette Stadium, Foxborough, MA`).
   - **Play again** and **Share** side by side, both filled, within thumb reach. **Other games** as a text link.
8. **Gold screen** (every team right): a short confetti burst, the time large, "Can you do it faster?", **Share** as the primary button and a link to the next harder game.

Correct/wrong feedback uses color plus an icon, never color alone. With reduced motion there is no pulse, shake, slide or confetti.

## Scoring, records and medals

- **Score** = number of correct answers in the run.
- **Time** = total run time. The clock runs only while a question is on screen; feedback, transitions and the end screen are not counted.
- **Best result** per game: highest score; ties are broken by lower time.
- **Medals** per game, based on the share of the league's teams answered correctly in one run:
  - Bronze: one third
  - Silver: two thirds
  - Gold: all teams
  - Thresholds are rounded down (NFL: 10, 21 and 32; MLB: 10, 20 and 30).
- Gold records show time, e.g. `32/32 · 1:48`, so experienced fans compete on speed.

## Sharing

**Share text.** Plain text with the score, a spoiler-free grid and a challenge link. The grid has rows of 8: 🟩 for each right answer, 🟥 for the miss, ⬜ for the teams not reached. Game names are translated; level names stay in English. League trademarks never appear (🏈 stands for the league).

```
🏈 Superfan · Divisions (All-Pro)
23/32 🥈 · 1:12
🟩🟩🟩🟩🟩🟩🟩🟩
🟩🟩🟩🟩🟩🟩🟩🟩
🟩🟩🟩🟩🟩🟩🟩🟥
⬜⬜⬜⬜⬜⬜⬜⬜
Beat me: andresuman.github.io/superfan/nfl/divisions/#c=23.72.k9f2
```

- Portuguese: `🏈 Superfan · Divisões (All-Pro)` and `Duvido você bater:`.
- Gold adds a line: "Perfect season! ⚡" / "Temporada perfeita! ⚡".
- Answering a challenge, the first line after the title answers the friend: "Beat your 23 with 27 😤" / "Bati seus 23 com 27 😤" (or "Couldn't beat your 23 😅" / "Não bati seus 23 😅").

**How it is shared.** The Share button opens the device share sheet with the text, link included in the text. Where that is not available, the text is copied and a "Copied!" toast shows. Closing the share sheet does nothing.

**Challenge link.** The link carries the score, the time in seconds and the run's seed: `#c=<score>.<seconds>.<seed>`. Opening it:
- Shows a challenge card before the first question: "A friend scored 23/32 🥈 in 1:12. Beat it." with a single **Start** button.
- Replays exactly the same run, so the comparison is fair.
- Shows the friend's score as the tick on the progress bar, "Passed!" when beating it and the difference on the end screen.
- An invalid link is ignored and the game starts normally.

**Link previews.** Each game's entry page has its own title, description and preview image (1200×630), so WhatsApp, iMessage and X show which game was shared.

## Answer options

- Each question shows the correct answer plus 3 wrong options (distractors) drawn at random from the rest of the league, in random order.
- Divisions: at least one wrong option is from the team's own conference, so knowing only the conference is not enough.
- There is never more than one correct answer among the options, and no option appears twice.

## Games (NFL MVP)

All four are generated from the same league data.

### 1. Teams — Rookie
- **Question:** the team's location plus its color strip (e.g. "Baltimore" + purple/black).
- **Options:** 4 team names.
- Colors disambiguate locations with two teams (New York, Los Angeles).

### 2. Cities — Rookie
- **Question:** team name.
- **Options:** 4 locations.
- The answer is the location the team represents (a city, state or region, e.g. `Baltimore`, `Carolina`, `New England`); the context line shows where the stadium actually is (e.g. Patriots play in Foxborough; Giants and Jets play in New Jersey).

### 3. Stadiums — Pro
- **Question:** stadium name.
- **Options:** 4 teams.
- For shared stadiums, only one of the sharing teams can appear among the options, so there is never more than one correct answer.

### 4. Divisions — All-Pro
- **Question:** team name.
- **Options:** 4 divisions.
- The end screen shows the whole division with its 4 teams.

## Data

One file per league: `leagues/<league>/teams.json`, plus `leagues/<league>/league.json` for league-level structure (conferences, divisions, display name, emoji).

Each team entry:

| Field | Notes |
|---|---|
| `id` | Short stable key, e.g. `bal` |
| `name` | Team name, e.g. `Ravens` |
| `location` | Place the team represents: city, state or region (e.g. `Baltimore`, `New England`) |
| `conference` | Conference / league side |
| `division` | Division name |
| `stadium` | Current stadium name |
| `stadiumCity` | City where the stadium is |
| `stadiumState` | State or province where the stadium is, abbreviated (e.g. `MA`) |
| `sharedStadiumWith` | Team `id`, if the stadium is shared |
| `colors` | Main colors as hex values, in order (at least 2) |
| `logo` | Logo file name (optional) |

Stadium names and team details change. Review the data against official team and league sources at least once per season.

## Logos

- Logos appear only in answer feedback, to identify the correct team. Never in the Superfan brand, icon or promotion.
- Logo files live in their own folder (`assets/logos/<league>/`), separate from code and data, so they can be removed on request without affecting anything else.
- The game must work without logos: if an image is missing, show a circle with the team's colors and abbreviation.
- The disclaimer is visible in the footer of every screen, not only in the README.
- The project is free and non-commercial. Adding ads, sponsorship or paid features requires revisiting the use of logos first.

## Languages

- Code, data keys, README and this document are in English.
- The game UI is available in Portuguese and English. Default comes from the device language (`pt*` → Portuguese, otherwise English), with a manual toggle.
- All UI strings live in one file per language.
- Team, location and stadium names always use their official English names, in both languages. Only UI text is translated, and level names (Rookie, Pro, All-Pro) stay in English.

## Look and feel

- Light theme only. Warm off-white background (`#F7F5F0`), near-black text (`#15171A`) and one navy accent (`#1B2A6B`), kept apart from the feedback colors: green `#1E9E5A` and red `#D63B3B`. Medals: gold `#C9962B`, silver `#9AA3AE`, bronze `#B0703A`.
- The system font for text. Scores, time and headings use a condensed display font (Barlow Condensed Bold, Latin subset with Portuguese accents, self-hosted). Numbers that change use tabular figures, so they don't jump.
- **Teams color strip:** a wide band like a jersey sleeve, about 88 px tall with rounded corners, primary color on about 65% and secondary on 35%, split by a thin white stripe, with a faint outline so light colors hold on the background. The location is written above the band, never on it.

## Tech

- Static site: HTML, CSS and JavaScript (ES modules). No framework, no build step, no backend.
- Hosted on GitHub Pages.
- Cloudflare Web Analytics counts visits anonymously, without cookies. If it fails or is blocked, the game is unaffected.
- `localStorage` for records, medals and language choice; every read and write is wrapped in try/catch, and the game works if storage is unavailable.

## Supported devices

- iPhone Safari (iOS 15+), Chrome and Samsung Internet on Android (8+), desktop Chrome.
- Screens from 320 px wide, with no horizontal scroll. At the default font size, the question and all 4 answers fit on screen without scrolling.
- Long names wrap instead of being cut. The layout works with enlarged system font sizes.
- Light enough for low-end phones and slow connections: the first load is under 300 KB, logos and preview images excluded. Logos load only when shown.
- Touch targets of at least 48 px. Answer taps are ignored while feedback is showing.
- Animations are short, and there are none when the device asks for reduced motion.

## Disclaimer (README and game footer)

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

Avoid league trademarks in the product name and promotion (e.g. "NFL", "Gameday", "RedZone", "Super Bowl").

## Out of MVP

- Daily challenge (same run for everyone)
- Difficulty ramp inside a run (e.g. distractors from the same conference in the second half)
- Rules and referee signals quiz
- Map game (tap where the team plays)
- Timeline games (Super Bowl winners, founding years)
- Connections-style division grouping
- Hall of Fame players → team
- Other leagues (MLB first)
- Online leaderboards and accounts
