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

// Saves the result if it beats the best one. Returns true when a new record was really stored, including
// on a first play. A 0 is never saved: it would show as "Best 0/32" and drop the NEW sticker.
export function saveResult(leagueId, gameId, result) {
  if (result.score === 0) return false;
  const best = bestFor(leagueId, gameId);
  if (!isBetter(result, best)) return false;
  return save(key(leagueId, gameId), { score: result.score, timeMs: result.timeMs });
}
