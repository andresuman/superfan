import { medalFor, nextMedal } from './results.js';
import { beatsChallenge } from './challenge.js';

// What the end and challenge screens say, decided without the DOM so it can be tested. The words live in the UI
// language files; these return their keys.

// The headline: in a challenge it reacts to the friend's score first; otherwise to the medal ladder. A new best
// replaces the two low reactions ("Warming up!", "Don't give up!"), which would contradict it.
// Returns { key } (a key of `reactions`, or 'newRecord') and, for 'close', the medal id.
export function headline(run, total, challenge, record) {
  if (challenge) {
    const diff = run.score - challenge.score;
    if (diff > 0) return { key: 'beat' };
    if (diff === 0 && beatsChallenge(run, challenge)) return { key: 'wonOnTime' };
    return { key: diff >= -2 ? 'almost' : 'notThisTime' };
  }
  const next = nextMedal(run.score, total);
  if (next && next.missing <= 2 && run.score > 0) return { key: 'close', medal: next.medal.id };
  const medal = medalFor(run.score, total);
  if (medal?.id === 'silver') return { key: 'great' };
  if (medal?.id === 'bronze') return { key: 'good' };
  if (record) return { key: 'newRecord' };
  return { key: run.score >= 5 ? 'warm' : 'start' };
}

// The Again button: a plain new run, or, in a challenge, the same run again. It reads as a revenge only after a loss.
export function againKind(run, challenge) {
  return challenge && !beatsChallenge(run, challenge) ? 'rematch' : 'again';
}

// A perfect score can only be beaten on time.
export function challengeKicker(score, total) {
  return score === total ? 'timeToBeat' : 'numberToBeat';
}
