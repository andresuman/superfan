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

// The next medal still to win and how many right answers it needs, or null after gold.
export function nextMedal(score, total) {
  const next = [...MEDALS].reverse().find((m) => score < Math.floor(m.share * total));
  return next ? { medal: next, missing: Math.floor(next.share * total) - score } : null;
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

// Rows of 8: right answers, then the miss (if any), then the teams not reached.
export function resultGrid(score, total) {
  const cells = Array.from({ length: total }, (_, i) => (i < score ? '🟩' : i === score ? '🟥' : '⬜'));
  const rows = [];
  for (let i = 0; i < total; i += 8) rows.push(cells.slice(i, i + 8).join(''));
  return rows.join('\n');
}

// Words come from the UI language: gameName, level, cta ("Beat me:"), and optional reply and perfect lines.
export function shareText({ emoji, gameName, level, score, total, timeMs, url, cta, reply, perfect }) {
  const medal = medalFor(score, total);
  return [
    `${emoji} Superfan · ${gameName} (${level})`,
    reply,
    `${score}/${total}${medal ? ` ${medal.emoji}` : ''} · ${formatTime(timeMs)}`,
    score === total ? perfect : null,
    resultGrid(score, total),
    `${cta} ${url}`,
  ]
    .filter(Boolean)
    .join('\n');
}
