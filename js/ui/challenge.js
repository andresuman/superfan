import { medalFor, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { esc } from './dom.js';
import { icon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { startRun } from './play.js';

export function renderChallenge(ctx, game, challenge) {
  const total = ctx.league.teams.length;
  const medal = medalFor(challenge.score, total);
  ctx.app.innerHTML = `
    <section class="screen challenge game-${game.id}">
      ${topBar(ctx)}
      <div class="dare">
        ${icon('target', 'target')}
        <p class="kicker">${esc(t().numberToBeat)} · ${esc(t().games[game.id])}, ${esc(t().levels[game.level])}</p>
        <p class="num">${challenge.score}<small>/${total}</small></p>
        <p>${medal ? `${medal.emoji} ` : ''}${esc(t().friendDid(formatTime(challenge.timeMs)))}</p>
        <h1 class="dare-title">${esc(t().challengeTitle)}</h1>
        <button type="button" class="btn start">${esc(t().start)}</button>
      </div>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderChallenge(ctx, game, challenge));
  ctx.app.querySelector('.start').addEventListener('click', () => startRun(ctx, game, challenge));
}
