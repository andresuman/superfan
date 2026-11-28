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
- Every league and game has its own shareable URL (hash routing, e.g. `#/nfl/divisions`), since hosting is static.

## Home screen

- Cards for each game of the league, in difficulty order, each labeled **Rookie**, **Pro** or **All-Pro**.
- Each card shows the player's best result and medal for that game.
- All games are playable from the start.

## Run flow (current game format: "Perfect Season")

1. Tapping a game starts the run immediately. First time only: a one-line instruction ("Get every team right. One miss and it's over.").
2. Each team appears once per run, in random order.
3. Question screen: progress bar (`14/32`), running time and best result at the top; the question in the middle; 4 large stacked answer buttons at the bottom.
4. **Correct:** button turns green, next question appears in under a second.
5. **Wrong:** chosen button turns red, correct one turns green, then the end screen.
6. **End screen:**
   - Result (`14/32`, time) and whether it is a new record.
   - What was missed: the player's answer, the correct answer and the correct team's logo, with a context line built from the data: full team name, division, stadium and where it is (e.g. `New England Patriots · AFC East · Gillette Stadium, Foxborough, MA`).
   - Buttons: **Play again** (primary, large), **Other games**, **Share**.
7. Getting every team right ends the run with the gold medal screen.

Correct/wrong feedback uses color plus an icon, never color alone.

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
- **Share** produces plain text with the link, e.g. `🏈 Superfan NFL · Divisions 23/32 🥈 · 1:12`.

## Answer options

- Each question shows the correct answer plus 3 wrong options (distractors) drawn at random from the rest of the league, in random order.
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
- Team, location and stadium names always use their official English names, in both languages. Only UI text is translated.

## Tech

- Static site: HTML, CSS and JavaScript (ES modules). No framework, no build step, no backend.
- Hosted on GitHub Pages.
- Cloudflare Web Analytics counts visits anonymously, without cookies. If it fails or is blocked, the game is unaffected.
- `localStorage` for records, medals and language choice; every read and write is wrapped in try/catch, and the game works if storage is unavailable.

## Supported devices

- iPhone Safari (iOS 15+), Chrome and Samsung Internet on Android (8+), desktop Chrome.
- Screens from 320 px wide, with no horizontal scroll. At the default font size, the question and all 4 answers fit on screen without scrolling.
- Long names wrap instead of being cut. The layout works with enlarged system font sizes.
- Light enough for low-end phones and slow connections: the first load is under 300 KB, logos excluded. Logos load only when shown.
- Touch targets of at least 48 px. Taps are ignored while answer feedback is showing.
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
