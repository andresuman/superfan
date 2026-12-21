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
      // The NFL's own finder words: its questions, profiles, share text and the
      // fanbase nickname line (baseball has none, so the MLB block below omits it).
      finder: {
        fanbase: ({ nickname }) => `A torcida se chama ${nickname}`,
        share: ({ team, pct, link }) => `Meu match na NFL: ${team}, ${pct}%! E o seu?\n${link}`,
        questions: {
          jogador: {
            text: 'Quem você seria em campo?',
            options: {
              decisivo: { text: 'Quem decide o jogo', reason: 'Você se vê como quem decide o jogo' },
              defensor: { text: 'O paredão da defesa', reason: 'Você se vê como o paredão da defesa' },
              cerebro: { text: 'O cérebro que organiza tudo', reason: 'Você se vê como o cérebro do time' },
              capitao: { text: 'O coração do time', reason: 'Você se vê como o coração do time' },
            },
          },
          identidade: {
            text: 'Que tipo de time combina com você?',
            options: {
              tradicional: { text: 'Tradicional, camisa pesada', reason: 'Você curte tradição e camisa pesada' },
              povo: { text: 'Time da cidade, torcida que não abandona', reason: 'Você curte torcida local, que não abandona' },
              moderno: { text: 'Moderno, cheio de estilo', reason: 'Você curte um time moderno, cheio de estilo' },
              azarao: { text: 'Azarão simpático, torcida que acredita', reason: 'Você curte um azarão simpático' },
            },
          },
          torcer: {
            text: 'Como você gosta de torcer?',
            options: {
              dinastia: { text: 'Ganhar sempre e se acostumar com títulos', reason: 'Você curte time acostumado a ganhar' },
              ascensao: { text: 'Torcer pelo primeiro título', reason: 'Você quer ver o primeiro título chegar' },
              fiel: { text: 'Sempre presente, ganhando ou perdendo', reason: 'Você está sempre presente, ganhando ou perdendo' },
              espetaculo: { text: 'Show em campo, jogo bonito de ver', reason: 'Você quer show em campo' },
            },
          },
          cores: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              vermelho: { text: 'Vermelho' },
              laranja: { text: 'Laranja' },
              amarelo: { text: 'Amarelo ou dourado' },
              verde: { text: 'Verde' },
              azul: { text: 'Azul' },
              roxo: { text: 'Roxo' },
              preto: { text: 'Preto' },
              prata: { text: 'Prata' },
            },
          },
          estilo: {
            text: 'Que jogo você gosta de ver?',
            options: {
              ataque: { text: 'Muitos pontos, ataque voando', reason: 'Você curte ataque voando, muitos pontos' },
              truncado: { text: 'Jogo pegado, defesa dominando', reason: 'Você curte defesa dominando' },
              fisico: { text: 'Corrida com a bola, muita pancada', reason: 'Você curte corrida com a bola, muita pancada' },
              equilibrado: { text: 'Jogo equilibrado, decidido no fim', reason: 'Você curte jogo decidido no fim' },
            },
          },
          comida: {
            text: 'O que tem no seu prato?',
            options: {
              churrasco: { text: 'Churrasco, carne na brasa', reason: 'Churrasco é a sua cara' },
              frutos_do_mar: { text: 'Frutos do mar bem fresquinhos', reason: 'Frutos do mar são a sua cara' },
              pizza: { text: 'Pizza, massa e queijo', reason: 'Pizza é a sua cara' },
              apimentada: { text: 'Comida apimentada, cheia de tempero', reason: 'Comida apimentada é a sua cara' },
              lanche: { text: 'Hambúrguer caprichado, bem servido', reason: 'Hambúrguer caprichado é a sua cara' },
            },
          },
          tradicao: {
            text: 'O que pesa mais pra você?',
            options: {
              camisa: { text: 'Títulos na prateleira, coleção de troféus', reason: 'Você curte títulos e troféus' },
              ascensao: { text: 'Time subindo, futuro promissor', reason: 'Você curte um time subindo' },
              historia: { text: 'História longa, raiz de verdade', reason: 'Você curte história e raiz' },
              ambiente: { text: 'Caldeirão, torcida que empurra', reason: 'Você curte um caldeirão que empurra' },
            },
          },
          cidade: {
            text: 'Que cidade combina com você?',
            options: {
              grande: { text: 'Cidade grande e famosa', reason: 'Você curte cidade grande e famosa' },
              operaria: { text: 'Cidade trabalhadora, apaixonada por esporte', reason: 'Você curte cidade trabalhadora, apaixonada por esporte' },
              praia: { text: 'Cidade de praia, sol e calor', reason: 'Você curte cidade de praia, sol e calor' },
              frio: { text: 'Cidade fria, com neve e tradição', reason: 'Você curte cidade fria, com neve e tradição' },
            },
          },
          popularidade: {
            text: 'Time popular ou pouco conhecido?',
            options: {
              popular: { text: 'Popular, fácil de acompanhar', reason: 'Você curte time popular, fácil de acompanhar' },
              tanto_faz: { text: 'Pra mim, tanto faz' },
              fugir: { text: 'Um time pouco conhecido, torcida unida', reason: 'Você curte um time pouco conhecido' },
            },
          },
          musica: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada', reason: 'Seu som é country, violão e estrada' },
              jazz: { text: 'Jazz, blues e soul, som com história', reason: 'Seu som é jazz, blues e soul' },
              rock: { text: 'Rock, guitarra e atitude', reason: 'Seu som é rock, guitarra e atitude' },
              hiphop: { text: 'Hip hop e trap, som da rua', reason: 'Seu som é hip hop e trap, som da rua' },
              pop: { text: 'Pop de showzão', reason: 'Seu som é pop de showzão' },
            },
          },
        },
        profiles: {
          jogador: { decisivo: 'quem decide', defensor: 'paredão', cerebro: 'cérebro do time', capitao: 'coração do time' },
          identidade: { azarao: 'fã do azarão', tradicional: 'fã de camisa pesada', povo: 'time da cidade', moderno: 'puro estilo' },
          torcer: { dinastia: 'só título interessa', fiel: 'sempre presente', espetaculo: 'fã do show', ascensao: 'em busca do primeiro título' },
          tradicao: { ambiente: 'fã de caldeirão', camisa: 'coleção de títulos', historia: 'raiz de verdade', ascensao: 'olho no futuro' },
        },
      },
    },
    mlb: {
      games: { conferences: 'Ligas' },
      gameTitles: { conferences: 'Desafio das Ligas' },
      conferences: { AL: 'Liga Americana', NL: 'Liga Nacional' },
      // The MLB's own finder words: its questions, profiles and share text.
      // There is deliberately no `fanbase` string: baseball has no fanbase nickname line.
      finder: {
        share: ({ team, pct, link }) => `Meu match na MLB: ${team}, ${pct}%! E o seu?\n${link}`,
        questions: {
          jogador: {
            text: 'Quem você seria em campo?',
            options: {
              arremessador: { text: 'Quem domina o arremesso', reason: 'Você se vê dominando o arremesso' },
              home_run: { text: 'Quem manda a bola pra arquibancada', reason: 'Você se vê mandando a bola pra arquibancada' },
              completo: { text: 'Quem faz tudo bem em campo', reason: 'Você se vê fazendo tudo bem em campo' },
              coracao: { text: 'O coração do time', reason: 'Você se vê como o coração do time' },
            },
          },
          identidade: {
            text: 'Que tipo de time combina com você?',
            options: {
              tradicional: { text: 'Tradicional, camisa pesada', reason: 'Você curte tradição e camisa pesada' },
              moderno: { text: 'Moderno, cheio de estilo', reason: 'Você curte um time moderno, cheio de estilo' },
              povo: { text: 'Time da cidade, torcida que não abandona', reason: 'Você curte time da cidade, torcida que não abandona' },
              azarao: { text: 'Azarão simpático, torcida que acredita', reason: 'Você curte um azarão simpático' },
            },
          },
          torcer: {
            text: 'Como você gosta de torcer?',
            options: {
              dinastia: { text: 'Ganhar sempre e se acostumar com títulos', reason: 'Você curte time acostumado a ganhar' },
              primeiro_titulo: { text: 'Torcer pelo primeiro título', reason: 'Você quer ver o primeiro título chegar' },
              fiel: { text: 'Sempre presente, ganhando ou perdendo', reason: 'Você está sempre presente, ganhando ou perdendo' },
              espetaculo: { text: 'Show em campo, jogo bonito de ver', reason: 'Você quer show em campo, jogo bonito de ver' },
            },
          },
          cores: {
            text: 'Que cor de camisa você vestiria?',
            options: {
              vermelho: { text: 'Vermelho' },
              laranja: { text: 'Laranja' },
              amarelo: { text: 'Amarelo ou dourado' },
              verde: { text: 'Verde' },
              azul: { text: 'Azul' },
              roxo: { text: 'Roxo' },
              marrom: { text: 'Marrom' },
              preto: { text: 'Preto' },
            },
          },
          estilo: {
            text: 'Que jogo você gosta de ver?',
            options: {
              forca: { text: 'Força e home run', reason: 'Você curte força e home run' },
              arremesso: { text: 'Arremesso dominante', reason: 'Você curte arremesso dominante' },
              velocidade: { text: 'Velocidade e base roubada', reason: 'Você curte velocidade e base roubada' },
              equilibrado: { text: 'Jogo equilibrado, decidido no fim', reason: 'Você curte jogo equilibrado, decidido no fim' },
            },
          },
          comida: {
            text: 'O que tem no seu prato?',
            options: {
              churrasco: { text: 'Churrasco, carne na brasa', reason: 'Churrasco é a sua cara' },
              frutos_do_mar: { text: 'Frutos do mar bem fresquinhos', reason: 'Frutos do mar são a sua cara' },
              pizza: { text: 'Pizza, massa e queijo', reason: 'Pizza é a sua cara' },
              apimentada: { text: 'Comida apimentada, cheia de tempero', reason: 'Comida apimentada é a sua cara' },
              hamburguer: { text: 'Hambúrguer caprichado, bem servido', reason: 'Hambúrguer caprichado é a sua cara' },
            },
          },
          tradicao: {
            text: 'O que pesa mais pra você?',
            options: {
              titulos: { text: 'Títulos na prateleira', reason: 'Você curte títulos na prateleira' },
              historia: { text: 'História longa, raiz de verdade', reason: 'Você curte história longa, raiz de verdade' },
              ambiente: { text: 'Estádio cheio, torcida que empurra', reason: 'Você curte estádio cheio, torcida que empurra' },
              ascensao: { text: 'Time subindo, futuro promissor', reason: 'Você curte time subindo, futuro promissor' },
            },
          },
          cidade: {
            text: 'Que cidade combina com você?',
            options: {
              grande: { text: 'Cidade grande e famosa', reason: 'Você curte cidade grande e famosa' },
              trabalhadora: { text: 'Cidade trabalhadora, apaixonada por esporte', reason: 'Você curte cidade trabalhadora, apaixonada por esporte' },
              praia: { text: 'Cidade de praia, sol e calor', reason: 'Você curte cidade de praia, sol e calor' },
              fria: { text: 'Cidade fria, com neve e tradição', reason: 'Você curte cidade fria, com neve e tradição' },
            },
          },
          popularidade: {
            text: 'Time popular ou pouco conhecido?',
            options: {
              popular: { text: 'Popular, fácil de acompanhar', reason: 'Você curte time popular, fácil de acompanhar' },
              pouco_conhecido: { text: 'Um time pouco conhecido, torcida unida', reason: 'Você curte um time pouco conhecido, de torcida unida' },
              tanto_faz: { text: 'Pra mim, tanto faz' },
            },
          },
          musica: {
            text: 'O que toca no seu fone?',
            options: {
              country: { text: 'Country, violão e estrada', reason: 'Country é a sua cara' },
              jazz: { text: 'Jazz, blues e soul, som com história', reason: 'Jazz, blues e soul são a sua cara' },
              rock: { text: 'Rock, guitarra e atitude', reason: 'Rock é a sua cara' },
              hiphop: { text: 'Hip hop e trap, som da rua', reason: 'Hip hop e trap são a sua cara' },
              pop: { text: 'Pop de showzão', reason: 'Seu som é pop de showzão' },
            },
          },
        },
        profiles: {
          jogador: { arremessador: 'domina o arremesso', home_run: 'manda a bola pra arquibancada', completo: 'faz tudo bem em campo', coracao: 'coração do time' },
          identidade: { tradicional: 'camisa pesada', moderno: 'puro estilo', povo: 'time da cidade', azarao: 'acredita no azarão' },
          torcer: { dinastia: 'gosta de ganhar sempre', primeiro_titulo: 'em busca do primeiro título', fiel: 'sempre presente', espetaculo: 'show em campo' },
          tradicao: { titulos: 'coleção de títulos', historia: 'raiz de verdade', ambiente: 'torcida que empurra', ascensao: 'olho no futuro' },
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
  // league shares live here; each league's questions, options, reasons, profiles and share
  // text are under leagues.<league>.finder above, and its scoring matrix is league data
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
    whyMatch: 'Por que esse match?',
    fit: { strong: 'Combinou muito', some: 'Combinou um pouco', none: 'Não combinou' },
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
