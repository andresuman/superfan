// A challenge travels in the link: #c=<score>.<seconds>.<seed>. No backend, so the link is the whole state.

export function challengeHash({ score, timeMs, seed }) {
  return `#c=${score}.${Math.floor(timeMs / 1000)}.${seed}`;
}

// True when the run beats the friend's: a higher score, or the same score in fewer whole seconds (the link keeps
// only seconds, so both times are compared at that precision).
export function beatsChallenge(run, challenge) {
  if (run.score !== challenge.score) return run.score > challenge.score;
  return Math.floor(run.timeMs / 1000) < Math.floor(challenge.timeMs / 1000);
}

// Returns { score, timeMs, seed }, or null for anything that is not a valid challenge for this league.
const MAX_SECONDS = 99 * 60 + 59;

export function parseChallenge(hash, total) {
  const match = /^#?c=(\d{1,3})\.(\d{1,5})\.([0-9a-z]{1,8})$/.exec(hash ?? '');
  if (!match) return null;
  const score = Number(match[1]);
  const seconds = Number(match[2]);
  // Above 99:59 the time is not a real run; such a link is ignored like any other invalid one.
  if (score > total || seconds > MAX_SECONDS) return null;
  return { score, timeMs: seconds * 1000, seed: match[3] };
}
