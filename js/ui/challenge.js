import { medalFor, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { esc } from './dom.js';
import { icon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { pips } from './home.js';
import { startRun } from './play.js';

export function renderChallenge(ctx, game, challenge) {
  const total = ctx.league.teams.length;
  const medal = medalFor(challenge.score, total);
  ctx.app.innerHTML = `
    <section class="screen challenge game-${game.id}">
      ${topBar(ctx)}
      <div class="dare">
        ${icon('target', 'target')}
        <p class="kicker">${esc(t().numberToBeat)}</p>
        <p class="num">${challenge.score}<small>/${total}</small></p>
        <p>${medal ? `${medal.emoji} ` : ''}${esc(t().friendDid(formatTime(challenge.timeMs)))}</p>
        <p class="game-tag">${icon(game.id)} ${esc(t().games[game.id])} · ${esc(t().levels[game.level])} ${pips(game.level)}</p>
        <h1 class="beat">${esc(t().beatIt)}</h1>
        <button type="button" class="btn start">${esc(t().start)}</button>
      </div>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderChallenge(ctx, game, challenge));
  ctx.app.querySelector('.start').addEventListener('click', () => startRun(ctx, game, challenge));
}
