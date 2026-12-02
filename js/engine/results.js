import { beatsChallenge } from './challenge.js';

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

// Which share sentence fits the run: a challenge reply (beat, lost or tie decided on time) or, without a
// challenge, a plain result (normal or perfect). The words live in the UI language files.
export function shareCase(run, total, challenge) {
  const perfect = run.score === total;
  if (challenge) {
    if (run.score === challenge.score) {
      const won = beatsChallenge(run, challenge);
      // Both perfect: the sentence names the two times instead of the scores.
      if (perfect) return won ? 'tieWonPerfect' : 'tieLostPerfect';
      return won ? 'tieWon' : 'tieLost';
    }
    if (run.score > challenge.score) return perfect ? 'beatPerfect' : 'beat';
    return 'lost';
  }
  return perfect ? 'perfect' : 'normal';
}
