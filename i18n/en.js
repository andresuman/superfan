export default {
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Football', homeTitle: 'Superfan · Pick your football challenge', headline: 'Football' },
    baseball: { name: 'Baseball', homeTitle: 'Superfan · Pick your baseball challenge', headline: 'Baseball' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Pick your sport', headline: 'Pick your sport', change: 'Change sport' },
  // The label over the game tiles on a league home: the finder banner above them is not a challenge.
  challenges: 'Challenges',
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
  games: { teams: 'Teams', cities: 'Cities', stadiums: 'Stadiums', divisions: 'Divisions', conferences: 'Conferences', draft: 'Draft', 'find-your-team': 'Find your team' },
  gameTitles: { teams: 'Teams Challenge', cities: 'Cities Challenge', stadiums: 'Stadiums Challenge', divisions: 'Divisions Challenge', conferences: 'Conferences Challenge', draft: 'Draft Challenge', 'find-your-team': 'Find your team' },
  gameDescriptions: {
    teams: 'Name the team from its city and colors.',
    cities: 'Name where each team is from.',
    stadiums: 'Name the team that plays in each stadium.',
    divisions: "Name each team's division.",
    conferences: 'Sort the teams into their divisions.',
    draft: 'Name the team that drafted each star.',
    'find-your-team': 'Ten questions, one team to call your own.',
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
  challenge: 'Challenge',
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
  // Find your team: a personality quiz, not a knowledge game. The questions, options and reasons
  // live here; the scoring matrix is league data (leagues/<league>/finder.json).
  finder: {
    title: 'Find your team',
    banner: 'Ten questions, one team to call your own',
    intro: 'Ten questions, one NFL team to call your own. No sign-up, no need to know a single player: answer your way and see where you land.',
    back: 'Back',
    suspense: 'Your team is…',
    yourTeam: 'Your team is',
    match: '% match',
    alsoFit: 'Also a good fit for you',
    shareBtn: 'Share',
    profilePrefix: 'Profile: ',
    weights: 'How your answers counted',
    weightsExplain: 'The more an answer fits the team, the more it counted toward the result.',
    weight: { strong: 'Strong', medium: 'Medium', weak: 'Weak', none: "Didn't weigh in" },
    fanbase: ({ nickname }) => `The fanbase is called ${nickname}`,
    challenger: ({ team }) => `Your challenger landed on the ${team}. Where do you land?`,
    share: ({ team, nickname, pct, link }) => `I found my NFL team: ${team} (${nickname}), ${pct}% match! Find yours:\n${link}`,
    questions: {
      jogador: {
        text: 'Who would you be on the field?',
        options: {
          decisivo: { text: 'Decides the game', reason: 'You see yourself as the closer' },
          defensor: { text: 'The wall on defense', reason: 'You see yourself as the wall on defense' },
          cerebro: { text: 'Runs the team', reason: 'You see yourself as the one in command' },
          capitao: { text: 'Heart of the team', reason: 'You see yourself as the heart of the team' },
        },
      },
      identidade: {
        text: 'What kind of team fits you?',
        options: {
          tradicional: { text: 'Traditional, a name that carries weight', reason: 'You like tradition and a name that carries weight' },
          povo: { text: "The city's team, local fans who never leave", reason: "You like a city's team, with local fans" },
          moderno: { text: 'Modern, full of hype', reason: 'You like a modern team' },
          azarao: { text: 'A lovable underdog, fans who believe', reason: 'You like a lovable underdog' },
        },
      },
      torcer: {
        text: 'How do you like to root for a team?',
        options: {
          dinastia: { text: 'Winning all the time, getting used to titles', reason: "You like a team that's used to winning" },
          ascensao: { text: 'Living the chase for the first title', reason: 'You want to live the chase for the first title' },
          fiel: { text: 'Always there, through the good and the bad', reason: "You're always there, through the good and the bad" },
          espetaculo: { text: 'I want a show on the field, fun to watch', reason: 'You want a show on the field' },
        },
      },
      cores: {
        text: 'Which color fits you?',
        options: {
          vermelho: { text: 'Red' },
          laranja: { text: 'Orange' },
          amarelo: { text: 'Yellow or gold' },
          verde: { text: 'Green' },
          azul: { text: 'Blue' },
          roxo: { text: 'Purple' },
          preto: { text: 'Black' },
          prata: { text: 'Silver' },
        },
      },
      estilo: {
        text: 'What kind of game do you like to watch?',
        options: {
          ataque: { text: 'Lots of points, offense flying', reason: "You like an offense that's flying" },
          truncado: { text: 'A tight game, defense dominating', reason: 'You like defense dominating' },
          fisico: { text: 'A strong running game and big hits', reason: 'You like a physical game' },
          equilibrado: { text: 'Balanced, decided in the final seconds', reason: 'You like a game decided at the end' },
        },
      },
      comida: {
        text: 'Which food fits you best?',
        options: {
          churrasco: { text: 'Barbecue, meat on the grill', reason: 'Barbecue is your thing' },
          frutos_do_mar: { text: 'Seafood, food from the coast', reason: 'Seafood is your thing' },
          pizza: { text: 'Pizza, dough and cheese', reason: 'Pizza is your thing' },
          apimentada: { text: 'Spicy food, full of flavor', reason: 'Spicy food is your thing' },
          lanche: { text: 'A big loaded sandwich, done right', reason: 'A loaded sandwich is your thing' },
        },
      },
      tradicao: {
        text: 'What matters most to you?',
        options: {
          camisa: { text: 'A storied jersey, a collection of titles', reason: 'You value a storied jersey and titles' },
          ascensao: { text: 'A team on the rise, a bright future', reason: 'You value a team on the rise' },
          historia: { text: 'A long history, real roots', reason: 'You value history and roots' },
          ambiente: { text: 'A loud stadium, fans who push the team', reason: 'You value stadium atmosphere' },
        },
      },
      cidade: {
        text: 'Which city fits you?',
        options: {
          grande: { text: 'Big and famous', reason: 'You like a big, famous city' },
          operaria: { text: 'Hardworking and crazy about sports', reason: 'You like a hardworking, sports-crazy city' },
          praia: { text: 'Beach, sun and heat', reason: 'You like beach, sun and heat' },
          frio: { text: 'Cold, snow and tradition', reason: 'You like cold, snow and tradition' },
        },
      },
      popularidade: {
        text: 'And the size of the fanbase?',
        options: {
          popular: { text: 'Popular, easy to follow', reason: 'You like a popular team, easy to follow' },
          tanto_faz: { text: "Doesn't matter" },
          fugir: { text: 'A hidden gem, real fans', reason: 'You like a hidden gem' },
        },
      },
      musica: {
        text: 'Which sound fits you best?',
        options: {
          country: { text: 'Country, guitar and the open road', reason: 'Country is your thing' },
          jazz: { text: 'Jazz, blues and soul, music with roots', reason: 'Jazz, blues and soul are your thing' },
          rock: { text: 'Rock, guitar and attitude', reason: 'Rock is your thing' },
          hiphop: { text: 'Hip hop and trap, an urban beat', reason: 'Hip hop is your thing' },
          pop: { text: 'Pop and spectacle, a big show', reason: 'Pop and spectacle are your thing' },
        },
      },
    },
    profiles: {
      jogador: { decisivo: 'the closer', defensor: 'the wall', cerebro: 'running the show', capitao: 'heart of the team' },
      identidade: { azarao: 'underdog hunter', tradicional: 'heavy shirt', povo: "city's team", moderno: 'full of hype' },
      torcer: { dinastia: 'used to winning', fiel: 'always there', espetaculo: 'here for the show', ascensao: 'chasing the first title' },
      tradicao: { ambiente: 'cauldron fan', camisa: 'heavy shirt', historia: 'real roots', ascensao: 'eyes on the future' },
    },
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
