// "seus 23 acertos", but "seu 1 acerto".
const seus = (n) => (n === 1 ? 'seu 1 acerto' : `seus ${n} acertos`);

// A division that does not carry its conference needs the word to read as one, as Brazilian media says it:
// "Divisão do Atlântico", "Divisão do Pacífico", but "Divisão Sudeste" (alone, a region of Brazil).
const fullDivision = (name) => (name.includes(' ') ? name : `${/co$/.test(name) ? 'Divisão do' : 'Divisão'} ${name}`);

export default {
  fullDivision,
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Futebol americano', homeTitle: 'Superfan · Quiz de futebol americano', headline: 'Futebol americano' },
    basketball: { name: 'Basquete', homeTitle: 'Superfan · Quiz de basquete', headline: 'Basquete' },
    baseball: { name: 'Beisebol', homeTitle: 'Superfan · Quiz de beisebol', headline: 'Beisebol' },
    hockey: { name: 'Hóquei', homeTitle: 'Superfan · Quiz de hóquei', headline: 'Hóquei' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Escolha seu esporte', headline: 'Escolha seu esporte', others: 'Esportes' },
  // The label over the game tiles on a league home: the finder banner above them is not a challenge.
  challenges: 'Desafios',
  // A league's own names for a game: in the MLB, the two conferences are the leagues (AL and NL).
  leagues: {
    nfl: {
      // The NFL's own finder words: its questions, profiles and the
      // fanbase nickname line (baseball has none, so the MLB block below omits it).
      finder: {
        fanbase: ({ nickname }) => `Na arquibancada: ${nickname}`,
        questions: {
          player: {
            text: 'Quem você seria em campo?',
            options: {
              closer: { text: 'Quem decide o jogo' },
              wall: { text: 'O paredão da defesa' },
              brain: { text: 'O cérebro que organiza tudo' },
              heart: { text: 'O coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada' },
              hometown: { text: 'Time da cidade, torcida que não abandona' },
              modern: { text: 'Moderno, cheio de estilo' },
              underdog: { text: 'Azarão simpático, torcida que acredita' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos' },
              first_title: { text: 'Torcer pelo primeiro título' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo' },
              show: { text: 'Show em campo, jogo bonito de ver' },
              crowd: { text: 'Caldeirão, torcida que empurra' },
            },
          },
          colors: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              red: { text: 'Vermelho' },
              orange: { text: 'Laranja' },
              gold: { text: 'Amarelo ou dourado' },
              green: { text: 'Verde' },
              blue: { text: 'Azul' },
              purple: { text: 'Roxo' },
              black: { text: 'Preto' },
              silver: { text: 'Prata' },
            },
          },
          style: {
            text: 'Que jogo você gosta de ver?',
            options: {
              offense: { text: 'Muitos pontos, ataque voando' },
              defense: { text: 'Jogo pegado, defesa dominando' },
              physical: { text: 'Corrida com a bola, muita pancada' },
              balanced: { text: 'Jogo equilibrado, decidido no fim' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa' },
              seafood: { text: 'Frutos do mar bem fresquinhos' },
              pizza: { text: 'Pizza, massa e queijo' },
              spicy: { text: 'Comida apimentada, cheia de tempero' },
              burger: { text: 'Hambúrguer ou sanduíche caprichado' },
            },
          },
          mascot: {
            text: 'Como seria o seu mascote?',
            options: {
              power: { text: 'Força bruta, de botar medo' },
              hunter: { text: 'Garra de caçador, olhar afiado' },
              speed: { text: 'Velocidade, ninguém alcança' },
              warrior: { text: 'Espírito guerreiro, pronto pra batalha' },
              roots: { text: 'Raiz da cidade, a cara do lugar' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte' },
              sun: { text: 'Sol e calor o ano todo' },
              cold: { text: 'Cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou menos badalado?',
            options: {
              popular: { text: 'Popular, muita gente torcendo junto' },
              either: { text: 'Pra mim, tanto faz' },
              hidden_gem: { text: 'Menos badalado, torcida unida' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada' },
              jazz: { text: 'Jazz e blues, som com história' },
              rock: { text: 'Rock, guitarra e atitude' },
              hip_hop: { text: 'Hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão' },
            },
          },
        },
        profiles: {
          player: { closer: 'quem decide', wall: 'paredão', brain: 'cérebro do time', heart: 'coração do time' },
          identity: { underdog: 'fã do azarão', traditional: 'fã de camisa pesada', hometown: 'fã da cidade', modern: 'puro estilo' },
          rooting: { dynasty: 'só título interessa', loyal: 'sempre presente', show: 'fã do show', first_title: 'sonha com o 1º título', crowd: 'fã de caldeirão' },
        },
      },
    },
    mlb: {
      games: { conferences: 'Ligas' },
      gameTitles: { conferences: 'Desafio das Ligas' },
      conferences: { AL: 'Liga Americana', NL: 'Liga Nacional' },
      // The MLB's own finder words: its questions and profiles.
      // There is deliberately no `fanbase` string: baseball has no fanbase nickname line.
      finder: {
        questions: {
          player: {
            text: 'Quem você seria em campo?',
            options: {
              ace: { text: 'Quem domina o arremesso' },
              slugger: { text: 'Quem manda a bola pra arquibancada' },
              all_around: { text: 'Quem faz tudo bem em campo' },
              heart: { text: 'O coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada' },
              modern: { text: 'Moderno, cheio de estilo' },
              hometown: { text: 'Time da cidade, torcida que não abandona' },
              underdog: { text: 'Azarão simpático, torcida que acredita' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos' },
              first_title: { text: 'Torcer pelo primeiro título' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo' },
              show: { text: 'Show em campo, jogo bonito de ver' },
            },
          },
          colors: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              red: { text: 'Vermelho' },
              orange: { text: 'Laranja' },
              gold: { text: 'Amarelo ou dourado' },
              green: { text: 'Verde' },
              blue: { text: 'Azul' },
              purple: { text: 'Roxo' },
              brown: { text: 'Marrom' },
              black: { text: 'Preto' },
            },
          },
          style: {
            text: 'Que jogo você gosta de ver?',
            options: {
              power: { text: 'Força e home run' },
              pitching: { text: 'Arremesso dominante' },
              speed: { text: 'Velocidade e base roubada' },
              balanced: { text: 'Jogo equilibrado, decidido no fim' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa' },
              seafood: { text: 'Frutos do mar bem fresquinhos' },
              pizza: { text: 'Pizza, massa e queijo' },
              spicy: { text: 'Comida apimentada, cheia de tempero' },
              burger: { text: 'Hambúrguer ou sanduíche caprichado' },
            },
          },
          values: {
            text: 'O que pesa mais pra você?',
            options: {
              trophies: { text: 'Títulos na prateleira' },
              history: { text: 'História longa, raiz de verdade' },
              crowd: { text: 'Estádio cheio, torcida que empurra' },
              rising: { text: 'Time subindo, futuro promissor' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte' },
              beach: { text: 'Cidade de praia, sol e calor' },
              cold: { text: 'Cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou menos badalado?',
            options: {
              popular: { text: 'Popular, muita gente torcendo junto' },
              hidden_gem: { text: 'Menos badalado, torcida unida' },
              either: { text: 'Pra mim, tanto faz' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada' },
              jazz: { text: 'Jazz e blues, som com história' },
              rock: { text: 'Rock, guitarra e atitude' },
              hip_hop: { text: 'Hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão' },
            },
          },
        },
        profiles: {
          player: { ace: 'fã de pitcher', slugger: 'fã de home run', all_around: 'versátil', heart: 'coração do time' },
          identity: { traditional: 'fã de camisa pesada', modern: 'puro estilo', hometown: 'fã da cidade', underdog: 'fã do azarão' },
          rooting: { dynasty: 'só título interessa', first_title: 'sonha com o 1º título', loyal: 'sempre presente', show: 'fã do show' },
          values: { trophies: 'coleção de títulos', history: 'fã raiz', crowd: 'fã de estádio cheio', rising: 'olho no futuro' },
        },
      },
    },
    nba: {
      games: { stadiums: 'Arenas' },
      gameTitles: { stadiums: 'Desafio das Arenas' },
      gameDescriptions: { stadiums: 'Acerte quem joga em cada arena.' },
      conferences: { East: 'Conferência Leste', West: 'Conferência Oeste' },
      // The NBA's own finder words. Like baseball, no `fanbase` string: not every team has a settled fanbase nickname.
      finder: {
        questions: {
          player: {
            text: 'Quem você seria em quadra?',
            options: {
              clutch: { text: 'Quem decide no último segundo' },
              playmaker: { text: 'Quem faz o time jogar' },
              wall: { text: 'O paredão do garrafão' },
              heart: { text: 'O coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada' },
              modern: { text: 'Moderno, cheio de estilo' },
              hometown: { text: 'Time da cidade, torcida que não abandona' },
              underdog: { text: 'Azarão simpático, torcida que acredita' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos' },
              first_title: { text: 'Torcer pelo primeiro título' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo' },
              show: { text: 'Show em quadra, jogo bonito de ver' },
            },
          },
          colors: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              red: { text: 'Vermelho' },
              orange: { text: 'Laranja' },
              gold: { text: 'Amarelo ou dourado' },
              green: { text: 'Verde' },
              blue: { text: 'Azul' },
              purple: { text: 'Roxo' },
              black: { text: 'Preto' },
              silver: { text: 'Prata' },
            },
          },
          style: {
            text: 'Que jogo você gosta de ver?',
            options: {
              threes: { text: 'Chuva de bolas de três' },
              defense: { text: 'Defesa forte, jogo duro' },
              fast_break: { text: 'Contra-ataque e enterradas' },
              team_ball: { text: 'Passe rápido, jogo coletivo' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa' },
              seafood: { text: 'Frutos do mar bem fresquinhos' },
              pizza: { text: 'Pizza, massa e queijo' },
              spicy: { text: 'Comida apimentada, cheia de tempero' },
              burger: { text: 'Hambúrguer ou sanduíche caprichado' },
            },
          },
          values: {
            text: 'O que pesa mais pra você?',
            options: {
              trophies: { text: 'Títulos na prateleira' },
              history: { text: 'História longa, raiz de verdade' },
              crowd: { text: 'Arena cheia, torcida que empurra' },
              rising: { text: 'Time subindo, futuro promissor' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte' },
              sun: { text: 'Sol e calor o ano todo' },
              cold: { text: 'Cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou menos badalado?',
            options: {
              popular: { text: 'Popular, muita gente torcendo junto' },
              hidden_gem: { text: 'Menos badalado, torcida unida' },
              either: { text: 'Pra mim, tanto faz' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada' },
              jazz: { text: 'Jazz e blues, som com história' },
              rock: { text: 'Rock, guitarra e atitude' },
              hip_hop: { text: 'Hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão' },
            },
          },
        },
        profiles: {
          player: { clutch: 'quem decide', playmaker: 'cérebro do time', wall: 'paredão', heart: 'coração do time' },
          identity: { traditional: 'fã de camisa pesada', modern: 'puro estilo', hometown: 'fã da cidade', underdog: 'fã do azarão' },
          rooting: { dynasty: 'só título interessa', first_title: 'sonha com o 1º título', loyal: 'sempre presente', show: 'fã do show' },
          values: { trophies: 'coleção de títulos', history: 'fã raiz', crowd: 'fã de arena cheia', rising: 'olho no futuro' },
        },
      },
    },
    nhl: {
      games: { stadiums: 'Arenas' },
      gameTitles: { stadiums: 'Desafio das Arenas' },
      gameDescriptions: { stadiums: 'Acerte quem joga em cada arena.' },
      conferences: { East: 'Conferência Leste', West: 'Conferência Oeste' },
      // The NHL's own finder words. Like baseball, no `fanbase` string.
      finder: {
        questions: {
          player: {
            text: 'Quem você seria no gelo?',
            options: {
              clutch: { text: 'Quem faz o gol decisivo' },
              playmaker: { text: 'Quem dá o passe perfeito' },
              wall: { text: 'O paredão no gol' },
              heart: { text: 'O coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada' },
              modern: { text: 'Moderno, cheio de estilo' },
              hometown: { text: 'Time da cidade, torcida que não abandona' },
              underdog: { text: 'Azarão simpático, torcida que acredita' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos' },
              first_title: { text: 'Torcer pelo primeiro título' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo' },
              show: { text: 'Show no gelo, jogo bonito de ver' },
            },
          },
          colors: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              red: { text: 'Vermelho' },
              orange: { text: 'Laranja' },
              gold: { text: 'Amarelo ou dourado' },
              green: { text: 'Verde' },
              teal: { text: 'Turquesa' },
              blue: { text: 'Azul' },
              black: { text: 'Preto' },
              silver: { text: 'Prata' },
            },
          },
          style: {
            text: 'Que jogo você gosta de ver?',
            options: {
              goals: { text: 'Chuva de gols' },
              hits: { text: 'Jogo físico, trombada na borda' },
              speed: { text: 'Velocidade e contra-ataque' },
              defense: { text: 'Defesa fechada, goleiro inspirado' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa' },
              seafood: { text: 'Frutos do mar bem fresquinhos' },
              pizza: { text: 'Pizza, massa e queijo' },
              spicy: { text: 'Comida apimentada, cheia de tempero' },
              burger: { text: 'Hambúrguer ou sanduíche caprichado' },
            },
          },
          values: {
            text: 'O que pesa mais pra você?',
            options: {
              trophies: { text: 'Títulos na prateleira' },
              history: { text: 'História longa, raiz de verdade' },
              crowd: { text: 'Arena cheia, torcida que empurra' },
              rising: { text: 'Time subindo, futuro promissor' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte' },
              sun: { text: 'Sol e calor o ano todo' },
              cold: { text: 'Cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou menos badalado?',
            options: {
              popular: { text: 'Popular, muita gente torcendo junto' },
              hidden_gem: { text: 'Menos badalado, torcida unida' },
              either: { text: 'Pra mim, tanto faz' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada' },
              jazz: { text: 'Jazz e blues, som com história' },
              rock: { text: 'Rock, guitarra e atitude' },
              hip_hop: { text: 'Hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão' },
            },
          },
        },
        profiles: {
          player: { clutch: 'quem decide', playmaker: 'cérebro do time', wall: 'paredão', heart: 'coração do time' },
          identity: { traditional: 'fã de camisa pesada', modern: 'puro estilo', hometown: 'fã da cidade', underdog: 'fã do azarão' },
          rooting: { dynasty: 'só título interessa', first_title: 'sonha com o 1º título', loyal: 'sempre presente', show: 'fã do show' },
          values: { trophies: 'coleção de títulos', history: 'fã raiz', crowd: 'fã de arena cheia', rising: 'olho no futuro' },
        },
      },
    },
  },
  best: (score) => `Recorde ${score}`,
  play: 'Jogar',
  new: 'NOVO',
  // Division names keep the conference and translate the direction: "AFC East" shows as "AFC Leste".
  directions: {
    East: 'Leste', West: 'Oeste', North: 'Norte', South: 'Sul', Central: 'Central',
    Atlantic: 'Atlântico', Metropolitan: 'Metropolitana', Pacific: 'Pacífico', Northwest: 'Noroeste', Southeast: 'Sudeste', Southwest: 'Sudoeste',
  },
  levels: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' },
  games: { teams: 'Times', cities: 'Cidades', stadiums: 'Estádios', divisions: 'Divisões', conferences: 'Conferências', draft: 'Draft', 'find-your-team': 'Que time combina com você?' },
  gameTitles: { teams: 'Desafio dos Times', cities: 'Desafio das Cidades', stadiums: 'Desafio dos Estádios', divisions: 'Desafio das Divisões', conferences: 'Desafio das Conferências', draft: 'Desafio do Draft', 'find-your-team': 'Que time combina com você?' },
  gameDescriptions: {
    teams: 'Acerte o time pela cidade e pelas cores.',
    cities: 'Acerte de onde é cada time.',
    stadiums: 'Acerte quem joga em cada estádio.',
    divisions: 'Acerte a divisão de cada time.',
    conferences: 'Monte as divisões com os times.',
    draft: 'Acerte quem draftou cada craque.',
    'find-your-team': 'Seu jeito e seus gostos dizem qual.',
  },
  ask: { teams: 'Qual é o time?', cities: 'De onde é o time?', stadiums: 'Quem joga aqui?', divisions: 'Qual é a divisão?', draft: 'Quem draftou?' },
  // Draft: the pick under the player's name, and the end-screen line.
  // The pick stays on one line (no-break spaces); the end line names the team that made the pick (`draft.team`, when
  // it was called differently then: "Florida Marlins").
  draftPick: ({ position, year, pick }) => `${position} · ${year} · ${pick}ª\u00a0escolha\u00a0geral`,
  draftContext: (team, teamName) => `${team.draft.player}\u00a0· ${team.draft.position}\u00a0· ${team.draft.team ?? teamName}\u00a0· ${team.draft.year}, ${team.draft.pick}ª\u00a0escolha\u00a0geral`,
  // Conferences: one board per conference, the divisions built from its logos.
  board: {
    label: (conference, n, of) => `${conference} · ${n} de ${of}`,
    first: 'Escolha um time',
    next: 'Escolha outro time',
    who: (division) => `Quem mais é da ${fullDivision(division)}?`,
  },
  medals: { bronze: 'bronze', silver: 'prata', gold: 'ouro' },
  reactions: {
    beat: 'Superou!', wonOnTime: 'Ganhou no tempo!', almost: 'Quase!', notThisTime: 'Não foi dessa vez',
    close: (medal) => `Quase ${medal}!`, great: 'Mandou bem!', good: 'Boa!', warm: 'Tá esquentando!', start: 'Não desanima!' },
  newRecord: 'Novo recorde!',
  again: 'De novo',
  rematch: 'Revanche',
  challenge: 'Desafiar',
  home: 'Início',
  vsFriend: (diff) => `${diff > 0 ? '+' : '−'}${Math.abs(diff)} vs desafiante`,
  // A tie on score is decided on time, so both times show: yours first, then the friend's.
  // The headline already says who won.
  // On the gold screen there is no headline, so the chip says who won (won: true or false).
  tie: (mine, theirs, won) =>
    won === undefined ? (mine === theirs ? `Empate · ${mine}` : `Empate · ${mine} × ${theirs}`) : `${won ? 'Ganhou' : 'Perdeu'} no tempo · ${mine} × ${theirs}`,
  superfan: 'Você é Superfan!',
  perfectScore: (score) => `Gabaritou: ${score}`,
  faster: 'Consegue mais rápido?',
  numberToBeat: 'Marca a bater',
  // A perfect score can only be beaten on time.
  timeToBeat: 'Tempo a bater',
  inTime: (time) => `em ${time}`,
  challengeTitle: 'Topa?',
  loadError: 'Não foi possível carregar o jogo. Confira sua conexão.',
  retry: 'Tentar de novo',
  accept: 'Bora!',
  allGames: 'Ver todos os desafios',
  quit: 'Sair',
  copied: 'Copiado! Cole na conversa.',
  shareFailed: 'Não deu pra compartilhar. Tente de novo.',
  sr: {
    tile: ({ game, level, score, total, medal, time, fresh }) =>
      [game, level, score == null ? fresh && 'novo' : `recorde ${score} de ${total}`, medal, time].filter(Boolean).join(', '),
    yourAnswer: 'Sua resposta:',
    rightAnswer: 'Resposta certa:',
    right: (score, total) => `Certo! ${score} de ${total}.`,
    medal: (medal) => `Medalha de ${medal === 'bronze' ? 'bronze' : 'prata'}!`,
    wrong: (answer) => `Errou. A resposta era ${answer}.`,
    progress: 'Progresso',
    language: 'English',
  },
  share: {
    // title: "Desafio das Divisões"; score: "19/32"; medal: " 🥉" or ""; friend: the friend's score; time: "1:48".
    normal: ({ title, score, medal }) => `Fiz ${score}${medal} no ${title} do Superfan. Consegue me superar?`,
    perfect: ({ title, score, time }) => `Gabaritei o ${title} do Superfan: ${score} 🥇 em ${time}. Consegue mais rápido?`,
    beat: ({ title, friend, score, medal }) => `Bati ${seus(friend)} no ${title} do Superfan: fiz ${score}${medal}. Sua vez!`,
    beatPerfect: ({ title, friend, score, time }) => `Bati ${seus(friend)} no ${title} do Superfan: gabaritei ${score} 🥇 em ${time}. Sua vez!`,
    lost: ({ title, friend, score, medal }) => `Fiz ${score}${medal} no ${title} do Superfan e não bati ${seus(friend)}. Revanche?`,
    tieWon: ({ title, friend }) => `Empatei com ${seus(friend)} no ${title} do Superfan e ganhei no tempo. Sua vez!`,
    tieLost: ({ title, friend }) => `Empatei com ${seus(friend)} no ${title} do Superfan, mas perdi no tempo. Revanche?`,
    // Both perfect: the race was on time, so both times show. friendTime: the friend's time.
    tieWonPerfect: ({ title, score, time, friendTime }) => `Gabaritei o ${title} do Superfan: ${score} 🥇 em ${time}, mais rápido que seus ${friendTime}. Sua vez!`,
    tieLostPerfect: ({ title, score, time, friendTime }) => `Gabaritei o ${title} do Superfan: ${score} 🥇 em ${time}, mas seus ${friendTime} foram mais rápidos. Revanche?`,
  },
  // Which team fits you?: an affinity quiz of personality and taste, not a knowledge game. Only the words every
  // league shares live here (the share text among them); each league's questions, options and
  // profiles are under leagues.<league>.finder above, and its scoring matrix is league data
  // (leagues/<league>/finder.json). See finderText in js/i18n.js.
  finder: {
    title: 'Que time combina com você?',
    find: 'Descobrir',
    mine: 'Meu match',
    yours: 'E o seu?',
    back: 'Voltar',
    suspense: 'Seu match é…',
    alsoFit: 'Também combinam com você',
    shareBtn: 'Compartilhar',
    share: ({ team, pct }) => `Meu match no Superfan: ${team}, ${pct}%! E o seu?`,
    whyMatch: 'Por que esse match?',
    // Under the expander's title: what is inside. Only the answers that fit are listed, so it promises no more.
    whyHint: 'Veja as respostas que combinaram',
    fit: { strong: 'Combinou muito', some: 'Combinou um pouco' },
  },
  footer: 'Projeto de fã, sem vínculo com ligas ou times',
  by: 'por @andresuman',
  madeBy: 'Feito por @andresuman',
  profile: (site) => `${site} de @andresuman`,
  repo: (site) => `Superfan no ${site}`,
  about: 'Sobre',
  aboutTitle: 'Sobre o Superfan',
  close: 'Fechar',
  aboutText: [
    'O Superfan é um projeto de fã, gratuito e educativo. Não tem vínculo, endosso ou patrocínio da NFL, da MLB, da NBA, da NHL ou de qualquer time. Nomes e logos dos times são marcas de seus donos.',
    'Para pedidos de remoção, escreva para andresuman@gmail.com.',
    'As visitas são contadas de forma anônima, sem cookies. Seus recordes e matches ficam só neste aparelho.',
    'Ícones: Phosphor Icons (MIT). Fonte: Barlow Condensed (SIL Open Font License).',
  ],
};
