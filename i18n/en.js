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
      // The NFL's own finder words: its questions, profiles and the
      // fanbase nickname line (baseball has none, so the MLB block below omits it).
      finder: {
        fanbase: ({ nickname }) => `In the stands: ${nickname}`,
        questions: {
          player: {
            text: 'Who would you be on the field?',
            options: {
              closer: { text: 'The closer', reason: 'You see yourself as the closer' },
              wall: { text: 'The wall on defense', reason: 'You see yourself as the wall on defense' },
              brain: { text: 'The brain running it all', reason: 'You see yourself as the brain of the team' },
              heart: { text: 'The heart of the team', reason: 'You see yourself as the heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, storied', reason: 'You value tradition, a name that carries weight' },
              hometown: { text: "The city's team, local fans who never leave", reason: "You like the city's own team, local fans who never leave" },
              modern: { text: 'Modern, all style', reason: 'You like a modern team, all style' },
              underdog: { text: 'A lovable underdog, fans who believe', reason: 'You like a lovable underdog' },
            },
          },
          rooting: {
            text: 'How do you root?',
            options: {
              dynasty: { text: 'Winning all the time, getting used to titles', reason: "You like a team that's used to winning" },
              first_title: { text: 'Living the chase for the first title', reason: 'You want to live the chase for the first title' },
              loyal: { text: 'Always there, through the good and the bad', reason: "You're always there, through the good and the bad" },
              show: { text: 'A show on the field, fun to watch', reason: 'You want a show on the field' },
              crowd: { text: 'A deafening home crowd', reason: 'You value a deafening home crowd' },
            },
          },
          colors: {
            text: 'What color jersey would you wear?',
            options: {
              red: { text: 'Red' },
              orange: { text: 'Orange' },
              gold: { text: 'Yellow or gold' },
              green: { text: 'Green' },
              blue: { text: 'Blue' },
              purple: { text: 'Purple' },
              black: { text: 'Black' },
              silver: { text: 'Silver' },
            },
          },
          style: {
            text: 'What kind of game do you like to watch?',
            options: {
              offense: { text: 'Lots of points, high-flying offense', reason: 'You like a high-flying offense, lots of points' },
              defense: { text: 'A tight game, defense dominating', reason: 'You like defense dominating' },
              physical: { text: 'A strong running game and big hits', reason: 'You like a physical game' },
              balanced: { text: 'Balanced, decided in the final seconds', reason: 'You like a game decided at the end' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill', reason: 'Barbecue is your thing' },
              seafood: { text: 'Seafood, food from the coast', reason: 'Seafood is your thing' },
              pizza: { text: 'Pizza, dough and cheese', reason: 'Pizza is your thing' },
              spicy: { text: 'Spicy food, full of flavor', reason: 'Spicy food is your thing' },
              sandwich: { text: 'A loaded sandwich, done right', reason: 'A loaded sandwich is your thing' },
            },
          },
          mascot: {
            text: 'What would your mascot be like?',
            options: {
              power: { text: 'Brute force, scary strong', reason: 'Your mascot has brute force' },
              hunter: { text: "A hunter's instinct, sharp eyes", reason: "Your mascot has a hunter's instinct" },
              speed: { text: 'Speed, nobody catches it', reason: 'Your mascot is pure speed' },
              warrior: { text: 'Warrior spirit, ready for battle', reason: 'Your mascot has a warrior spirit' },
              roots: { text: "Hometown roots, the city's own face", reason: "Your mascot is the city's own face" },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city', reason: 'You like a big, famous city' },
              working: { text: 'A hardworking city, crazy about sports', reason: 'You like a hardworking, sports-crazy city' },
              sun: { text: 'Sun and heat all year round', reason: 'You like sun and heat all year round' },
              cold: { text: 'A cold city, snow and tradition', reason: 'You like a cold city, snow and tradition' },
            },
          },
          popularity: {
            text: 'Popular team or under the radar?',
            options: {
              popular: { text: 'Popular, lots of fans to root with', reason: 'You like a popular team, with lots of fans to root with' },
              either: { text: 'Either way works for me' },
              hidden_gem: { text: 'Under the radar, close-knit fans', reason: 'You like a team under the radar, with close-knit fans' },
            },
          },
          music: {
            text: "What's in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road', reason: 'Your sound is country, guitar and the open road' },
              jazz: { text: 'Jazz, blues and soul, music with history', reason: 'Your sound is jazz, blues and soul' },
              rock: { text: 'Rock, guitar and attitude', reason: 'Your sound is rock, guitar and attitude' },
              hip_hop: { text: 'Hip hop and trap, an urban beat', reason: 'Your sound is hip hop and trap, an urban beat' },
              pop: { text: 'Pop and spectacle, a big show', reason: 'Your sound is pop and spectacle, a big show' },
            },
          },
        },
        profiles: {
          player: { closer: 'the closer', wall: 'the wall', brain: 'running the show', heart: 'heart of the team' },
          identity: { underdog: 'underdog believer', traditional: 'storied name', hometown: 'hometown loyal', modern: 'pure style' },
          rooting: { dynasty: 'only titles matter', loyal: 'always there', show: 'here for the show', first_title: 'chasing the first title', crowd: 'loud-stadium fan' },
        },
      },
    },
    // Baseball says "ballpark".
    mlb: {
      games: { conferences: 'Leagues', stadiums: 'Ballparks' },
      gameTitles: { conferences: 'Leagues Challenge', stadiums: 'Ballparks Challenge' },
      gameDescriptions: { stadiums: 'Name the team that plays in each ballpark.' },
      conferences: { AL: 'American League', NL: 'National League' },
      // The MLB's own finder words: its questions and profiles.
      // There is deliberately no `fanbase` string: baseball has no fanbase nickname line.
      finder: {
        questions: {
          player: {
            text: 'Who would you be on the field?',
            options: {
              ace: { text: 'The one who dominates on the mound', reason: 'You see yourself dominating on the mound' },
              slugger: { text: 'The one who sends it into the stands', reason: 'You see yourself sending it into the stands' },
              all_around: { text: 'The one who does it all on the field', reason: 'You see yourself doing it all on the field' },
              heart: { text: 'The heart of the team', reason: 'You see yourself as the heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, a name that carries weight', reason: 'You like tradition and a name that carries weight' },
              modern: { text: 'Modern, full of style', reason: 'You like a modern team, full of style' },
              hometown: { text: 'The city\'s team, fans who never leave', reason: 'You like the city\'s team, fans who never leave' },
              underdog: { text: 'A lovable underdog, fans who believe', reason: 'You like a lovable underdog' },
            },
          },
          rooting: {
            text: 'How do you like to root for a team?',
            options: {
              dynasty: { text: 'Winning all the time, getting used to titles', reason: "You like a team that's used to winning" },
              first_title: { text: 'Rooting for the first title', reason: 'You want to see the first title arrive' },
              loyal: { text: 'Always there, win or lose', reason: "You're always there, win or lose" },
              show: { text: 'A show on the field, fun to watch', reason: 'You want a show on the field, fun to watch' },
            },
          },
          colors: {
            text: 'What color jersey would you wear?',
            options: {
              red: { text: 'Red' },
              orange: { text: 'Orange' },
              gold: { text: 'Yellow or gold' },
              green: { text: 'Green' },
              blue: { text: 'Blue' },
              purple: { text: 'Purple' },
              brown: { text: 'Brown' },
              black: { text: 'Black' },
            },
          },
          style: {
            text: 'What kind of game do you like to watch?',
            options: {
              power: { text: 'Power and home runs', reason: 'You like power and home runs' },
              pitching: { text: 'Dominant pitching', reason: 'You like dominant pitching' },
              speed: { text: 'Speed and stolen bases', reason: 'You like speed and stolen bases' },
              balanced: { text: 'A balanced game, decided at the end', reason: 'You like a balanced game, decided at the end' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill', reason: 'Barbecue is your thing' },
              seafood: { text: 'Seafood, nice and fresh', reason: 'Seafood is your thing' },
              pizza: { text: 'Pizza, dough and cheese', reason: 'Pizza is your thing' },
              spicy: { text: 'Spicy food, full of flavor', reason: 'Spicy food is your thing' },
              burger: { text: 'A loaded burger, done right', reason: 'A loaded burger is your thing' },
            },
          },
          values: {
            text: 'What matters most to you?',
            options: {
              trophies: { text: 'Titles on the shelf', reason: 'You like titles on the shelf' },
              history: { text: 'A long history, real roots', reason: 'You like a long history and real roots' },
              crowd: { text: 'A packed ballpark, a crowd that lifts the team', reason: 'You like a packed ballpark and a crowd that lifts the team' },
              rising: { text: 'A team on the rise, a bright future', reason: 'You like a team on the rise, with a bright future' },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city', reason: 'You like a big, famous city' },
              working: { text: 'A hardworking city, crazy about sports', reason: 'You like a hardworking city, crazy about sports' },
              beach: { text: 'A beach city, sun and heat', reason: 'You like a beach city, sun and heat' },
              cold: { text: 'A cold city, with snow and tradition', reason: 'You like a cold city, with snow and tradition' },
            },
          },
          popularity: {
            text: 'A popular team or a lesser-known one?',
            options: {
              popular: { text: 'Popular, easy to follow', reason: 'You like a popular team, easy to follow' },
              hidden_gem: { text: 'A lesser-known team, fans who stick together', reason: 'You like a lesser-known team, with fans who stick together' },
              either: { text: 'Either way works for me' },
            },
          },
          music: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road', reason: 'Country is your thing' },
              jazz: { text: 'Jazz, blues and soul, music with history', reason: 'Jazz, blues and soul are your thing' },
              rock: { text: 'Rock, guitar and attitude', reason: 'Rock is your thing' },
              hip_hop: { text: 'Hip hop and trap, the sound of the street', reason: 'Hip hop and trap are your thing' },
              pop: { text: 'Pop, with a big-show feel', reason: 'Pop is your thing' },
            },
          },
        },
        profiles: {
          player: { ace: 'owns the mound', slugger: 'sends it to the stands', all_around: 'does it all', heart: 'heart of the team' },
          identity: { traditional: 'storied name', modern: 'pure style', hometown: 'hometown team', underdog: 'underdog believer' },
          rooting: { dynasty: 'used to winning', first_title: 'chasing the first title', loyal: 'always there', show: 'here for the show' },
          values: { trophies: 'titles on the shelf', history: 'real roots', crowd: 'loves a loud crowd', rising: 'eyes on the future' },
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
  // league shares live here (the share text among them); each league's questions, options,
  // reasons and profiles are under leagues.<league>.finder above, and its scoring matrix is league data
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
    share: ({ team, pct }) => `My Superfan match: ${team}, ${pct}%! And yours?`,
    whyMatch: 'Why this match?',
    fit: { strong: 'Strong fit', some: 'Some fit' },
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
