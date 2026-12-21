import { load, save } from '../storage.js';
import { isBetter } from '../engine/results.js';

const key = (leagueId, gameId) => `best:${leagueId}:${gameId}`;

// A stored best that is not a sensible { score, timeMs } (edited or left by an older version) is ignored,
// so the home never shows "undefined/32" or "NaN:NaN".
export function bestFor(leagueId, gameId, total = Infinity) {
  const best = load(key(leagueId, gameId));
  const valid =
    best &&
    Number.isInteger(best.score) &&
    best.score > 0 &&
    best.score <= total &&
    Number.isFinite(best.timeMs) &&
    best.timeMs >= 0;
  return valid ? best : null;
}

// Any finished run marks the game as played (it drops the NEW sticker), even a 0, which is never saved as a best.
const playedKey = (leagueId, gameId) => `played:${leagueId}:${gameId}`;

export function markPlayed(leagueId, gameId) {
  save(playedKey(leagueId, gameId), true);
}

export function wasPlayed(leagueId, gameId) {
  return load(playedKey(leagueId, gameId)) === true;
}

// Which team fits you? keeps the last match per league, shown on the home banner's pill. A stored
// match whose team is not in the league or whose percent is not sensible is ignored.
const matchKey = (leagueId) => `match:${leagueId}`;

export function lastMatch(leagueId, teams) {
  const match = load(matchKey(leagueId));
  const team = match && teams.find((t) => t.id === match.team);
  return team && Number.isInteger(match.pct) && match.pct > 0 && match.pct < 100 ? { team, pct: match.pct } : null;
}

export function saveMatch(leagueId, teamId, pct) {
  return save(matchKey(leagueId), { team: teamId, pct });
}

// Saves the result if it beats the best one. Returns true when a new record was really stored, including
// on a first play. A 0 is never saved: it would show as "Best 0/32" on the home tile.
export function saveResult(leagueId, gameId, result) {
  if (result.score === 0) return false;
  const best = bestFor(leagueId, gameId);
  if (!isBetter(result, best)) return false;
  return save(key(leagueId, gameId), { score: result.score, timeMs: result.timeMs });
}
