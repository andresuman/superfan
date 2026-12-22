export default {
  // On a line with no other clue, a division that does not carry its conference needs the word ("Atlantic Division").
  fullDivision: (name) => (name.includes(' ') ? name : `${name} Division`),
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Football', homeTitle: 'Superfan · Football quiz', headline: 'Football' },
    basketball: { name: 'Basketball', homeTitle: 'Superfan · Basketball quiz', headline: 'Basketball' },
    baseball: { name: 'Baseball', homeTitle: 'Superfan · Baseball quiz', headline: 'Baseball' },
    hockey: { name: 'Hockey', homeTitle: 'Superfan · Hockey quiz', headline: 'Hockey' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Pick your sport', headline: 'Pick your sport', others: 'Sports' },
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
              closer: { text: 'The clutch player' },
              wall: { text: 'The wall on defense' },
              brain: { text: 'The brain running it all' },
              heart: { text: 'The heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, a name that carries weight' },
              hometown: { text: "The city's team, fans who never leave" },
              modern: { text: 'Modern, full of style' },
              underdog: { text: 'A lovable underdog, fans who believe' },
            },
          },
          rooting: {
            text: 'How do you like to root for a team?',
            options: {
              dynasty: { text: 'Winning all the time, titles every year' },
              first_title: { text: 'Rooting for the first title' },
              loyal: { text: 'Always there, win or lose' },
              show: { text: 'A show on the field, fun to watch' },
              crowd: { text: 'A deafening home crowd' },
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
              offense: { text: 'Lots of points, high-flying offense' },
              defense: { text: 'A tight game, defense in control' },
              physical: { text: 'A strong running game and big hits' },
              balanced: { text: 'A balanced game, decided at the end' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill' },
              seafood: { text: 'Seafood, nice and fresh' },
              pizza: { text: 'Pizza, deep dish or thin crust' },
              spicy: { text: 'Spicy food, full of flavor' },
              burger: { text: 'A loaded burger or sandwich' },
            },
          },
          mascot: {
            text: 'What would your mascot be like?',
            options: {
              power: { text: 'Brute force, scary strong' },
              hunter: { text: "A hunter's instinct, sharp eyes" },
              speed: { text: 'Speed, nobody catches it' },
              warrior: { text: 'Warrior spirit, ready for battle' },
              roots: { text: 'Local roots, true to the city' },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city' },
              working: { text: 'A hardworking city, crazy about sports' },
              sun: { text: 'Sun and heat all year round' },
              cold: { text: 'A cold city, with snow and tradition' },
            },
          },
          popularity: {
            text: 'Popular team or under the radar?',
            options: {
              popular: { text: 'Popular, lots of fans to root with' },
              either: { text: 'Either way works for me' },
              hidden_gem: { text: 'Under the radar, close-knit fans' },
            },
          },
          music: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road' },
              jazz: { text: 'Jazz and blues, music with history' },
              rock: { text: 'Rock, guitar and attitude' },
              hip_hop: { text: 'Hip hop and trap, the sound of the streets' },
              pop: { text: 'Pop, with a big-show feel' },
            },
          },
        },
        profiles: {
          player: { closer: 'clutch player', wall: 'the wall', brain: 'running the show', heart: 'heart of the team' },
          identity: { underdog: 'underdog believer', traditional: 'all about tradition', hometown: 'hometown fan', modern: 'pure style' },
          rooting: { dynasty: 'only titles matter', loyal: 'always there', show: 'here for the show', first_title: 'chasing a first title', crowd: 'loud-stadium fan' },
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
              ace: { text: 'The one who dominates on the mound' },
              slugger: { text: 'The one who hits it out of the park' },
              all_around: { text: 'The one who does it all on the field' },
              heart: { text: 'The heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, a name that carries weight' },
              modern: { text: 'Modern, full of style' },
              hometown: { text: 'The city\'s team, fans who never leave' },
              underdog: { text: 'A lovable underdog, fans who believe' },
            },
          },
          rooting: {
            text: 'How do you like to root for a team?',
            options: {
              dynasty: { text: 'Winning all the time, titles every year' },
              first_title: { text: 'Rooting for the first title' },
              loyal: { text: 'Always there, win or lose' },
              show: { text: 'A show on the field, fun to watch' },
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
              power: { text: 'Power and home runs' },
              pitching: { text: 'Dominant pitching' },
              speed: { text: 'Speed and stolen bases' },
              balanced: { text: 'A balanced game, decided at the end' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill' },
              seafood: { text: 'Seafood, nice and fresh' },
              pizza: { text: 'Pizza, deep dish or thin crust' },
              spicy: { text: 'Spicy food, full of flavor' },
              burger: { text: 'A loaded burger or sandwich' },
            },
          },
          values: {
            text: 'What matters most to you?',
            options: {
              trophies: { text: 'Titles on the shelf' },
              history: { text: 'A long history, real roots' },
              crowd: { text: 'A packed ballpark, a crowd that lifts the team' },
              rising: { text: 'A team on the rise, a bright future' },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city' },
              working: { text: 'A hardworking city, crazy about sports' },
              beach: { text: 'A beach city, sun and heat' },
              cold: { text: 'A cold city, with snow and tradition' },
            },
          },
          popularity: {
            text: 'Popular team or under the radar?',
            options: {
              popular: { text: 'Popular, lots of fans to root with' },
              hidden_gem: { text: 'Under the radar, close-knit fans' },
              either: { text: 'Either way works for me' },
            },
          },
          music: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road' },
              jazz: { text: 'Jazz and blues, music with history' },
              rock: { text: 'Rock, guitar and attitude' },
              hip_hop: { text: 'Hip hop and trap, the sound of the streets' },
              pop: { text: 'Pop, with a big-show feel' },
            },
          },
        },
        profiles: {
          player: { ace: 'pitching fan', slugger: 'home run fan', all_around: 'does it all', heart: 'heart of the team' },
          identity: { traditional: 'all about tradition', modern: 'pure style', hometown: 'hometown fan', underdog: 'underdog believer' },
          rooting: { dynasty: 'only titles matter', first_title: 'chasing a first title', loyal: 'always there', show: 'here for the show' },
          values: { trophies: 'titles on the shelf', history: 'old-school fan', crowd: 'loves a packed park', rising: 'eyes on the future' },
        },
      },
    },
    nba: {
      games: { stadiums: 'Arenas' },
      gameTitles: { stadiums: 'Arenas Challenge' },
      gameDescriptions: { stadiums: 'Name the team that plays in each arena.' },
      conferences: { East: 'Eastern Conference', West: 'Western Conference' },
      // The NBA's own finder words. Like baseball, no `fanbase` string: not every team has a settled fanbase nickname.
      finder: {
        questions: {
          player: {
            text: 'Who would you be on the court?',
            options: {
              clutch: { text: 'The one who hits the last-second shot' },
              playmaker: { text: 'The one who runs the offense' },
              wall: { text: 'The wall under the basket' },
              heart: { text: 'The heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, a name that carries weight' },
              modern: { text: 'Modern, full of style' },
              hometown: { text: 'The city\'s team, fans who never leave' },
              underdog: { text: 'A lovable underdog, fans who believe' },
            },
          },
          rooting: {
            text: 'How do you like to root for a team?',
            options: {
              dynasty: { text: 'Winning all the time, titles every year' },
              first_title: { text: 'Rooting for the first title' },
              loyal: { text: 'Always there, win or lose' },
              show: { text: 'A show on the court, fun to watch' },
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
              threes: { text: 'Raining threes' },
              defense: { text: 'Tough, hard-fought defense' },
              fast_break: { text: 'Fast breaks and dunks' },
              team_ball: { text: 'Quick passing, team basketball' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill' },
              seafood: { text: 'Seafood, nice and fresh' },
              pizza: { text: 'Pizza, deep dish or thin crust' },
              spicy: { text: 'Spicy food, full of flavor' },
              burger: { text: 'A loaded burger or sandwich' },
            },
          },
          values: {
            text: 'What matters most to you?',
            options: {
              trophies: { text: 'Titles on the shelf' },
              history: { text: 'A long history, real roots' },
              crowd: { text: 'A packed arena, a crowd that lifts the team' },
              rising: { text: 'A team on the rise, a bright future' },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city' },
              working: { text: 'A hardworking city, crazy about sports' },
              sun: { text: 'Sun and heat all year round' },
              cold: { text: 'A cold city, with snow and tradition' },
            },
          },
          popularity: {
            text: 'Popular team or under the radar?',
            options: {
              popular: { text: 'Popular, lots of fans to root with' },
              hidden_gem: { text: 'Under the radar, close-knit fans' },
              either: { text: 'Either way works for me' },
            },
          },
          music: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road' },
              jazz: { text: 'Jazz and blues, music with history' },
              rock: { text: 'Rock, guitar and attitude' },
              hip_hop: { text: 'Hip hop and trap, the sound of the streets' },
              pop: { text: 'Pop, with a big-show feel' },
            },
          },
        },
        profiles: {
          player: { clutch: 'clutch player', playmaker: 'running the show', wall: 'the wall', heart: 'heart of the team' },
          identity: { traditional: 'all about tradition', modern: 'pure style', hometown: 'hometown fan', underdog: 'underdog believer' },
          rooting: { dynasty: 'only titles matter', first_title: 'chasing a first title', loyal: 'always there', show: 'here for the show' },
          values: { trophies: 'titles on the shelf', history: 'old-school fan', crowd: 'loves a packed arena', rising: 'eyes on the future' },
        },
      },
    },
    nhl: {
      games: { stadiums: 'Arenas' },
      gameTitles: { stadiums: 'Arenas Challenge' },
      gameDescriptions: { stadiums: 'Name the team that plays in each arena.' },
      conferences: { East: 'Eastern Conference', West: 'Western Conference' },
      // The NHL's own finder words. Like baseball, no `fanbase` string.
      finder: {
        questions: {
          player: {
            text: 'Who would you be on the ice?',
            options: {
              clutch: { text: 'The one who scores the winning goal' },
              playmaker: { text: 'The one with the perfect pass' },
              wall: { text: 'The wall in goal' },
              heart: { text: 'The heart of the team' },
            },
          },
          identity: {
            text: 'What kind of team fits you?',
            options: {
              traditional: { text: 'Traditional, a name that carries weight' },
              modern: { text: 'Modern, full of style' },
              hometown: { text: 'The city\'s team, fans who never leave' },
              underdog: { text: 'A lovable underdog, fans who believe' },
            },
          },
          rooting: {
            text: 'How do you like to root for a team?',
            options: {
              dynasty: { text: 'Winning all the time, titles every year' },
              first_title: { text: 'Rooting for the first title' },
              loyal: { text: 'Always there, win or lose' },
              show: { text: 'A show on the ice, fun to watch' },
            },
          },
          colors: {
            text: 'What color jersey would you wear?',
            options: {
              red: { text: 'Red' },
              orange: { text: 'Orange' },
              gold: { text: 'Yellow or gold' },
              green: { text: 'Green' },
              teal: { text: 'Teal' },
              blue: { text: 'Blue' },
              black: { text: 'Black' },
              silver: { text: 'Silver' },
            },
          },
          style: {
            text: 'What kind of game do you like to watch?',
            options: {
              goals: { text: 'Lots of goals' },
              hits: { text: 'Physical hockey, big hits' },
              speed: { text: 'Speed and fast breaks' },
              defense: { text: 'Tight defense, a hot goalie' },
            },
          },
          food: {
            text: "What's on your plate?",
            options: {
              barbecue: { text: 'Barbecue, meat on the grill' },
              seafood: { text: 'Seafood, nice and fresh' },
              pizza: { text: 'Pizza, deep dish or thin crust' },
              spicy: { text: 'Spicy food, full of flavor' },
              burger: { text: 'A loaded burger or sandwich' },
            },
          },
          values: {
            text: 'What matters most to you?',
            options: {
              trophies: { text: 'Titles on the shelf' },
              history: { text: 'A long history, real roots' },
              crowd: { text: 'A packed arena, a crowd that lifts the team' },
              rising: { text: 'A team on the rise, a bright future' },
            },
          },
          city: {
            text: 'Which city fits you?',
            options: {
              big: { text: 'A big, famous city' },
              working: { text: 'A hardworking city, crazy about sports' },
              sun: { text: 'Sun and heat all year round' },
              cold: { text: 'A cold city, with snow and tradition' },
            },
          },
          popularity: {
            text: 'Popular team or under the radar?',
            options: {
              popular: { text: 'Popular, lots of fans to root with' },
              hidden_gem: { text: 'Under the radar, close-knit fans' },
              either: { text: 'Either way works for me' },
            },
          },
          music: {
            text: "What's playing in your headphones?",
            options: {
              country: { text: 'Country, guitar and the open road' },
              jazz: { text: 'Jazz and blues, music with history' },
              rock: { text: 'Rock, guitar and attitude' },
              hip_hop: { text: 'Hip hop and trap, the sound of the streets' },
              pop: { text: 'Pop, with a big-show feel' },
            },
          },
        },
        profiles: {
          player: { clutch: 'clutch player', playmaker: 'running the show', wall: 'the wall', heart: 'heart of the team' },
          identity: { traditional: 'all about tradition', modern: 'pure style', hometown: 'hometown fan', underdog: 'underdog believer' },
          rooting: { dynasty: 'only titles matter', first_title: 'chasing a first title', loyal: 'always there', show: 'here for the show' },
          values: { trophies: 'titles on the shelf', history: 'old-school fan', crowd: 'loves a packed arena', rising: 'eyes on the future' },
        },
      },
    },
  },
  best: (score) => `Best ${score}`,
  play: 'Play',
  new: 'NEW',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  games: { teams: 'Teams', cities: 'Cities', stadiums: 'Stadiums', divisions: 'Divisions', conferences: 'Conferences', draft: 'Draft', 'find-your-team': 'Which team fits you?' },
  gameTitles: { teams: 'Teams Challenge', cities: 'Cities Challenge', stadiums: 'Stadiums Challenge', divisions: 'Divisions Challenge', conferences: 'Conferences Challenge', draft: 'Draft Challenge', 'find-your-team': 'Which team fits you?' },
  gameDescriptions: {
    teams: 'Name the team from its city and colors.',
    cities: 'Name where each team is from.',
    stadiums: 'Name the team that plays in each stadium.',
    divisions: "Name each team's division.",
    conferences: 'Sort the teams into their divisions.',
    draft: 'Name the team that drafted each star.',
    'find-your-team': 'Your personality and taste will tell.',
  },
  ask: { teams: 'Which team?', cities: 'Where are they from?', stadiums: 'Who plays here?', divisions: 'Which division?', draft: 'Who drafted him?' },
  // Draft: the pick under the player's name, and the end-screen line.
  // The pick stays on one line (no-break spaces); the end line names the team that made the pick (`draft.team`, when
  // it was called differently then: "Florida Marlins").
  draftPick: ({ position, year, pick }) => `${position} · ${year} · No.\u00a0${pick}\u00a0overall`,
  draftContext: (team, teamName) => `${team.draft.player}\u00a0· ${team.draft.position}\u00a0· ${team.draft.team ?? teamName}\u00a0· ${team.draft.year}, No.\u00a0${team.draft.pick}\u00a0overall`,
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
    tieWonPerfect: ({ title, score, time, friendTime }) => `Perfect score in the ${title} on Superfan: ${score} 🥇 in ${time}, faster than your ${friendTime}. Your turn!`,
    tieLostPerfect: ({ title, score, time, friendTime }) => `Perfect score in the ${title} on Superfan: ${score} 🥇 in ${time}, but your ${friendTime} was faster. Rematch?`,
  },
  // Which team fits you?: an affinity quiz of personality and taste, not a knowledge game. Only the words every
  // league shares live here (the share text among them); each league's questions, options and
  // profiles are under leagues.<league>.finder above, and its scoring matrix is league data
  // (leagues/<league>/finder.json). See finderText in js/i18n.js.
  finder: {
    title: 'Which team fits you?',
    find: 'Find out',
    mine: 'My match',
    yours: 'And yours?',
    back: 'Back',
    suspense: 'Your match is…',
    alsoFit: 'These also fit you',
    shareBtn: 'Share',
    share: ({ team, pct }) => `My Superfan match: ${team}, ${pct}%! And yours?`,
    whyMatch: 'Why this match?',
    // Under the expander's title: what is inside. Only the answers that fit are listed, so it promises no more.
    whyHint: 'See the answers that fit',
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
    'Superfan is a free, educational fan project. It is not affiliated with, endorsed by or sponsored by the NFL, MLB, NBA, NHL or any team. Team names and logos are trademarks of their respective owners.',
    'For removal requests, contact andresuman@gmail.com.',
    'Visits are counted anonymously, without cookies. Your best scores and matches stay on this device.',
    'Icons: Phosphor Icons (MIT). Font: Barlow Condensed (SIL Open Font License).',
  ],
};
