import { shuffle, seededRandom } from './random.js';

// The board format (Conferences): one board per conference, its teams in a seeded grid. The player
// rebuilds the divisions: a tap with no division open is free and opens that team's division; then
// only the other teams of that division are right. A wrong tap ends the run. When a division is full,
// the next tap is free again. When only one division is left on a board, it completes itself.
// The same seed always gives the same boards.

// league: { conferences, teams }. Boards follow the conference order in league.json.
export function newBoardRun(game, league, seed) {
  const rng = seededRandom(seed);
  const boards = league.conferences.map((conference) => ({
    conference,
    teams: shuffle(league.teams.filter((t) => t.conference === conference), rng),
  }));
  return {
    gameId: game.id,
    seed,
    boards,
    board: 0,
    // Divisions built on the current board, in the order they were opened: { division, teams }.
    rows: [],
    // The division being filled, or null when the next tap is free.
    open: null,
    // The division that completed itself on the last tap, if any (the screen animates it).
    auto: null,
    total: league.teams.length,
    score: 0,
    timeMs: 0,
    missed: null,
    over: false,
  };
}

export function currentBoard(run) {
  return run.boards[run.board];
}

export function placedIds(run) {
  return new Set(run.rows.flatMap((r) => r.teams.map((t) => t.id)));
}

// The teams of the board not placed yet.
export function remaining(run) {
  const placed = placedIds(run);
  return currentBoard(run).teams.filter((t) => !placed.has(t.id));
}

// True once every team of the board is placed.
export function boardDone(run) {
  return remaining(run).length === 0;
}

// teamId: the tapped team, which must be on the board and not placed yet. elapsedMs: time since the
// board was last ready for a tap. Returns the next state; the run is never changed in place.
// A finished board stays on screen (rows full) until nextBoard() is called.
export function place(run, teamId, elapsedMs) {
  if (run.over || boardDone(run)) return run;
  const team = remaining(run).find((t) => t.id === teamId);
  if (!team) return run;
  const timeMs = run.timeMs + elapsedMs;

  if (run.open && team.division !== run.open) {
    const row = run.rows.find((r) => r.division === run.open);
    const missing = remaining(run).filter((t) => t.division === run.open);
    return { ...run, timeMs, missed: { team, division: run.open, placed: row.teams, missing }, over: true };
  }

  let rows = run.open
    ? run.rows.map((r) => (r.division === team.division ? { ...r, teams: [...r.teams, team] } : r))
    : [...run.rows, { division: team.division, teams: [team] }];
  let score = run.score + 1;
  const full = rows.find((r) => r.division === team.division).teams.length === divisionSize(run, team.division);
  let open = full ? null : team.division;

  // One division left: it completes itself, since there is nothing left to choose.
  let auto = null;
  if (!open) {
    const placed = new Set(rows.flatMap((r) => r.teams.map((t) => t.id)));
    const left = currentBoard(run).teams.filter((t) => !placed.has(t.id));
    if (left.length && left.every((t) => t.division === left[0].division)) {
      auto = left[0].division;
      rows = [...rows, { division: auto, teams: left }];
      score += left.length;
    }
  }

  const next = { ...run, rows, open, score, timeMs, auto };
  const lastBoard = run.board === run.boards.length - 1;
  return { ...next, over: lastBoard && boardDone(next) };
}

// Moves to the next board once the current one is finished.
export function nextBoard(run) {
  if (run.over || !boardDone(run) || run.board === run.boards.length - 1) return run;
  return { ...run, board: run.board + 1, rows: [], open: null, auto: null };
}

function divisionSize(run, division) {
  return currentBoard(run).teams.filter((t) => t.division === division).length;
}
