import { fullName } from './teams.js';
import { sample } from './random.js';

// The order here is the order of the home tiles.
// Question games say what the question shows, what the right answer is, and which wrong options are allowed.
// wrongOptions must never contain anything that would also be a right answer. pickWrong, when present,
// replaces the plain random pick of 3 wrong options.
// How the screens show a game, so they never test a game's id:
// - answers: 'logos' shows the options as team logos in a 2×2 grid (default: names in stacked buttons);
// - labels: 'division' shows answer labels as division names in the player's language;
// - format: 'board' (Conferences) or 'finder' (Which team fits you?, a personality quiz with no score);
// - endCard: the line under the missed answer on the end screen: 'context' (default: team, division, stadium),
//   'division' (team and stadium, then the division's teams) or 'draft' (the player's pick).

const teamOption = (label) => (team) => ({ key: team.id, label: label(team) });

export const games = [
  {
    id: 'teams',
    level: 'easy',
    question: (team) => ({ text: team.location, colors: team.colors }),
    answer: teamOption((t) => t.name),
    wrongOptions: (team, league) => league.teams.filter((t) => t.id !== team.id).map(teamOption((t) => t.name)),
  },
  {
    id: 'cities',
    level: 'easy',
    question: (team) => ({ text: team.name, team }),
    answer: (team) => ({ key: team.location, label: team.location }),
    // A place that contains the answer's city is no wrong answer: for the Astros (Houston), "Texas" (the Rangers'
    // place, `region` TX) is left out, and so is "New York" for the Nets (Brooklyn). `region` marks a location that
    // holds other teams' places.
    wrongOptions: (team, league) =>
      [...new Set(league.teams.filter((t) => t.region !== team.stadiumState).map((t) => t.location))]
        .filter((location) => location !== team.location)
        .map((location) => ({ key: location, label: location })),
  },
  {
    id: 'stadiums',
    level: 'medium',
    question: (team) => ({ text: team.stadium }),
    answer: teamOption(fullName),
    // Excluding every team that plays there keeps the other sharing team out of the options.
    wrongOptions: (team, league) => league.teams.filter((t) => t.stadium !== team.stadium).map(teamOption(fullName)),
  },
  // A board game, not a question game: see board.js.
  { id: 'conferences', level: 'medium', format: 'board' },
  {
    id: 'divisions',
    level: 'hard',
    labels: 'division',
    endCard: 'division',
    question: (team) => ({ text: fullName(team), team }),
    answer: (team) => ({ key: team.division, label: team.division }),
    wrongOptions: (team, league) =>
      league.divisions
        .filter((d) => d.name !== team.division)
        .map((d) => ({ key: d.name, label: d.name, conference: d.conference })),
    // At least one wrong division from the team's own conference, so knowing only the conference is not enough.
    pickWrong(pool, team, count, rng) {
      const same = pool.filter((d) => d.conference === team.conference);
      const first = same.length ? sample(same, 1, rng) : [];
      const rest = sample(pool.filter((d) => !first.includes(d)), count - first.length, rng);
      return [...first, ...rest].map(({ key, label }) => ({ key, label }));
    },
  },
  {
    id: 'draft',
    level: 'hard',
    // The player a team drafted; the answers are team logos (answers: 'logos'), so options carry the team.
    question: (team) => ({ text: team.draft.player, draft: team.draft }),
    answer: (team) => ({ key: team.id, label: team.name, team }),
    answers: 'logos',
    endCard: 'draft',
    wrongOptions: (team, league) => league.teams.filter((t) => t.id !== team.id).map((t) => ({ key: t.id, label: t.name, team: t })),
  },
  // Not a knowledge game: ten personality questions land on a team. It has no level, no record and
  // no tile; the home shows it as a banner (see home.js).
  { id: 'find-your-team', format: 'finder' },
];

// The games a league has (league.json "games"), always in the order above, whatever the order there.
export function gamesOf(league) {
  return games.filter((g) => league.games.includes(g.id));
}

export function findGame(id) {
  return games.find((g) => g.id === id);
}
