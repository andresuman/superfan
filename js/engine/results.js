const MEDALS = [
  { id: 'gold', share: 1, emoji: '🥇' },
  { id: 'silver', share: 2 / 3, emoji: '🥈' },
  { id: 'bronze', share: 1 / 3, emoji: '🥉' },
];

export function medalThreshold(medal, total) {
  return Math.floor(MEDALS.find((m) => m.id === medal).share * total);
}

export function medalFor(score, total) {
  return MEDALS.find((m) => score > 0 && score >= Math.floor(m.share * total)) ?? null;
}

// Higher score wins; a tie goes to the lower time. Results look like { score, timeMs }.
export function isBetter(result, best) {
  if (!best) return true;
  if (result.score !== best.score) return result.score > best.score;
  return result.timeMs < best.timeMs;
}

export function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function shareText({ emoji, leagueName, gameName, score, total, timeMs, url }) {
  const medal = medalFor(score, total);
  const parts = [`${emoji} Superfan ${leagueName} · ${gameName} ${score}/${total}`];
  if (medal) parts[0] += ` ${medal.emoji}`;
  parts.push(formatTime(timeMs));
  return `${parts.join(' · ')}\n${url}`;
}
