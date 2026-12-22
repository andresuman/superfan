# Superfan — Design

Superfan is a set of quick, free, browser-based games that help sports fans learn their league and test what they know. One mode, Which team fits you?, is an affinity test of personality and taste: ten questions land on the team that fits. Any fan can play it without feeling pushed to switch teams, and whoever has no team yet leaves with a place to start. No login, no backend, mobile-first. Four sports today, football (NFL), baseball (MLB), basketball (NBA) and hockey (NHL), with the same six games and the same finder; a league is added as data, not new code (README, "Adding a league").

This document is the source of truth for product and gameplay decisions. Keep it current: describe how things are, not how they got here.

## Principles

- **Tap only.** Every interaction is tapping one of a few big buttons. No dragging, typing or complex gestures.
- **Fast.** A run takes from seconds to a couple of minutes. One tap from the home screen to the first question; one tap to play again.
- **Learning happens while playing.** There is no separate study area. Every mistake teaches.
- **Works for beginners and experts.** Every game shows its level (Easy, Medium, Hard), and none is locked.
- **No accounts.** Records, medals and the last finder match live in the browser (`localStorage`).
- **Mobile-first.** Primary targets: iPhone Safari and desktop Chrome.

## Structure

```
Superfan (brand)
└── League (NFL, MLB, NBA, NHL, …)
    └── Game (Teams, Cities, Stadiums, Conferences, Divisions, Draft, Which team fits you?)
```

- One game engine shared by all leagues. A league is a data folder. Which team fits you? is the exception that proves it: its questions are one league's data (`leagues/<league>/finder.json`, with the words under `leagues.<league>.finder` in the language files), so only a league with that data has it. A league lists its games (`games` in `league.json`), so it can start with only the finder: its home is then the banner alone, with no "Challenges" label, and the finder's landing links to "Home" / "Início" instead of "See all challenges". Every league has it today, each with its own ten questions; the screens, the banner and the result card are the same.
- Nothing assumes a team count. The NFL and the NHL have 32 teams, MLB and the NBA 30; the goal is always "all teams".
- The site's root is a start page where the player picks a sport (see Start page); each sport leads to its league's home.
- The sport sets the words: "futebol americano" / "football", "beisebol" / "baseball", "basquete" / "basketball" and "hóquei" / "hockey" (the Portuguese spelling, as Brazilian media writes it; game terms like pitcher stay in English).
- Every league and game has its own URL, e.g. `/nfl/` and `/nfl/divisions/`. Each is a small static entry page with its own link preview (see Sharing) that boots the same app.

## Start page

- The Superfan wordmark with the language toggle, then "Pick your sport" / "Escolha seu esporte" and one white card per sport, with the sport's icon (in ink, so no sport takes the brand's color) and name, and a small caret: "Football" / "Futebol americano", "Baseball" / "Beisebol", "Basketball" / "Basquete" and "Hockey" / "Hóquei". Sport names only: never a league's name or logo.
- Each card opens its league's home. The footer and about panel are the same as on the home.
- Its link preview is bilingual too: "Pick your sport · Escolha seu esporte", with a card per sport.
- An unknown address (a league that does not exist) lands here.

## Home screen

It should feel like a game hub, not an app menu.

- Superfan wordmark, with the language toggle (`PT | EN` in that fixed order, plain text, the current language in bold) at the top right.
- A headline starting with the league's sport icon (in ink; it comes from `league.json`), naming just the sport: "Football" / "Futebol americano", "Baseball" / "Beisebol", "Basketball" / "Basquete", "Hockey" / "Hóquei". It does not say "challenge": the finder banner is not one, so the headline must not frame everything under it as a challenge. The sport stays in the words too: the icon is not read by screen readers and "football" alone is ambiguous outside the US. The Superfan wordmark itself stays sport-neutral.
- The league's games as colored tiles, two per row, in difficulty order: Teams and Cities (Easy), Stadiums and Conferences (Medium), Divisions and Draft (Hard), under a small "Challenges" / "Desafios" section label. The tiles grow with the screen up to a limit, so tall screens get compact game cards rather than tall posters; any free space goes above the footer. Each tile has:
  - the level, in condensed capitals plus three drawn dots: **EASY ●○○**, **MEDIUM ●●○**, **HARD ●●●**;
  - the game's icon, large and faded in the background (only once: no second small icon);
  - the game name;
  - a white pill with the best result: medal and score (`🥈 18/32`), plus the time on gold (`🥇 32/32 1:48`), or the best score with no medal (`Best 7/32` / `Recorde 7/32`), or "Play" with a caret icon if never played. Each tile tells its own progress, so there is no separate medal summary;
  - a small "NEW" tag in the top right corner (clear of the level and the pill), until the game's first finished run (even a 0, which is never saved as a best).
- Tiles are a flat game color with 12 px corners and a light warm shadow.
- Tiles pop in one after the other when the screen opens and press in when tapped.
- All games are playable from the start.
- Above the "Challenges" label, on every league's home, the finder banner (no label of its own: it explains itself): a full-width bar in the mode's color with its name on one line (its size follows the screen width) and, like a tile, a white pill: "Find out ▸" / "Descobrir ▸" until a first result, then the last match ("Titans · 80%"; the team's short name, no logo), with the mode's pennant as a ghost icon like the tiles'. It is not a tile: no level, no NEW tag, no explaining line. It is the one entry that asks for no knowledge, open to a beginner and to any fan, so it sits before the challenges; the home stays otherwise clean.
- On the headline's line, at the right, a "Sports ▸" / "Esportes ▸" pill that opens the start page: beside the sport's name, the thing it changes. It is the tiles' pill (display font, caret), on the light page: an outline and a light shadow keep it visible, in ink, since the home belongs to no game; small, so the headline keeps its one line. The label stays generic, so it holds as sports are added. The wordmark goes one level up: from here to the start page, and from a challenge or finder landing screen to the league's home.
- A small footer: "Fan project, not affiliated with any league or team" and, below it, "by @andresuman" and small Instagram and GitHub icons, with equal gaps and no separators. The name opens the about panel (the full disclaimer, the removal contact and Instagram and GitHub buttons); the icons go straight to the maintainer's Instagram and to the project's GitHub repository. The icons are muted, never in brand colors.
- No team logos on the home screen.

## Run flow (question games: "Sudden death")

Teams, Cities, Stadiums, Divisions and Draft are question games. Conferences is a board game (see Board flow); the end screen, scoring and sharing are the same for both.

1. Tapping a game starts the run immediately; there is no instruction text, the game explains itself (the medal marks are on the bar, a miss ends the run). A challenge link shows the challenge screen first (see Sharing).
2. Each team appears once per run, in an order and with options generated from a random seed, so the same seed replays the same run.
3. **Question screen:**
   - At the top: an ✕ icon that quits the run at any time (nothing is saved, the player goes home; leaving a run replaces it in the browser history, so the back gesture never lands in a run and starts a new one), `14/32`, the running time, and a progress bar filled in the game's color, with the medal marks (🥉, 🥈, 🥇, 16 px) below it, dimmed until reached, a small tick inside the track at the bronze and silver thresholds in the medal's color (gold has no tick — the end of the bar is gold, so its emoji sits flush with the end), and a black tick, centered on the bar, at the player's best score (or the friend's score in a challenge).
   - Right above the answers: a short question line ("Which team?") that stays put for the whole run, then the question, large, in a subject area with a fixed height per game so the answers never move. Question and answers sit together near the thumb; free space goes above them. A team logo in the question (Cities, Divisions) grows with the screen, from 56 to 96 px.
   - At the bottom: 4 stacked answer buttons, at least 56 px tall. In Draft the answers are team logos in a 2×2 grid, with no names (screen readers hear each team's full name).
4. **Correct:** the button fills green with ✓ and pulses; about 400 ms after the tap only the subject and the answers slide in — the question line stays where it is.
5. **Medal reached mid-run:** when the score hits the bronze or silver threshold, the mark on the bar lights up and pulses (doubling in size), the score flashes in the medal's color, and the medal is announced to screen readers with the next question. The bar grows with each right answer. In a challenge, passing the friend's score pulses the tick on the bar. Nothing written appears over the question mid-run.
6. **Wrong:** the chosen button turns red with ✕ and shakes; the right one turns green with ✓. A logo answer keeps its logo visible: the card gets a light green or red tint, a colored border and a round ✓ or ✕ badge. This stays on screen for about 1.2 s, so the player sees the right answer; a tap skips it. Then the end screen.
7. **End screen** (fits a 320×568 screen without scrolling, content centered on taller screens):
   - A short reaction headline. In a challenge it reacts to the friend's score: "You beat it!" / "Superou!", "Won on time!" / "Ganhou no tempo!", "So close!" / "Quase!" (1 or 2 short, or a tie lost on time), "Not this time" / "Não foi dessa vez". Otherwise it reacts to the medal ladder (e.g. "So close to silver!" / "Quase prata!").
   - Result (`19/32`, counting up from 0), medal and time (no time when the score is 0), whether it is a new best ("New best!" / "Novo recorde!"; when the medal-ladder headline would be "Warming up!" or "Don't give up!", a new best becomes the headline instead) and, in a challenge, the difference to the friend (`+4 vs your friend` / `+4 vs desafiante`; on the same score, the faster time wins and the chip shows both times, e.g. "Tie · 1:05 vs 1:12" / "Empate · 1:05 × 1:12", the headline saying who won; on the gold screen, which has no headline, the chip says it: "Won on time · 0:56 vs 1:35" / "Ganhou no tempo · 0:56 × 1:35"; the same score in the same second does not beat the friend).
   - A card with what was missed (Conferences has its own, see Board flow): the player's answer (red, semibold, with ✕) and the right answer (bold, with ✓), with no labels on screen (screen readers hear "Your answer" / "Right answer"), the right team's logo, with a context line built from the data: full team name, division, stadium and where it is (e.g. `New England Patriots · AFC East · Gillette Stadium, Foxborough, MA`; an NBA division takes the word there, "Southeast Division" / "Divisão Sudeste", since "Sudeste" alone reads as a region of Brazil).
   - At the bottom, near the thumb (the result and the card are centered in the space above), the same three actions on every end screen: the main one alone and full width, filled in the game color, and the other two side by side below it, outlined: **Again** (filled), then **Challenge** and **Home** / **Início** (back to the league's games). Home is always the last button. There is no link to another game: the home lists them all, with their medals.
   - The time and medal line uses the display font, and "New best!" is a gold chip with a trophy icon.
   - In a challenge, the Again button replays the same run against the same friend's score (a fresh run starts from the home screen). It reads **Rematch** / **Revanche** after a loss (a tie lost on time included), and **Again** / **De novo** after a win: a revenge is for the one who lost.
8. **Gold screen** (every team right): the 🥇 medal on a soft gold glow, with a burst of gold, game-color and white confetti behind it that then falls away, "You're a Superfan!" / "Você é Superfan!", "Perfect score: 32/32" / "Gabaritou: 32/32", the time large with a "New best!" / "Novo recorde!" chip when it is one, "Can you do it faster?", and the same three actions at the bottom, with **Challenge** as the main one (a perfect run is the moment to share), then **Again** (to beat the time) and **Home** side by side.

Correct/wrong feedback uses color plus an icon, never color alone.

## Board flow (Conferences)

Still tap only and sudden death, but the player builds the league's divisions instead of answering questions.

1. Tapping the game starts the run on the first board: the 16 logos of the first conference (AFC), in a 4-column grid in a seeded order, then the second (NFC). At the top: the board label ("AFC · 1 of 2" / "AFC · 1 de 2", in the display font and the game color) and the prompt. The division rows build up right above the grid, so a logo flies a short way; free space goes to the top.
2. **Free tap.** With no division open, any team is right: its logo flies up into a new row titled with its division ("AFC East" / "AFC Leste"), with 3 empty slots, and that row is the open one (outlined in the game color). Prompt: "Pick any team" / "Escolha um time" on a new board, "Pick another team" / "Escolha outro time" after a division is done.
3. **Filling a division.** Prompt: "Who else is in the AFC East?" / "Quem mais é da AFC Leste?". Each right tap flies the logo into the next slot; landing there is the feedback, with no extra ring. When the row is full it turns into a band in the game color, and the next tap is free again.
4. **Logos never move in the grid.** A placed logo leaves an empty, dashed cell, so a tap always lands where the player aimed.
5. **The last division completes itself**: when only one division is left on a board, there is nothing left to choose, so its logos fly into a new band on their own and count for the score.
6. **Next board, straight through.** No text card: the finished board's 4 bands stay about 0.8 s with a short pulse (the prompt clears), then the second grid rises in and the board label changes to "NFC · 2 of 2" / "NFC · 2 de 2" with a pulse. The new grid ignores taps for 0.3 s, so a finger still tapping fast cannot hit it by accident. The clock is paused from the last tap until the new grid takes taps.
7. **Wrong:** the tapped logo turns red with ✕ and shakes; the teams still missing from the open division get a green border and ✓. This stays for about 1.2 s (a tap skips it), then the end screen.
8. The end screen is the same as for question games. Its card shows the tapped team with its real division ("✕ Chiefs · AFC West" / "AFC Oeste") and the whole open division ("✓ AFC South: Texans · Colts · Jaguars · Titans"), with the tapped team's logo.
9. Everything fits a 320×568 screen without scrolling at the busiest moment (two bands, the open row and the full grid); the grid sits at the bottom, near the thumb. With reduced motion there is no pulse, shake, slide or confetti.

## Which team fits you?

An affinity quiz of personality and taste, not a knowledge game, and not a push to root for anyone: no right answers, no score, no record, no medal. It exists in every league, each with its own ten questions and scoring matrix, and is entered from the home banner or a shared link. Everything below is the same in all, except where a league is named.

- The landing screen wears the challenge screens' shape: the mode's blue pennant icon, title and one-line rule, with no box ("Your personality and taste will tell." / "Seu jeito e seus gostos dizem qual.", the answer to the title, with no count of questions), one button ("Find out" / "Descobrir", the home banner's words), and the link to all challenges. No prose explaining it. A shared result link shows "My match" ("Meu match"), the sender's team logo straight on the light background (no white plate: that is only for the result card's team-colored background) and name, where the score would be, with "And yours?" where "You in?" would be. The home banner already says what it is, so it links with `#play` and lands straight on the first question; only a direct or shared result link sees the landing screen. The language selector lives only on that landing, as on the challenge screens: questions, suspense and result carry no top bar, since switching language re-renders the screen and would wipe the answers, and, like a challenge run and its end screen, no footer.
- Ten questions, one per screen, in a fixed order that opens with the most personal one. As in a challenge, the question sits right over the options and the options sit at the bottom, near the thumb. Each option carries an emoji, the same one for the same answer in every league, except the color question, whose options are color swatches in rainbow order. Options shuffle every play, so position never steers the answer; the color question keeps its rainbow order, and the fanbase question keeps its two poles first with "Either way works for me" / "Pra mim, tanto faz" last, as the way out.
- Tapping an option marks it (also as pressed, for screen readers), pulses briefly and advances on its own; a discreet back link below the options returns to the previous question in the same option order, and the same ✕ as the challenges, top left, quits to the league home (replacing the run in history). Back and quit never share the bar: they are opposite actions. The progress bar is blue with only "3/10" beside it: no encouragement text. It fills with answered questions (it starts empty on the first) and carries the same progressbar semantics as the challenges. Going back re-shows the saved answer marked.
- Nothing names a player, and nothing depends on a team's current moment: questions and scoring describe what a team is (its city, its fans, its history), so the quiz does not expire in an offseason. A recent era that won titles counts as what a team is (Kansas City's run); one player's or one coach's moment does not earn a strong fit. Every team stays reachable (answering as its fan lands on it), and the teams with the largest fanbases in Brazil, where most players are (where no Brazilian ranking exists, as in baseball, the largest worldwide; in basketball, the Lakers, Bulls, Warriors and Celtics), sit at or above an even share of all answer combinations. A color weighs at most a medium fit: it should never outvote personality. Options never show team logos or color pairs, which would let a player pick a team instead of answering.
- A short suspense ("Your match is…" / "Seu match é…" pulsing softly, about a second; shorter with reduced motion), then the result card in the team's color, clean: no kicker, the logo on a snug white plate (some logos are the card's own color), the team name, the percent alone and large (only the winner gets one; no "match" suffix, the card already says it), the fan profile as a pill seal with no label, the three answers that counted most as checked reasons, each in the option's own words, as the player just tapped it, and, in football only, "In the stands: …" ("Na arquibancada: …") with the fanbase's real nickname or its best-known chant (Bills Mafia, Who Dey, Skol, Vikings!), discreet at the card's foot, under a fine line; a team's own nickname (Monsters of the Midway, America's Team) is not the fanbase's. Baseball fanbases have no such settled nickname, nor do all of basketball's, so those cards have no fanbase line at all: the card is logo, name, percent, profile and reasons, and nothing is invented to fill the space. A team color too bright for white small text darkens a shade on this card only, until it clears readable contrast; challenge colors never change.
- Right below the card, the Share button, while the impulse lasts; then the next two teams under "These also fit you", plain logo-and-name lines with no button styling and no percent (only the winner is a destination), then a closed "Why this match?" expander, drawn as a tappable block like the quiz options (white, bordered, the chevron in the mode's color: right when closed, turned down when open) with "See the answers that fit" / "Veja as respostas que combinaram" under the title, promising only what it holds; it opens inside the same block, under a thin line: the answers that fit, grouped (Strong fit, Some fit, only the groups that have answers, with counts), no bars and never a number, since a bar proportional to internal points would fake a precision the words deliberately avoid. Answers that did not fit are not listed: with some 30 teams the winner typically misses three to five of ten answers, so the percent is a friendly affinity score, not a share of answers, and a list of misses would argue with it. The full scoring matrix is in the public repository for whoever wants to audit it.
- The percent says how close the answers are to the winner's ideal fan: 60 plus 39 times the points over the most that team can get. It means the same in every league, answering everything as a team's fan gives 99%, most people land between 80% and 95%, and it is never 100%.
- The fan profile (the pill seal: "Always there" / "Sempre presente") comes from the answer that counted most among the profile questions. Portuguese copy is gender-neutral and never uses a word that belongs to a Brazilian club's fanbase.
- Sharing sends the result card as an image drawn on the device (1080×1920, for stories, since the image travels alone when forwarded: four groups with the same air between them, all inside the story-safe band: "My match" / "Meu match", the sender introducing the team; identity (logo on its plate, name, percent, profile seal); why it fits (the reasons, one block, centered, its lines aligned left, and in football the fanbase right under them, as one more fact about the team); then the mode's question, "Which team fits you?" / "Que time combina com você?", asked of whoever sees the image as the invitation to play, with the signature, the wordmark as on the site (FAN on its tilted yellow tag) and the site address) with the share text, where the device can share files; otherwise the text alone, through the same share-or-copy path as the challenges. The text has the challenges' shape: the league's emoji, then the team and the match percent, never the league's name ("⚾ My Superfan match: Baltimore Orioles, 86%! And yours?" / "⚾ Meu match no Superfan: Baltimore Orioles, 86%! E o seu?"; it keeps the word "match", because the text travels alone), and the link on its own line. The link is the team's own entry page (`/<league>/find-your-team/<team>/`), whose preview names that team first ("Baltimore Orioles · Which team fits you? · Que time combina com você?") and whose description is the match alone, short, since a messenger shows about two lines of it: "Whoever sent this matched with the Baltimore Orioles. And yours?" / "O match de quem te mandou foi o Baltimore Orioles. E o seu?"; never the league's name, as on every preview, so a forwarded message shows where the sender landed; opening it shows the landing screen with the sender's team, never a score to beat.
- Preview image: the mode's own, in the game previews' layout and on its color, with "Which team fits you?" large and "Que time combina com você?" below; the team pages share it, since logos never appear in previews.

## Scoring, records and medals

- **Score** = number of correct answers in the run (in Conferences, teams placed, including a division that completes itself).
- **Time** = total run time. The clock runs only while a question (or a board) waits for the player: it starts once the answers have slid in, so a player with reduced motion (no slide) gets no head start; feedback, transitions and the end screen are not counted.
- **Best result** per game: highest score; ties are broken by lower time.
- **Medals** per game, based on the share of the league's teams answered correctly in one run:
  - Bronze: one third
  - Silver: two thirds
  - Gold: all teams
  - Thresholds are rounded down (NFL and NHL: 10, 21 and 32; MLB and NBA: 10, 20 and 30).
- Gold records show time, e.g. `🥇 32/32 1:48` on the home tile, so experienced fans compete on speed.

## Sharing

**Share text.** One sentence, like a person talking, then the challenge link alone on the next line (messaging apps build the preview from it). It names the challenge and Superfan, because messages get forwarded; it never names the league (🏈 stands for it). The time appears only with a perfect score. A 0 uses the normal sentence.

```
🏈 Fiz 19/32 🥉 no Desafio das Divisões do Superfan. Consegue me superar?
https://andresuman.github.io/superfan/nfl/divisions/#c=19.58.k9f2
```

| Case | English | Portuguese |
|---|---|---|
| Result | I got 19/32 🥉 in the Divisions Challenge on Superfan. Can you beat me? | Fiz 19/32 🥉 no Desafio das Divisões do Superfan. Consegue me superar? |
| Perfect | Perfect score in the Divisions Challenge on Superfan: 32/32 🥇 in 1:48. Can you do it faster? | Gabaritei o Desafio das Divisões do Superfan: 32/32 🥇 em 1:48. Consegue mais rápido? |
| Beat a challenge | I beat your 23 in the Divisions Challenge on Superfan: I got 27/32 🥈. Your turn! | Bati seus 23 acertos no Desafio das Divisões do Superfan: fiz 27/32 🥈. Sua vez! |
| Beat it with a perfect score | I beat your 23 in the Divisions Challenge on Superfan: perfect 32/32 🥇 in 1:48. Your turn! | Bati seus 23 acertos no Desafio das Divisões do Superfan: gabaritei 32/32 🥇 em 1:48. Sua vez! |
| Lost a challenge | I got 21/32 🥈 in the Divisions Challenge on Superfan and couldn't beat your 23. Rematch? | Fiz 21/32 🥈 no Desafio das Divisões do Superfan e não bati seus 23 acertos. Revanche? |
| Tie, won on time | Tied your 23 in the Divisions Challenge on Superfan and won on time. Your turn! | Empatei com seus 23 acertos no Desafio das Divisões do Superfan e ganhei no tempo. Sua vez! |
| Tie, lost on time | Tied your 23 in the Divisions Challenge on Superfan but lost on time. Rematch? | Empatei com seus 23 acertos no Desafio das Divisões do Superfan, mas perdi no tempo. Revanche? |
| Both perfect, won on time | Perfect score in the Divisions Challenge on Superfan: 32/32 🥇 in 0:56, faster than your 1:35. Your turn! | Gabaritei o Desafio das Divisões do Superfan: 32/32 🥇 em 0:56, mais rápido que seus 1:35. Sua vez! |
| Both perfect, lost on time | Perfect score in the Divisions Challenge on Superfan: 32/32 🥇 in 1:40, but your 1:35 was faster. Rematch? | Gabaritei o Desafio das Divisões do Superfan: 32/32 🥇 em 1:40, mas seus 1:35 foram mais rápidos. Revanche? |

**How it is shared.** The **Challenge** button opens the device share sheet with the text, link included in the text. Where that is not available, the text is copied and a "Copied! Paste it in a chat." / "Copiado! Cole na conversa." toast shows above the buttons. If copying fails too, a "Couldn't share. Try again." / "Não deu pra compartilhar. Tente de novo." toast shows instead. Closing the share sheet does nothing.

**Challenge link.** The link carries the score, the time in seconds and the run's seed: `#c=<score>.<seconds>.<seed>`. Opening it:
- Shows a challenge screen before the first question, in the app's light look like every other screen: the game's presentation on top, straight on the background, with no box, so the button is the only filled block (the icon in the game's color, challenge name "Divisions Challenge" / "Desafio das Divisões" and the game's one-line description, as on the home tiles, so it matches the link preview), "Score to beat" / "Marca a bater" ("Time to beat" / "Tempo a bater" when the friend's score is perfect, since it can only be beaten on time), the friend's score on one line with its medal (`🥈 21/32`; the time only on a perfect score, `🥇 32/32 in 1:48` / `em 1:48`), "You in?" / "Topa?", a **I'm in** / **Bora!** button in the game's color and a "See all challenges" / "Ver todos os desafios" link to the home.
- Replays exactly the same run, so the comparison is fair.
- Shows the friend's score as the tick on the progress bar, which pulses when the player passes it, and the difference on the end screen.
- An invalid link (including a time above 99:59) is ignored and the game starts normally.

**Link previews.** Each game's entry page has its own title, description and preview image (1200×630), so WhatsApp, iMessage and X show which challenge was shared. A preview is fixed (it cannot follow the receiver's language), so it is bilingual with English leading: "Divisions Challenge" large, "Desafio das Divisões" below and "Football quiz · Quiz de futebol americano" with the football icon, on the game's color, with the wordmark and a "Free · Grátis" tag at the top. A league home's preview shows the home in its order (the finder banner on top, then the six tiles, no logos) beside the wordmark, the sport in both languages and the same tag. Messaging apps cache previews per page for a while.

## Answer options

- Each question shows the correct answer plus 3 wrong options (distractors) drawn at random from the rest of the league, in random order.
- Cities: a whole state is never a wrong option for a team that plays in it (`region` in the data).
- Divisions: at least one wrong option is from the team's own conference, so knowing only the conference is not enough.
- Draft: the wrong options are any other teams, so the team a player became famous with elsewhere can appear as a wrong option (e.g. Packers for Brett Favre).
- There is never more than one correct answer among the options, and no option appears twice.

## Games

All six are generated from the same league data. Each is a "challenge" with a one-line description, shown on the challenge screen and in its link preview; the home tiles use the short names.

### 1. Teams — Easy
- **Name:** Teams Challenge / Desafio dos Times. **Description:** "Name the team from its city and colors." / "Acerte o time pela cidade e pelas cores."
- **Question:** the team's location plus its colors as jersey stripes (e.g. "Baltimore" + purple/black).
- **Options:** 4 team names.
- Colors disambiguate locations with two teams (New York, Los Angeles).

### 2. Cities — Easy
- **Name:** Cities Challenge / Desafio das Cidades. **Description:** "Name where each team is from." / "Acerte de onde é cada time."
- **Question:** team name.
- **Options:** 4 locations.
- The team's logo sits above its name; the name stays the question. Some logos hint at the answer (e.g. a city's initials); that is accepted in this easy game, since it also teaches the logos.
- The answer is the location the team represents (a city, state or region, e.g. `Baltimore`, `Carolina`, `New England`); the context line shows where the stadium actually is (e.g. Patriots play in Foxborough; Giants and Jets play in New Jersey).
- A place that contains the answer is never offered as a wrong option: no "Texas" for the Astros, no "New York" for the Nets (Brooklyn), no "Golden State" for the Lakers.
- The Athletics' official name has no place since they left Oakland; their answer is "Sacramento", where they play until their move to Las Vegas.

### 3. Stadiums — Medium
- **Name:** Stadiums Challenge / Desafio dos Estádios (in the MLB, in English: **Ballparks**, Ballparks Challenge, "Name the team that plays in each ballpark."; in the NBA and the NHL **Arenas** in both languages, Arenas Challenge / Desafio das Arenas, "Name the team that plays in each arena." / "Acerte quem joga em cada arena."). **Description:** "Name the team that plays in each stadium." / "Acerte quem joga em cada estádio."
- **Question:** "Who plays here?" / "Quem joga aqui?" and the stadium name.
- **Options:** 4 teams.
- For shared stadiums, only one of the sharing teams can appear among the options, so there is never more than one correct answer.

### 4. Divisions — Hard
- **Name:** Divisions Challenge / Desafio das Divisões. **Description:** "Name each team's division." / "Acerte a divisão de cada time."
- **Question:** team name.
- **Options:** 4 divisions.
- The team's logo sits above its name, as in Cities; the name stays the question.
- The end screen lists the division's teams in alphabetical order (the ✓ line already names the division, so the context line leaves it out).

### 5. Conferences — Medium
- **Name:** Conferences Challenge / Desafio das Conferências. In the MLB, where the two conferences are the leagues (AL and NL): **Leagues** / **Ligas**, Leagues Challenge / Desafio das Ligas; the board label names the league in full ("American League · 1 of 2" / "Liga Americana · 1 de 2"), while the rows keep the short division names ("AL East" / "AL Leste"). **Description:** "Sort the teams into their divisions." / "Monte as divisões com os times."
- A board game: one board per conference, the player builds its divisions from the logos (see Board flow).
- The divisions come from the data, so a league with another number of conferences or divisions works the same: the MLB and the NBA have two boards of 15 logos, each with three divisions of 5; the NHL has two boards of 16, each with two divisions of 8. In a division of more than five the name goes on top of its logos instead of beside them, so the logos stay readable at 320 px. In the NBA and the NHL the board label is the full conference ("Eastern Conference" / "Conferência Leste"), and since its division names don't carry the conference, the Portuguese prompt adds the word: "Who else is in the Atlantic?" / "Quem mais é da Divisão do Atlântico?" (and "do Pacífico", but "Divisão Sudeste" and "Divisão Metropolitana", as Brazilian media says them).

### 6. Draft — Hard
- **Name:** Draft Challenge / Desafio do Draft. **Description:** "Name the team that drafted each star." / "Acerte quem draftou cada craque."
- **Question:** "Who drafted him?" / "Quem draftou?", the player's name, and below it the position, year and overall pick: `QB · 2000 · No. 199 overall` / `QB · 2000 · 199ª escolha geral`, kept on one line. The overall pick only, no round. The position is the one the player is known for (his career position, not always the one he was drafted at), with pitchers as `P`.
- **Options:** 4 team logos in a 2×2 grid.
- One player per team (each team once per run, as in the other games), from the `draft` field in the data. The list follows three rules: the team drafted him under its current name and city (so the answer is always the team as the app shows it, with no relocations or renames); the team that picked him kept him (a team that traded up to make the pick counts; a player picked and traded away the same day, like Eli Manning, does not); he is well known, mixing legends and current players. No trivia text: only the player, position, year and pick.
- In the NBA, stars traded right after the pick are out by the same rules (Kobe Bryant, Dirk Nowitzki, Luka Dončić, Trae Young). The Nets have no well-known pick since Brooklyn, so theirs is Brook Lopez, drafted as the New Jersey Nets.
- In the NHL, the same nickname rule covers Ryan Getzlaf, drafted as the Mighty Ducks of Anaheim, and Tij Iginla, drafted by the Utah Hockey Club before it became the Mammoth: Utah has only drafted since 2024, so its pick is its first ever. Wayne Gretzky was never drafted. Nick Suzuki, Vegas's best-known pick, was traded before he ever played for the team, so its player is Pavel Dorofeyev.
- In the MLB, two teams have no well-known player drafted under today's name and city, so the rule is the team's nickname instead: Athletics (Nick Kurtz, drafted as the Oakland Athletics), Marlins (Christian Yelich, as the Florida Marlins). The answer is today's team; the end line names the team that made the pick (`draft.team`). Many baseball stars were never drafted (international signings), so the MLB list mixes legends and current players among those who were.
- The end screen's context line: `Brett Favre · QB · Atlanta Falcons · 1991, No. 33 overall` / `1991, 33ª escolha geral`.

## Data

`leagues/index.json` lists the leagues on the start page, in order, with their sport and icon. One file per league: `leagues/<league>/teams.json`, plus `leagues/<league>/league.json` for league-level structure (`games`, conferences, divisions, display name, emoji, sport and sport icon, and `gameIcons` when a game's icon differs in that sport: the MLB's Teams tile is a baseball cap, the NBA's a basketball jersey, the NHL's an ice skate). The sport sets the words that name it (the home headline, link previews); a league can also give a game its own name in the UI language files (`leagues.<league>.games` / `.gameTitles`), when the league calls the thing differently.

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
| `colors` | Main colors as hex values, in order (at least 2): the first is the color the team is best known by (e.g. black for the Steelers and Saints) |
| `fullName` | The full name when it is not place and name (optional; the Athletics, whose official name has no place) |
| `region` | The state's abbreviation when `location` contains other teams' places (optional; e.g. Texas: `TX`, New York for the Nets: `NY`). Cities never offers it as a wrong option for a team that plays in that state |
| `logo` | Logo file name (optional) |
| `logoScale` | How much to enlarge the logo so it looks as big as the others (optional, up to 1.3): a wide logo fills less of its square file than a round one |
| `draft` | For the Draft game: `player`, `position` (abbreviation, e.g. `QB`), `year` and overall `pick` of one player the team drafted under its current name and city, and kept |

Stadium names and team details change. Review the data against official team and league sources at least once per season.

## Logos

- Logos appear only inside the games: on the finder result card (on a white plate) and its landing from a shared result link (straight on the light background), with the team name always beside it and its two runner-up rows, in answer feedback, to identify the correct team, and in the Cities and Divisions questions, above the team name (the name always stays), on the Conferences board and as the Draft answers, where the logos are the game (each is read by its full team name to screen readers). Never on the home screen, in the Superfan brand, icon, link previews or promotion.
- Logo files live in their own folder (`assets/logos/<league>/`), separate from code and data, so they can be removed on request without affecting anything else.
- A logo is the mark fans know at a glance: the NFL's helmet logos, and in the MLB mostly the cap marks ("NY", "TB"), which MLB itself uses on scoreboards and standings; in the NBA and the NHL, each team's current primary logo.
- The game must work without logos: if an image is missing, show a circle with the team's colors and abbreviation.
- A short disclaimer is in the footer of the home and challenge screens (where people arrive from a shared link), linking to the full text.
- The project is free and non-commercial. Adding ads, sponsorship or paid features requires revisiting the use of logos first.

## Languages

- Code, data keys, README and this document are in English.
- The game UI is available in Portuguese and English. Default comes from the device language (`pt*` → Portuguese, otherwise English), with a manual toggle.
- All UI strings live in one file per language.
- Portuguese copy is gender-neutral when it talks about people (e.g. "O match de quem te mandou", not "do seu amigo").
- Team, location and stadium names always use their official English names, in both languages. Only UI text is translated, including game and level names.
- Division names keep the conference and translate the direction in Portuguese ("AFC East" shows as "AFC Leste"; also Oeste, Norte, Sul, Central, the NBA's Atlântico, Pacífico, Noroeste, Sudeste, Sudoeste, and the NHL's Metropolitana; "AL Central" stays), as Brazilian sports media says them, so players don't translate East/West in their head mid-run. The data keeps the official names.

## Look and feel

- Light theme only. Warm off-white background (`#F7F5F0`) and near-black text (`#15171A`), with warm neutrals for muted text (`#6A665E`) and chips (`#EDE9E1`). That warm gray is only for things that are not tappable: anything tappable is filled with a color, or white with an outline (the about panel's **Close**: a black outline, since the panel belongs to no game). Cards and buttons have 12 px corners.
- Each game has its own color, used for its tile, its buttons and its icon on the challenge screen: Teams orange `#C2410C`, Cities purple `#9A3BB0`, Stadiums blue `#1971C2`, Conferences navy `#1F3A5F`, Divisions teal `#0B7285`, Draft violet `#6741D9`, also used for the progress bar fill. Which team fits you? has its own blue, `#1864AB`. The six are one family: five hues of similar lightness and one deep navy, placed in the grid so that neighbours stay distinct with common color blindness too. The brand does not follow the games or the sports. The wordmark is "SUPER" in ink (white on a color) and "FAN" on a yellow tag (`#FFD43B`, ink letters) tilted by −4°, like a sticker stuck on by hand; the yellow is the same as the NEW sticker, which stays straight. The app icon is the ink "S" in the display font on that yellow, straight (`assets/icon.svg`, plus 180 px and 512 px PNGs for home-screen shortcuts). Sport icons are ink. Game colors never use green or red, which mean right (`#178045`) and wrong (`#C92A2A`).
- Medals show as their emoji. Where a medal needs a color: silver `#7A8087`, dark enough for the light background (the bar's tick and the score's flash), bronze `#B87333` for the tick and `#B0703A` for the flash, and gold `#C9962B` in the gold screen's confetti.
- Icons from Phosphor Icons (fill style, MIT license); only the icons used are copied into the project. Game icons: football helmet (Teams; a baseball cap in the MLB, a basketball jersey in the NBA and an ice skate in the NHL, both drawn for this project, in the same style, since Phosphor has neither), map pin (Cities), ticket (Stadiums), tree structure (Divisions), four squares (Conferences), ID card (Draft), pennant (Which team fits you?).
- The system font for text. Scores, time and headings use a condensed display font (Barlow Condensed Bold, Latin subset with Portuguese accents, self-hosted). Numbers that change use tabular figures, so they don't jump.
- **Teams jersey stripes:** a wide band about 90 px tall with rounded corners: the primary color, with a band of the secondary color across the middle edged by thin white pinstripes, and a faint outline so light colors hold on the background. The location is written above the band, never on it. The band is always full-width: the subject spans the whole column, so the band never changes width with the name.

## Tech

- Static site: HTML, CSS and JavaScript (ES modules). No framework, no build step, no backend.
- Hosted on GitHub Pages.
- Cloudflare Web Analytics counts visits anonymously, without cookies. If it fails or is blocked, the game is unaffected.
- `localStorage` for the best result per game (score and time; a 0 is never stored), the last finder match per league (team and percent, for the home banner's pill), which games were played (so the NEW tag goes away even after a 0) and the language chosen with the toggle; every read and write is wrapped in try/catch, and the game works if storage is unavailable.

## Supported devices

- iPhone Safari (iOS 15+), Chrome and Samsung Internet on Android (8+), desktop Chrome.
- Screens from 320 px wide, with no horizontal scroll. At the default font size, the question and all 4 answers (or the whole Conferences board) fit on screen without scrolling.
- Long names wrap instead of being cut. The layout works with enlarged system font sizes.
- Light enough for low-end phones and slow connections: the first load is under 300 KB, logos and preview images excluded. Logos load only inside games: the current question's, and the next question's in advance so it appears without delay (in Conferences, the board's logos, and the next board's in advance; in Draft, the next question's 4 answer logos).
- Touch targets of at least 48 px. Answer taps are ignored while feedback is showing.
- Animations are short, and there are none when the device asks for reduced motion.
- Text and buttons meet WCAG AA contrast. Screen readers hear right and wrong answers and the progress, and focus moves to each new question. Each home tile is read game first, then level and progress (e.g. "Teams, Easy, best 18 of 32, bronze").
- The browser tab title follows the screen and the language: "Superfan · Football quiz" / "Superfan · Quiz de futebol americano" on the home (the entry page's own title is the bilingual "Superfan · Football quiz · Quiz de futebol americano", for link previews), "Divisions Challenge · Superfan" / "Desafio das Divisões · Superfan" inside a game. Link previews keep their fixed bilingual titles.
- If the game can't be loaded (a dropped connection while downloading the app or the league data), or anything fails before the first screen, a short message with a **Try again** button shows instead of a blank page; the address, and any challenge in it, is kept.

## Disclaimer (README and game "about")

Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB, NBA, NHL or any team. Team names and logos are trademarks of their respective owners. For removal requests, contact andresuman@gmail.com.

Avoid league trademarks in the product name and promotion (e.g. "NFL", "Gameday", "RedZone", "Super Bowl").
