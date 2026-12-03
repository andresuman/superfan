// "seus 23 acertos", but "seu 1 acerto".
const seus = (n) => (n === 1 ? 'seu 1 acerto' : `seus ${n} acertos`);

export default {
  // What depends on the league's sport (league.json "sport").
  sports: {
    football: { name: 'Futebol americano', homeTitle: 'Superfan · Escolha seu desafio de futebol americano', headline: 'Escolha seu desafio de futebol americano' },
    baseball: { name: 'Beisebol', homeTitle: 'Superfan · Escolha seu desafio de beisebol', headline: 'Escolha seu desafio de beisebol' },
  },
  // The start page, where the player picks a sport.
  picker: { homeTitle: 'Superfan · Escolha seu esporte', headline: 'Escolha seu esporte', change: 'Trocar esporte' },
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
  games: { teams: 'Times', cities: 'Cidades', stadiums: 'Estádios', divisions: 'Divisões', conferences: 'Conferências', draft: 'Draft' },
  gameTitles: { teams: 'Desafio dos Times', cities: 'Desafio das Cidades', stadiums: 'Desafio dos Estádios', divisions: 'Desafio das Divisões', conferences: 'Desafio das Conferências', draft: 'Desafio do Draft' },
  gameDescriptions: {
    teams: 'Acerte o time pela cidade e pelas cores.',
    cities: 'Acerte de onde é cada time.',
    stadiums: 'Acerte quem joga em cada estádio.',
    divisions: 'Acerte a divisão de cada time.',
    conferences: 'Monte as divisões com os times.',
    draft: 'Acerte quem draftou cada craque.',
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
  // In a challenge already won, playing the same run again is not a revenge.
  rematchWon: 'De novo',
  challenge: 'Desafiar',
  challengeFriends: 'Desafiar a galera',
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
