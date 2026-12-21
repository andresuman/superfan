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
    mlb: {
      games: { conferences: 'Ligas' },
      gameTitles: { conferences: 'Desafio das Ligas' },
      conferences: { AL: 'Liga Americana', NL: 'Liga Nacional' },
    },
  },
  best: (score) => `Recorde ${score}`,
  play: 'Jogar',
  new: 'NOVO',
  // Division names keep the conference and translate the direction: "AFC East" shows as "AFC Leste".
  directions: { East: 'Leste', West: 'Oeste', North: 'Norte', South: 'Sul', Central: 'Central' },
  levels: { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' },
  games: { teams: 'Times', cities: 'Cidades', stadiums: 'Estádios', divisions: 'Divisões', conferences: 'Conferências', draft: 'Draft', 'find-your-team': 'Descubra seu time' },
  gameTitles: { teams: 'Desafio dos Times', cities: 'Desafio das Cidades', stadiums: 'Desafio dos Estádios', divisions: 'Desafio das Divisões', conferences: 'Desafio das Conferências', draft: 'Desafio do Draft', 'find-your-team': 'Descubra seu time' },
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
  // Find your team: a personality quiz, not a knowledge game. The questions, options and reasons
  // live here; the scoring matrix is league data (leagues/<league>/finder.json).
  finder: {
    title: 'Descubra seu time',
    banner: 'Dez perguntas, um time pra chamar de seu',
    intro: 'Dez perguntas, um time da NFL para chamar de seu. Sem cadastro, sem precisar conhecer jogador nenhum: responda do seu jeito e veja onde você cai.',
    back: 'Voltar',
    suspense: 'Seu time é…',
    yourTeam: 'Seu time é',
    match: '% de match',
    alsoFit: 'Também combinam com você',
    shareBtn: 'Compartilhar',
    profilePrefix: 'Perfil: ',
    weights: 'Como suas respostas pesaram',
    weightsExplain: 'Quanto mais uma resposta combina com o time, mais ela pesou no resultado.',
    weight: { strong: 'Forte', medium: 'Médio', weak: 'Fraco', none: 'Não pesou' },
    fanbase: ({ nickname }) => `A torcida se chama ${nickname}`,
    challenger: ({ team }) => `O time do seu desafiante é o ${team}. E o seu?`,
    share: ({ team, nickname, pct, link }) => `Descobri meu time na NFL: ${team} (${nickname}), ${pct}% de match! Descubra o seu:\n${link}`,
    questions: {
      jogador: {
        text: 'Quem você seria em campo?',
        options: {
          decisivo: { text: 'Quem decide o jogo', reason: 'Você se vê como quem decide' },
          defensor: { text: 'O paredão da defesa', reason: 'Você se vê como o paredão da defesa' },
          cerebro: { text: 'Quem comanda o time', reason: 'Você se vê como quem comanda' },
          capitao: { text: 'O coração do time', reason: 'Você se vê como o coração do time' },
        },
      },
      identidade: {
        text: 'Que tipo de time combina com você?',
        options: {
          tradicional: { text: 'Tradicional, camisa pesada', reason: 'Você curte tradição e camisa pesada' },
          povo: { text: 'Da cidade, torcida local que não abandona', reason: 'Você curte time da cidade, torcida local' },
          moderno: { text: 'Moderno, cheio de hype', reason: 'Você curte um time moderno' },
          azarao: { text: 'Azarão simpático, torcida que acredita', reason: 'Você curte um azarão simpático' },
        },
      },
      torcer: {
        text: 'Como você gosta de torcer?',
        options: {
          dinastia: { text: 'Ganhar sempre e acostumar com título', reason: 'Você curte time acostumado a ganhar' },
          ascensao: { text: 'Viver a busca pelo primeiro título', reason: 'Você quer viver a busca pelo primeiro título' },
          fiel: { text: 'Junto sempre, na boa e na ruim', reason: 'Você está junto sempre, na boa e na ruim' },
          espetaculo: { text: 'Quero show em campo, jogo bonito de ver', reason: 'Você quer show em campo' },
        },
      },
      cores: {
        text: 'Qual cor combina com você?',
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
        text: 'Que tipo de jogo você curte assistir?',
        options: {
          ataque: { text: 'Muitos pontos, ataque voando', reason: 'Você curte ataque voando' },
          truncado: { text: 'Jogo pegado, defesa dominando', reason: 'Você curte defesa dominando' },
          fisico: { text: 'Corrida forte e pancada', reason: 'Você curte jogo físico' },
          equilibrado: { text: 'Equilibrado, decidido nos últimos segundos', reason: 'Você curte jogo decidido no fim' },
        },
      },
      comida: {
        text: 'Qual comida combina mais com você?',
        options: {
          churrasco: { text: 'Churrasco, carne na brasa', reason: 'Churrasco é a sua cara' },
          frutos_do_mar: { text: 'Frutos do mar, comida da costa', reason: 'Frutos do mar são a sua cara' },
          pizza: { text: 'Pizza, massa e queijo', reason: 'Pizza é a sua cara' },
          apimentada: { text: 'Comida apimentada, cheia de tempero', reason: 'Comida apimentada é a sua cara' },
          lanche: { text: 'Lanche caprichado, bem servido', reason: 'Lanche caprichado é a sua cara' },
        },
      },
      tradicao: {
        text: 'O que pesa mais pra você?',
        options: {
          camisa: { text: 'Camisa pesada, coleção de títulos', reason: 'Você valoriza camisa pesada e títulos' },
          ascensao: { text: 'Time subindo, futuro promissor', reason: 'Você valoriza time em ascensão' },
          historia: { text: 'História longa, raiz de verdade', reason: 'Você valoriza história e raiz' },
          ambiente: { text: 'Caldeirão, torcida que empurra', reason: 'Você valoriza ambiente de estádio' },
        },
      },
      cidade: {
        text: 'Que cidade combina com você?',
        options: {
          grande: { text: 'Grande e famosa', reason: 'Você curte cidade grande e famosa' },
          operaria: { text: 'Trabalhadora e apaixonada por esporte', reason: 'Você curte cidade trabalhadora e apaixonada' },
          praia: { text: 'Praia, sol e calor', reason: 'Você curte praia, sol e calor' },
          frio: { text: 'Frio, neve e tradição', reason: 'Você curte frio, neve e tradição' },
        },
      },
      popularidade: {
        text: 'E o tamanho da torcida?',
        options: {
          popular: { text: 'Popular, fácil de acompanhar', reason: 'Você curte time popular, fácil de acompanhar' },
          tanto_faz: { text: 'Tanto faz' },
          fugir: { text: 'Um achado escondido, torcida de verdade', reason: 'Você curte um achado escondido' },
        },
      },
      musica: {
        text: 'Que som combina mais com você?',
        options: {
          country: { text: 'Country, viola e estrada', reason: 'Country é a sua cara' },
          jazz: { text: 'Jazz, blues e soul, som de raiz', reason: 'Jazz, blues e soul são a sua cara' },
          rock: { text: 'Rock, guitarra e atitude', reason: 'Rock é a sua cara' },
          hiphop: { text: 'Hip hop e trap, batida urbana', reason: 'Hip hop é a sua cara' },
          pop: { text: 'Pop e espetáculo, show grande', reason: 'Pop e espetáculo são a sua cara' },
        },
      },
    },
    profiles: {
      jogador: { decisivo: 'quem decide', defensor: 'paredão', cerebro: 'quem comanda', capitao: 'coração do time' },
      identidade: { azarao: 'caçador de azarão', tradicional: 'camisa pesada', povo: 'time da cidade', moderno: 'cheio de hype' },
      torcer: { dinastia: 'acostumado a ganhar', fiel: 'junto sempre', espetaculo: 'torcedor do show', ascensao: 'em busca do primeiro título' },
      tradicao: { ambiente: 'torcedor de caldeirão', camisa: 'camisa pesada', historia: 'raiz de verdade', ascensao: 'olho no futuro' },
    },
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
