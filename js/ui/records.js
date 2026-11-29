import { load, save } from '../storage.js';
import { isBetter } from '../engine/results.js';

const key = (leagueId, gameId) => `best:${leagueId}:${gameId}`;

export function bestFor(leagueId, gameId) {
  return load(key(leagueId, gameId));
}

// Saves the result if it beats the best one. Returns true when a new record was really stored, including
// on a first play. A 0 is never saved: it would show as "Best 0/32" and drop the NEW sticker.
export function saveResult(leagueId, gameId, result) {
  if (result.score === 0) return false;
  const best = bestFor(leagueId, gameId);
  if (!isBetter(result, best)) return false;
  return save(key(leagueId, gameId), { score: result.score, timeMs: result.timeMs });
}
