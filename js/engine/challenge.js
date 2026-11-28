// A challenge travels in the link: #c=<score>.<seconds>.<seed>. No backend, so the link is the whole state.

export function challengeHash({ score, timeMs, seed }) {
  return `#c=${score}.${Math.floor(timeMs / 1000)}.${seed}`;
}

// Returns { score, timeMs, seed }, or null for anything that is not a valid challenge for this league.
export function parseChallenge(hash, total) {
  const match = /^#?c=(\d{1,3})\.(\d{1,5})\.([0-9a-z]{1,8})$/.exec(hash ?? '');
  if (!match) return null;
  const score = Number(match[1]);
  if (score > total) return null;
  return { score, timeMs: Number(match[2]) * 1000, seed: match[3] };
}
