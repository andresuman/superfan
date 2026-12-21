// "seus 23 acertos", but "seu 1 acerto".
const seus = (n) => (n === 1 ? 'seu 1 acerto' : `seus ${n} acertos`);

export default {
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Futebol americano', homeTitle: 'Superfan · Escolha seu desafio de futebol americano', headline: 'Futebol americano' },
    baseball: { name: 'Beisebol', homeTitle: 'Superfan · Escolha seu desafio de beisebol', headline: 'Beisebol' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Escolha seu esporte', headline: 'Escolha seu esporte', change: 'Trocar esporte' },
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
              closer: { text: 'Quem decide o jogo', reason: 'Você se vê como quem decide o jogo' },
              wall: { text: 'O paredão da defesa', reason: 'Você se vê como o paredão da defesa' },
              brain: { text: 'O cérebro que organiza tudo', reason: 'Você se vê como o cérebro do time' },
              heart: { text: 'O coração do time', reason: 'Você se vê como o coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada', reason: 'Você curte tradição e camisa pesada' },
              hometown: { text: 'Time da cidade, torcida que não abandona', reason: 'Você curte torcida local, que não abandona' },
              modern: { text: 'Moderno, cheio de estilo', reason: 'Você curte um time moderno, cheio de estilo' },
              underdog: { text: 'Azarão simpático, torcida que acredita', reason: 'Você curte um azarão simpático' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos', reason: 'Você curte time acostumado a ganhar' },
              first_title: { text: 'Torcer pelo primeiro título', reason: 'Você quer ver o primeiro título chegar' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo', reason: 'Você está sempre presente, ganhando ou perdendo' },
              show: { text: 'Show em campo, jogo bonito de ver', reason: 'Você quer show em campo' },
              crowd: { text: 'Caldeirão, torcida que empurra', reason: 'Você curte um caldeirão que empurra' },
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
              offense: { text: 'Muitos pontos, ataque voando', reason: 'Você curte ataque voando, muitos pontos' },
              defense: { text: 'Jogo pegado, defesa dominando', reason: 'Você curte defesa dominando' },
              physical: { text: 'Corrida com a bola, muita pancada', reason: 'Você curte corrida com a bola, muita pancada' },
              balanced: { text: 'Jogo equilibrado, decidido no fim', reason: 'Você curte jogo decidido no fim' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa', reason: 'Churrasco é a sua cara' },
              seafood: { text: 'Frutos do mar bem fresquinhos', reason: 'Frutos do mar são a sua cara' },
              pizza: { text: 'Pizza, massa e queijo', reason: 'Pizza é a sua cara' },
              spicy: { text: 'Comida apimentada, cheia de tempero', reason: 'Comida apimentada é a sua cara' },
              sandwich: { text: 'Sanduíche caprichado, bem recheado', reason: 'Sanduíche caprichado é a sua cara' },
            },
          },
          mascot: {
            text: 'Como seria o seu mascote?',
            options: {
              power: { text: 'Força bruta, de botar medo', reason: 'Seu mascote tem força bruta' },
              hunter: { text: 'Garra de caçador, olhar afiado', reason: 'Seu mascote tem garra de caçador' },
              speed: { text: 'Velocidade, ninguém alcança', reason: 'Seu mascote é pura velocidade' },
              warrior: { text: 'Espírito guerreiro, pronto pra batalha', reason: 'Seu mascote tem espírito guerreiro' },
              roots: { text: 'Raiz da cidade, a cara do lugar', reason: 'Seu mascote tem a cara da cidade' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa', reason: 'Você curte cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte', reason: 'Você curte cidade trabalhadora, apaixonada por esporte' },
              sun: { text: 'Sol e calor o ano todo', reason: 'Você curte sol e calor o ano todo' },
              cold: { text: 'Cidade fria, com neve e tradição', reason: 'Você curte cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou menos badalado?',
            options: {
              popular: { text: 'Popular, muita gente torcendo junto', reason: 'Você curte time popular, muita gente torcendo junto' },
              either: { text: 'Pra mim, tanto faz' },
              hidden_gem: { text: 'Menos badalado, torcida unida', reason: 'Você curte time menos badalado, de torcida unida' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada', reason: 'Seu som é country, violão e estrada' },
              jazz: { text: 'Jazz, blues e soul, som com história', reason: 'Seu som é jazz, blues e soul' },
              rock: { text: 'Rock, guitarra e atitude', reason: 'Seu som é rock, guitarra e atitude' },
              hip_hop: { text: 'Hip hop e trap, som da rua', reason: 'Seu som é hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão', reason: 'Seu som é pop de showzão' },
            },
          },
        },
        profiles: {
          player: { closer: 'quem decide', wall: 'paredão', brain: 'cérebro do time', heart: 'coração do time' },
          identity: { underdog: 'fã do azarão', traditional: 'fã de camisa pesada', hometown: 'time da cidade', modern: 'puro estilo' },
          rooting: { dynasty: 'só título interessa', loyal: 'sempre presente', show: 'fã do show', first_title: 'em busca do primeiro título', crowd: 'fã de caldeirão' },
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
              ace: { text: 'Quem domina o arremesso', reason: 'Você se vê dominando o arremesso' },
              slugger: { text: 'Quem manda a bola pra arquibancada', reason: 'Você se vê mandando a bola pra arquibancada' },
              all_around: { text: 'Quem faz tudo bem em campo', reason: 'Você se vê fazendo tudo bem em campo' },
              heart: { text: 'O coração do time', reason: 'Você se vê como o coração do time' },
            },
          },
          identity: {
            text: 'Que tipo de time combina com você?',
            options: {
              traditional: { text: 'Tradicional, camisa pesada', reason: 'Você curte tradição e camisa pesada' },
              modern: { text: 'Moderno, cheio de estilo', reason: 'Você curte um time moderno, cheio de estilo' },
              hometown: { text: 'Time da cidade, torcida que não abandona', reason: 'Você curte time da cidade, torcida que não abandona' },
              underdog: { text: 'Azarão simpático, torcida que acredita', reason: 'Você curte um azarão simpático' },
            },
          },
          rooting: {
            text: 'Como você gosta de torcer?',
            options: {
              dynasty: { text: 'Ganhar sempre e se acostumar com títulos', reason: 'Você curte time acostumado a ganhar' },
              first_title: { text: 'Torcer pelo primeiro título', reason: 'Você quer ver o primeiro título chegar' },
              loyal: { text: 'Sempre presente, ganhando ou perdendo', reason: 'Você está sempre presente, ganhando ou perdendo' },
              show: { text: 'Show em campo, jogo bonito de ver', reason: 'Você quer show em campo, jogo bonito de ver' },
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
              power: { text: 'Força e home run', reason: 'Você curte força e home run' },
              pitching: { text: 'Arremesso dominante', reason: 'Você curte arremesso dominante' },
              speed: { text: 'Velocidade e base roubada', reason: 'Você curte velocidade e base roubada' },
              balanced: { text: 'Jogo equilibrado, decidido no fim', reason: 'Você curte jogo equilibrado, decidido no fim' },
            },
          },
          food: {
            text: 'O que tem no seu prato?',
            options: {
              barbecue: { text: 'Churrasco, carne na brasa', reason: 'Churrasco é a sua cara' },
              seafood: { text: 'Frutos do mar bem fresquinhos', reason: 'Frutos do mar são a sua cara' },
              pizza: { text: 'Pizza, massa e queijo', reason: 'Pizza é a sua cara' },
              spicy: { text: 'Comida apimentada, cheia de tempero', reason: 'Comida apimentada é a sua cara' },
              burger: { text: 'Hambúrguer caprichado, bem servido', reason: 'Hambúrguer caprichado é a sua cara' },
            },
          },
          values: {
            text: 'O que pesa mais pra você?',
            options: {
              trophies: { text: 'Títulos na prateleira', reason: 'Você curte títulos na prateleira' },
              history: { text: 'História longa, raiz de verdade', reason: 'Você curte história longa, raiz de verdade' },
              crowd: { text: 'Estádio cheio, torcida que empurra', reason: 'Você curte estádio cheio, torcida que empurra' },
              rising: { text: 'Time subindo, futuro promissor', reason: 'Você curte time subindo, futuro promissor' },
            },
          },
          city: {
            text: 'Que cidade combina com você?',
            options: {
              big: { text: 'Cidade grande e famosa', reason: 'Você curte cidade grande e famosa' },
              working: { text: 'Cidade trabalhadora, apaixonada por esporte', reason: 'Você curte cidade trabalhadora, apaixonada por esporte' },
              beach: { text: 'Cidade de praia, sol e calor', reason: 'Você curte cidade de praia, sol e calor' },
              cold: { text: 'Cidade fria, com neve e tradição', reason: 'Você curte cidade fria, com neve e tradição' },
            },
          },
          popularity: {
            text: 'Time popular ou pouco conhecido?',
            options: {
              popular: { text: 'Popular, fácil de acompanhar', reason: 'Você curte time popular, fácil de acompanhar' },
              hidden_gem: { text: 'Um time pouco conhecido, torcida unida', reason: 'Você curte um time pouco conhecido, de torcida unida' },
              either: { text: 'Pra mim, tanto faz' },
            },
          },
          music: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada', reason: 'Country é a sua cara' },
              jazz: { text: 'Jazz, blues e soul, som com história', reason: 'Jazz, blues e soul são a sua cara' },
              rock: { text: 'Rock, guitarra e atitude', reason: 'Rock é a sua cara' },
              hip_hop: { text: 'Hip hop e trap, som da rua', reason: 'Hip hop e trap são a sua cara' },
              pop: { text: 'Pop de showzão', reason: 'Seu som é pop de showzão' },
            },
          },
        },
        profiles: {
          player: { ace: 'domina o arremesso', slugger: 'manda a bola pra arquibancada', all_around: 'faz tudo bem em campo', heart: 'coração do time' },
          identity: { traditional: 'camisa pesada', modern: 'puro estilo', hometown: 'time da cidade', underdog: 'acredita no azarão' },
          rooting: { dynasty: 'gosta de ganhar sempre', first_title: 'em busca do primeiro título', loyal: 'sempre presente', show: 'show em campo' },
          values: { trophies: 'coleção de títulos', history: 'raiz de verdade', crowd: 'torcida que empurra', rising: 'olho no futuro' },
        },
      },
    },
  },
  best: (score) => `Recorde ${score}`,
  play: 'Jogar',
  new: 'NOVO',
  // Division names keep the conference and translate the direction: "AFC East" shows as "AFC Leste".
  directions: { East: 'Leste', West: 'Oeste', North: 'Norte', South: 'Sul', Central: 'Central' },
  levels: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' },
  games: { teams: 'Times', cities: 'Cidades', stadiums: 'Estádios', divisions: 'Divisões', conferences: 'Conferências', draft: 'Draft', 'find-your-team': 'Para quem torcer?' },
  gameTitles: { teams: 'Desafio dos Times', cities: 'Desafio das Cidades', stadiums: 'Desafio dos Estádios', divisions: 'Desafio das Divisões', conferences: 'Desafio das Conferências', draft: 'Desafio do Draft', 'find-your-team': 'Para quem torcer?' },
  gameDescriptions: {
    teams: 'Acerte o time pela cidade e pelas cores.',
    cities: 'Acerte de onde é cada time.',
    stadiums: 'Acerte quem joga em cada estádio.',
    divisions: 'Acerte a divisão de cada time.',
    conferences: 'Monte as divisões com os times.',
    draft: 'Acerte quem draftou cada craque.',
    'find-your-team': 'Dez perguntas, um time pra chamar de seu.',
  },
  ask: { teams: 'Qual é o time?', cities: 'De onde é o time?', stadiums: 'Quem joga aqui?', divisions: 'Qual é a divisão?', draft: 'Quem draftou?' },
  // Draft: the pick under the player's name, and the end-screen line.
  // The pick stays on one line (no-break spaces); the end line names the team that made the pick (`draft.team`, when
  // it was called differently then: "Florida Marlins").
  draftPick: ({ position, year, pick }) => `${position} · ${year} · ${pick}ª\u00a0escolha\u00a0geral`,
  draftContext: (team, teamName) => `${team.draft.player} · ${team.draft.position} · ${team.draft.team ?? teamName} · ${team.draft.year}, ${team.draft.pick}ª\u00a0escolha\u00a0geral`,
  // Conferences: one board per conference, the divisions built from its logos.
  board: {
    label: (conference, n, of) => `${conference} · ${n} de ${of}`,
    first: 'Escolha um time',
    next: 'Escolha outro time',
    who: (division) => `Quem mais é da ${division}?`,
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
  shareFailed: 'Ops, não deu. Tente de novo.',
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
  // Who should you root for?: a personality quiz, not a knowledge game. Only the words every
  // league shares live here (the share text among them); each league's questions, options,
  // reasons and profiles are under leagues.<league>.finder above, and its scoring matrix is league data
  // (leagues/<league>/finder.json). See finderText in js/i18n.js.
  finder: {
    title: 'Para quem torcer?',
    banner: 'Dez perguntas, um time pra chamar de seu',
    mine: 'O meu deu',
    yours: 'E o seu?',
    back: 'Voltar',
    suspense: 'Combina com você…',
    alsoFit: 'Também combinam com você',
    shareBtn: 'Compartilhar',
    share: ({ team, pct }) => `Meu match no Superfan: ${team}, ${pct}%! E o seu?`,
    whyMatch: 'Por que esse match?',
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
    'O Superfan é um projeto de fã, gratuito e educativo. Não tem vínculo, endosso ou patrocínio da NFL, da MLB ou de qualquer time. Nomes e logos dos times são marcas de seus donos.',
    'Para pedidos de remoção, escreva para andresuman@gmail.com.',
    'As visitas são contadas de forma anônima, sem cookies. Seus recordes ficam só neste aparelho.',
    'Ícones: Phosphor Icons (MIT). Fonte: Barlow Condensed (SIL Open Font License).',
  ],
};
