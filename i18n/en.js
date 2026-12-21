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
    nfl: {
      // The NFL's own finder words: its questions, profiles, share text and the
      // fanbase nickname line (baseball has none, so the MLB block below omits it).
      finder: {
        fanbase: ({ nickname }) => `The fanbase is called ${nickname}`,
        share: ({ team, pct, link }) => `My NFL match: ${team}, ${pct}%! And yours?\n${link}`,
        questions: {
          jogador: {
            text: 'Who would you be on the field?',
            options: {
              decisivo: { text: 'The closer', reason: 'You see yourself as the closer' },
              defensor: { text: 'The wall on defense', reason: 'You see yourself as the wall on defense' },
              cerebro: { text: 'The brain running it all', reason: 'You see yourself as the brain of the team' },
              capitao: { text: 'The heart of the team', reason: 'You see yourself as the heart of the team' },
            },
          },
          identidade: {
            text: 'What kind of team fits you?',
            options: {
              tradicional: { text: 'Traditional, storied', reason: 'You value tradition, a name that carries weight' },
              povo: { text: "The city's team, local fans who never leave", reason: "You like the city's own team, local fans who never leave" },
              moderno: { text: 'Modern, all style', reason: 'You like a modern team, all style' },
              azarao: { text: 'A lovable underdog, fans who believe', reason: 'You like a lovable underdog' },
            },
          },
          torcer: {
            text: 'How do you root?',
            options: {
              dinastia: { text: 'Winning all the time, getting used to titles', reason: "You like a team that's used to winning" },
              ascensao: { text: 'Living the chase for the first title', reason: 'You want to live the chase for the first title' },
              fiel: { text: 'Always there, through the good and the bad', reason: "You're always there, through the good and the bad" },
              espetaculo: { text: 'A show on the field, fun to watch', reason: 'You want a show on the field' },
            },
          },
          cores: {
            text: 'What color jersey would you wear?',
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
              ataque: { text: 'Lots of points, high-flying offense', reason: 'You like a high-flying offense, lots of points' },
              truncado: { text: 'A tight game, defense dominating', reason: 'You like defense dominating' },
              fisico: { text: 'A strong running game and big hits', reason: 'You like a physical game' },
              equilibrado: { text: 'Balanced, decided in the final seconds', reason: 'You like a game decided at the end' },
            },
          },
          comida: {
            text: "What's on your plate?",
            options: {
              churrasco: { text: 'Barbecue, meat on the grill', reason: 'Barbecue is your thing' },
              frutos_do_mar: { text: 'Seafood, food from the coast', reason: 'Seafood is your thing' },
              pizza: { text: 'Pizza, dough and cheese', reason: 'Pizza is your thing' },
              apimentada: { text: 'Spicy food, full of flavor', reason: 'Spicy food is your thing' },
              lanche: { text: 'A loaded burger, done right', reason: 'A loaded burger is your thing' },
            },
          },
          tradicao: {
            text: 'What matters most to you?',
            options: {
              camisa: { text: 'Trophies on the shelf', reason: 'You value titles and trophies' },
              ascensao: { text: 'A team on the rise, a bright future', reason: 'You value a team on the rise' },
              historia: { text: 'A long history, real roots', reason: 'You value history and roots' },
              ambiente: { text: 'A deafening home crowd', reason: 'You value a deafening home crowd' },
            },
          },
          cidade: {
            text: 'Which city fits you?',
            options: {
              grande: { text: 'A big, famous city', reason: 'You like a big, famous city' },
              operaria: { text: 'A hardworking city, crazy about sports', reason: 'You like a hardworking, sports-crazy city' },
              praia: { text: 'A beach city, sun and heat', reason: 'You like a beach city, sun and heat' },
              frio: { text: 'A cold city, snow and tradition', reason: 'You like a cold city, snow and tradition' },
            },
          },
          popularidade: {
            text: 'Popular team or hidden gem?',
            options: {
              popular: { text: 'Popular, easy to follow', reason: 'You like a popular team, easy to follow' },
              tanto_faz: { text: 'Either way works for me' },
              fugir: { text: 'A hidden gem, close-knit fans', reason: 'You like a hidden gem' },
            },
          },
          musica: {
            text: "What's in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road', reason: 'Your sound is country, guitar and the open road' },
              jazz: { text: 'Jazz, blues and soul, music with history', reason: 'Your sound is jazz, blues and soul' },
              rock: { text: 'Rock, guitar and attitude', reason: 'Your sound is rock, guitar and attitude' },
              hiphop: { text: 'Hip hop and trap, an urban beat', reason: 'Your sound is hip hop and trap, an urban beat' },
              pop: { text: 'Pop and spectacle, a big show', reason: 'Your sound is pop and spectacle, a big show' },
            },
          },
        },
        profiles: {
          jogador: { decisivo: 'the closer', defensor: 'the wall', cerebro: 'running the show', capitao: 'heart of the team' },
          identidade: { azarao: 'underdog believer', tradicional: 'storied name', povo: 'hometown loyal', moderno: 'pure style' },
          torcer: { dinastia: 'only titles matter', fiel: 'always there', espetaculo: 'here for the show', ascensao: 'chasing the first title' },
          tradicao: { ambiente: 'loud-stadium fan', camisa: 'trophy hunter', historia: 'real roots', ascensao: 'eyes on the future' },
        },
      },
    },
    // Baseball says "ballpark".
    mlb: {
      games: { conferences: 'Leagues', stadiums: 'Ballparks' },
      gameTitles: { conferences: 'Leagues Challenge', stadiums: 'Ballparks Challenge' },
      gameDescriptions: { stadiums: 'Name the team that plays in each ballpark.' },
      conferences: { AL: 'American League', NL: 'National League' },
      // The MLB's own finder words: its questions, profiles and share text.
      // There is deliberately no `fanbase` string: baseball has no fanbase nickname line.
      finder: {
        share: ({ team, pct, link }) => `My MLB match: ${team}, ${pct}%! And yours?\n${link}`,
        questions: {
          jogador: {
            text: 'Who would you be on the field?',
            options: {
              arremessador: { text: 'The one who dominates on the mound', reason: 'You see yourself dominating on the mound' },
              home_run: { text: 'The one who sends it into the stands', reason: 'You see yourself sending it into the stands' },
              completo: { text: 'The one who does it all on the field', reason: 'You see yourself doing it all on the field' },
              coracao: { text: 'The heart of the team', reason: 'You see yourself as the heart of the team' },
            },
          },
          identidade: {
            text: 'What kind of team fits you?',
            options: {
              tradicional: { text: 'Traditional, a name that carries weight', reason: 'You like tradition and a name that carries weight' },
              moderno: { text: 'Modern, full of style', reason: 'You like a modern team, full of style' },
              povo: { text: 'The city\'s team, fans who never leave', reason: 'You like the city\'s team, fans who never leave' },
              azarao: { text: 'A lovable underdog, fans who believe', reason: 'You like a lovable underdog' },
            },
          },
          torcer: {
            text: 'How do you like to root for a team?',
            options: {
              dinastia: { text: 'Winning all the time, getting used to titles', reason: "You like a team that's used to winning" },
              primeiro_titulo: { text: 'Rooting for the first title', reason: 'You want to see the first title arrive' },
              fiel: { text: 'Always there, win or lose', reason: "You're always there, win or lose" },
              espetaculo: { text: 'A show on the field, fun to watch', reason: 'You want a show on the field, fun to watch' },
            },
          },
          cores: {
            text: 'What color jersey would you wear?',
            options: {
              vermelho: { text: 'Red' },
              laranja: { text: 'Orange' },
              amarelo: { text: 'Yellow or gold' },
              verde: { text: 'Green' },
              azul: { text: 'Blue' },
              roxo: { text: 'Purple' },
              marrom: { text: 'Brown' },
              preto: { text: 'Black' },
            },
          },
          estilo: {
            text: 'What kind of game do you like to watch?',
            options: {
              forca: { text: 'Power and home runs', reason: 'You like power and home runs' },
              arremesso: { text: 'Dominant pitching', reason: 'You like dominant pitching' },
              velocidade: { text: 'Speed and stolen bases', reason: 'You like speed and stolen bases' },
              equilibrado: { text: 'A balanced game, decided at the end', reason: 'You like a balanced game, decided at the end' },
            },
          },
          comida: {
            text: "What's on your plate?",
            options: {
              churrasco: { text: 'Barbecue, meat on the grill', reason: 'Barbecue is your thing' },
              frutos_do_mar: { text: 'Seafood, nice and fresh', reason: 'Seafood is your thing' },
              pizza: { text: 'Pizza, dough and cheese', reason: 'Pizza is your thing' },
              apimentada: { text: 'Spicy food, full of flavor', reason: 'Spicy food is your thing' },
              hamburguer: { text: 'A loaded burger, done right', reason: 'A loaded burger is your thing' },
            },
          },
          tradicao: {
            text: 'What matters most to you?',
            options: {
              titulos: { text: 'Titles on the shelf', reason: 'You like titles on the shelf' },
              historia: { text: 'A long history, real roots', reason: 'You like a long history and real roots' },
              ambiente: { text: 'A packed ballpark, a crowd that lifts the team', reason: 'You like a packed ballpark and a crowd that lifts the team' },
              ascensao: { text: 'A team on the rise, a bright future', reason: 'You like a team on the rise, with a bright future' },
            },
          },
          cidade: {
            text: 'Which city fits you?',
            options: {
              grande: { text: 'A big, famous city', reason: 'You like a big, famous city' },
              trabalhadora: { text: 'A hardworking city, crazy about sports', reason: 'You like a hardworking city, crazy about sports' },
              praia: { text: 'A beach city, sun and heat', reason: 'You like a beach city, sun and heat' },
              fria: { text: 'A cold city, with snow and tradition', reason: 'You like a cold city, with snow and tradition' },
            },
          },
          popularidade: {
            text: 'A popular team or a lesser-known one?',
            options: {
              popular: { text: 'Popular, easy to follow', reason: 'You like a popular team, easy to follow' },
              pouco_conhecido: { text: 'A lesser-known team, fans who stick together', reason: 'You like a lesser-known team, with fans who stick together' },
              tanto_faz: { text: 'Either way works for me' },
            },
          },
          musica: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road', reason: 'Country is your thing' },
              jazz: { text: 'Jazz, blues and soul, music with history', reason: 'Jazz, blues and soul are your thing' },
              rock: { text: 'Rock, guitar and attitude', reason: 'Rock is your thing' },
              hiphop: { text: 'Hip hop and trap, the sound of the street', reason: 'Hip hop and trap are your thing' },
              pop: { text: 'Pop, with a big-show feel', reason: 'Pop is your thing' },
            },
          },
        },
        profiles: {
          jogador: { arremessador: 'owns the mound', home_run: 'sends it to the stands', completo: 'does it all', coracao: 'heart of the team' },
          identidade: { tradicional: 'storied name', moderno: 'pure style', povo: 'hometown team', azarao: 'underdog believer' },
          torcer: { dinastia: 'used to winning', primeiro_titulo: 'chasing the first title', fiel: 'always there', espetaculo: 'here for the show' },
          tradicao: { titulos: 'titles on the shelf', historia: 'real roots', ambiente: 'loves a loud crowd', ascensao: 'eyes on the future' },
        },
      },
    },
  },
  best: (score) => `Best ${score}`,
  play: 'Play',
  new: 'NEW',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  games: { teams: 'Teams', cities: 'Cities', stadiums: 'Stadiums', divisions: 'Divisions', conferences: 'Conferences', draft: 'Draft', 'find-your-team': 'Who should you root for?' },
  gameTitles: { teams: 'Teams Challenge', cities: 'Cities Challenge', stadiums: 'Stadiums Challenge', divisions: 'Divisions Challenge', conferences: 'Conferences Challenge', draft: 'Draft Challenge', 'find-your-team': 'Who should you root for?' },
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
  // Who should you root for?: a personality quiz, not a knowledge game. Only the words every
  // league shares live here; each league's questions, options, reasons, profiles and share
  // text are under leagues.<league>.finder above, and its scoring matrix is league data
  // (leagues/<league>/finder.json). See finderText in js/i18n.js.
  finder: {
    title: 'Who should you root for?',
    banner: 'Ten questions, one team to call your own',
    mine: 'My match',
    yours: 'And yours?',
    back: 'Back',
    suspense: 'Your match is…',
    alsoFit: 'These also fit you',
    shareBtn: 'Share',
    whyMatch: 'Why this match?',
    fit: { strong: 'Strong fit', some: 'Some fit', none: 'No fit' },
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
