import { load, save } from '../storage.js';
import { isBetter } from '../engine/results.js';

const key = (leagueId, gameId) => `best:${leagueId}:${gameId}`;

export function bestFor(leagueId, gameId) {
  return load(key(leagueId, gameId));
}

// Saves the result if it beats the best one. Returns true when it beats an earlier record (not on a first play).
export function saveResult(leagueId, gameId, result) {
  const best = bestFor(leagueId, gameId);
  if (!isBetter(result, best)) return false;
  save(key(leagueId, gameId), { score: result.score, timeMs: result.timeMs });
  return best !== null;
}
