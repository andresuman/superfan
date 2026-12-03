import { medalFor, formatTime } from '../engine/results.js';
import { challengeKicker } from '../engine/outcome.js';
import { t, gameTitle, gameDescription } from '../i18n.js';
import { esc, setTitle } from './dom.js';
import { icon, gameIcon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { startRun } from './play.js';

// The landing screen for someone arriving from a challenge link: the app's own light look, with the
// game's colored card (as on the home tiles) so it still matches the link preview they tapped.
export function renderChallenge(ctx, game, challenge) {
  setTitle(`${gameTitle(ctx.league, game.id)} · Superfan`);
  const total = ctx.league.teams.length;
  const medal = medalFor(challenge.score, total);
  // The time only matters when the score can't be beaten: on a perfect score the race is on time.
  const time = challenge.score === total ? ` <small>${esc(t().inTime(formatTime(challenge.timeMs)))}</small>` : '';
  ctx.app.innerHTML = `
    <section class="screen challenge game-${game.id}">
      ${topBar(ctx)}
      <div class="dare">
        <div class="dare-card">
          ${gameIcon(ctx.league, game.id, 'dare-icon')}
          <h1 class="dare-game">${esc(gameTitle(ctx.league, game.id))}</h1>
          <p class="dare-rule">${esc(gameDescription(ctx.league, game.id))}</p>
        </div>
        <p class="kicker">${esc(t()[challengeKicker(challenge.score, total)])}</p>
        <p class="num">${medal ? `<span class="num-medal">${medal.emoji}</span> ` : ''}${challenge.score}<span class="of">/${total}</span>${time}</p>
        <p class="dare-title">${esc(t().challengeTitle)}</p>
        <button type="button" class="btn primary start">${esc(t().accept)}</button>
        <a class="link" href="${ctx.urlFor(ctx.league.id)}" data-nav>${esc(t().allGames)}</a>
      </div>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderChallenge(ctx, game, challenge));
  ctx.app.querySelector('.start').addEventListener('click', () => startRun(ctx, game, challenge));
}
