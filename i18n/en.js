export default {
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Football', homeTitle: 'Superfan · Pick your football challenge', headline: 'Pick your football challenge' },
    baseball: { name: 'Baseball', homeTitle: 'Superfan · Pick your baseball challenge', headline: 'Pick your baseball challenge' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Pick your sport', headline: 'Pick your sport', change: 'Change sport' },
  // A league's own names for a game: in the MLB, the two conferences are the leagues (AL and NL).
  leagues: {
    // Baseball says "ballpark".
    mlb: {
      games: { conferences: 'Leagues', stadiums: 'Ballparks' },
      gameTitles: { conferences: 'Leagues Challenge', stadiums: 'Ballparks Challenge' },
      gameDescriptions: { stadiums: 'Name the team that plays in each ballpark.' },
      conferences: { AL: 'American League', NL: 'National League' },
    },
  },
  best: (score) => `Best ${score}`,
  play: 'Play',
  new: 'NEW',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  games: { teams: 'Teams', cities: 'Cities', stadiums: 'Stadiums', divisions: 'Divisions', conferences: 'Conferences', draft: 'Draft' },
  gameTitles: { teams: 'Teams Challenge', cities: 'Cities Challenge', stadiums: 'Stadiums Challenge', divisions: 'Divisions Challenge', conferences: 'Conferences Challenge', draft: 'Draft Challenge' },
  gameDescriptions: {
    teams: 'Name the team from its city and colors.',
    cities: 'Name where each team is from.',
    stadiums: 'Name the team that plays in each stadium.',
    divisions: "Name each team's division.",
    conferences: 'Sort the teams into their divisions.',
    draft: 'Name the team that drafted each star.',
  },
  ask: { teams: 'Which team?', cities: 'Where are they from?', stadiums: 'Who plays here?', divisions: 'Which division?', draft: 'Who drafted him?' },
  // Draft: the pick under the player's name, and the end-screen line.
  // The pick stays on one line (no-break spaces); the end line names the team that made the pick (`draft.team`, when
  // it was called differently then: "Florida Marlins").
  draftPick: ({ position, year, pick }) => `${position} · ${year} · No.\u00a0${pick}\u00a0overall`,
  draftContext: (team, teamName) => `${team.draft.player} · ${team.draft.position} · ${team.draft.team ?? teamName} · ${team.draft.year}, No.\u00a0${team.draft.pick}\u00a0overall`,
  // Conferences: one board per conference, the divisions built from its logos.
  board: {
    label: (conference, n, of) => `${conference} · ${n} of ${of}`,
    first: 'Pick any team',
    next: 'Pick another team',
    who: (division) => `Who else is in the ${division}?`,
  },
  medals: { bronze: 'bronze', silver: 'silver', gold: 'gold' },
  reactions: {
    beat: 'You beat it!', wonOnTime: 'Won on time!', almost: 'So close!', notThisTime: 'Not this time',
    close: (medal) => `So close to ${medal}!`, great: 'Great run!', good: 'Nice run!', warm: 'Warming up!', start: "Don't give up!" },
  newRecord: 'New best!',
  again: 'Again',
  rematch: 'Rematch',
  // In a challenge already won, playing the same run again.
  rematchWon: 'Rematch',
  challenge: 'Challenge',
  challengeFriends: 'Challenge friends',
  home: 'Home',
  vsFriend: (diff) => `${diff > 0 ? '+' : '−'}${Math.abs(diff)} vs your friend`,
  // A tie on score is decided on time, so both times show: yours first, then the friend's.
  // The headline already says who won.
  // On the gold screen there is no headline, so the chip says who won (won: true or false).
  tie: (mine, theirs, won) =>
    won === undefined ? (mine === theirs ? `Tie · ${mine}` : `Tie · ${mine} vs ${theirs}`) : `${won ? 'Won' : 'Lost'} on time · ${mine} vs ${theirs}`,
  superfan: "You're a Superfan!",
  perfectScore: (score) => `Perfect score: ${score}`,
  faster: 'Can you do it faster?',
  numberToBeat: 'Score to beat',
  // A perfect score can only be beaten on time.
  timeToBeat: 'Time to beat',
  inTime: (time) => `in ${time}`,
  challengeTitle: 'You in?',
  loadError: "Couldn't load the game. Check your connection.",
  retry: 'Try again',
  accept: "I'm in",
  allGames: 'See all challenges',
  quit: 'Quit',
  copied: 'Copied! Paste it in a chat.',
  shareFailed: "Couldn't share. Try again.",
  sr: {
    tile: ({ game, level, score, total, medal, time, fresh }) =>
      [game, level, score == null ? fresh && 'new' : `best ${score} of ${total}`, medal, time].filter(Boolean).join(', '),
    yourAnswer: 'Your answer:',
    rightAnswer: 'Right answer:',
    right: (score, total) => `Right! ${score} of ${total}.`,
    medal: (medal) => `${medal === 'bronze' ? 'Bronze medal!' : 'Silver medal!'}`,
    wrong: (answer) => `Wrong. The answer was ${answer}.`,
    progress: 'Progress',
    language: 'Português',
  },
  share: {
    // title: "Divisions Challenge"; score: "19/32"; medal: " 🥉" or ""; friend: the friend's score; time: "1:48".
    normal: ({ title, score, medal }) => `I got ${score}${medal} in the ${title} on Superfan. Can you beat me?`,
    perfect: ({ title, score, time }) => `Perfect score in the ${title} on Superfan: ${score} 🥇 in ${time}. Can you do it faster?`,
    beat: ({ title, friend, score, medal }) => `I beat your ${friend} in the ${title} on Superfan: I got ${score}${medal}. Your turn!`,
    beatPerfect: ({ title, friend, score, time }) => `I beat your ${friend} in the ${title} on Superfan: perfect ${score} 🥇 in ${time}. Your turn!`,
    lost: ({ title, friend, score, medal }) => `I got ${score}${medal} in the ${title} on Superfan and couldn't beat your ${friend}. Rematch?`,
    tieWon: ({ title, friend }) => `Tied your ${friend} in the ${title} on Superfan and won on time. Your turn!`,
    tieLost: ({ title, friend }) => `Tied your ${friend} in the ${title} on Superfan but lost on time. Rematch?`,
    // Both perfect: the race was on time, so both times show. friendTime: the friend's time.
    tieWonPerfect: ({ title, score, time, friendTime }) => `Perfect ${score} 🥇 in the ${title} on Superfan in ${time}, faster than your ${friendTime}. Your turn!`,
    tieLostPerfect: ({ title, score, time, friendTime }) => `Perfect ${score} 🥇 in the ${title} on Superfan in ${time}, but your ${friendTime} was faster. Rematch?`,
  },
  footer: 'Fan project, not affiliated with any league or team',
  by: 'by @andresuman',
  madeBy: 'Made by @andresuman',
  profile: (site) => `@andresuman on ${site}`,
  repo: (site) => `Superfan on ${site}`,
  about: 'About',
  aboutTitle: 'About Superfan',
  close: 'Close',
  aboutText: [
    'Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB or any team. Team names and logos are trademarks of their respective owners.',
    'For removal requests, contact andresuman@gmail.com.',
    'Visits are counted anonymously, without cookies. Your best scores stay on this device.',
    'Icons: Phosphor Icons (MIT). Font: Barlow Condensed (SIL Open Font License).',
  ],
};
