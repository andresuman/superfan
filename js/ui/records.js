import { load, save } from '../storage.js';
import { isBetter } from '../engine/results.js';

const key = (leagueId, gameId) => `best:${leagueId}:${gameId}`;

export function bestFor(leagueId, gameId) {
  return load(key(leagueId, gameId));
}

// Saves the result if it beats the best one. Returns true when a new record was really stored, including
// on a first play, except a 0, which is a record on paper but nothing to celebrate.
export function saveResult(leagueId, gameId, result) {
  const best = bestFor(leagueId, gameId);
  if (!isBetter(result, best)) return false;
  const saved = save(key(leagueId, gameId), { score: result.score, timeMs: result.timeMs });
  return saved && result.score > 0;
}
