import { medalThreshold, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { esc } from './dom.js';
import { icon } from './icons.js';

const EMOJI = { bronze: '🥉', silver: '🥈', gold: '🥇' };

export function medalMarks(total) {
  return ['bronze', 'silver', 'gold'].map((m) => ({ id: m, at: medalThreshold(m, total) }));
}

// The top bar of a run: quit, score, progress and time. Shared by every game format.
// The bar is one continuous track, filled in the game's color. Bronze and silver each get a small
// tick inside the track, in the medal's color, centered with the emoji pin below it (dimmed until reached);
// gold has no tick — the end of the bar IS gold, so its emoji sits flush with the end.
// The target tick (the friend's score, or the player's own best) is black, centered on the bar, and uncapped.
// The fill is sized with scaleX, which collapses its own border-radius to ~1px, so the
// rounding lives on an untransformed clip wrapper (.fillclip) around it instead; the
// ticks and pins stay siblings of the wrapper, outside it, so they are not clipped.
export function progressBar({ score, total, target, timeMs }) {
  const marks = medalMarks(total);
  const pct = (n) => `${(n / total) * 100}%`;
  return `
      <div class="bar">
        <button type="button" class="quit" aria-label="${esc(t().quit)}">${icon('x')}</button>
        <span class="count">${score}/${total}</span>
        <div class="track" role="progressbar" aria-label="${esc(t().sr.progress)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${score}">
          <div class="fillclip"><div class="fill" style="transform:scaleX(${score / total})"></div></div>
          ${marks
            .filter((m) => m.id !== 'gold')
            .map((m) => `<span class="mtick ${m.id} ${score >= m.at ? 'got' : ''}" style="left:${pct(m.at)}"></span>`)
            .join('')}
          ${target ? `<span class="tick" style="left:${pct(target)}"></span>` : ''}
          ${marks
            .map((m) => `<span class="pin ${m.id} ${score >= m.at ? 'got' : ''}" style="left:${m.id === 'gold' ? '100%' : pct(m.at)}">${EMOJI[m.id]}</span>`)
            .join('')}
        </div>
        <span class="time">${formatTime(timeMs)}</span>
      </div>`;
}

// The bar grows, and medals and the friend's score are celebrated as soon as they are passed (a score can
// jump by more than one when a division completes itself). Mid-run feedback is animation only: the pin
// (or the friend's tick) pulses on the bar; nothing written appears over the game. Returns the medal
// reached, if any, so it can be announced to screen readers.
export function growBar(app, { before, score, total, friend }) {
  app.querySelector('.count').textContent = `${score}/${total}`;
  app.querySelector('.fill').style.transform = `scaleX(${score / total})`;
  if (friend != null && before <= friend && score > friend) app.querySelector('.tick')?.classList.add('pulse');
  const marks = medalMarks(total);
  const reached = marks.find((m) => m.id !== 'gold' && before < m.at && score >= m.at);
  if (!reached) return null;
  app.querySelectorAll('.pin')[marks.indexOf(reached)].classList.add('got', 'pulse');
  app.querySelectorAll('.mtick')[marks.indexOf(reached)]?.classList.add('got');
  // The score flashes in the medal's color too, so the moment is hard to miss (still nothing written).
  app.querySelector('.count').classList.add(`flash-${reached.id}`);
  return reached;
}
