import { medalFor, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { esc, setTitle } from './dom.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { startRun } from './play.js';

export function renderChallenge(ctx, game, challenge) {
  setTitle(`${t().gameTitles[game.id]} · Superfan`);
  const total = ctx.league.teams.length;
  const medal = medalFor(challenge.score, total);
  ctx.app.innerHTML = `
    <section class="screen challenge game-${game.id}">
      ${topBar(ctx)}
      <div class="dare">
        <h1 class="dare-game">${esc(t().gameTitles[game.id])}</h1>
        <p class="dare-rule">${esc(t().gameDescriptions[game.id])}</p>
        <p class="kicker">${esc(t().numberToBeat)}</p>
        <p class="num">${challenge.score}<small>/${total}</small></p>
        ${challenge.score > 0 ? `<p>${medal ? `${medal.emoji} ` : ''}${esc(t().friendDid(formatTime(challenge.timeMs)))}</p>` : ''}
        <p class="dare-title">${esc(t().challengeTitle)}</p>
        <button type="button" class="btn start">${esc(t().start)}</button>
      </div>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderChallenge(ctx, game, challenge));
  ctx.app.querySelector('.start').addEventListener('click', () => startRun(ctx, game, challenge));
}
