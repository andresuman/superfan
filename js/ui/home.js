import { games } from '../engine/games.js';
import { medalFor, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { esc } from './dom.js';
import { icon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { bestFor } from './records.js';

const PIPS = { easy: 1, medium: 2, hard: 3 };

export function pips(level) {
  const n = PIPS[level];
  return `<span class="pips" aria-hidden="true">${'●'.repeat(n)}${'○'.repeat(3 - n)}</span>`;
}

function pill(best, total) {
  if (!best) return `<span class="pill">${esc(t().play)}</span>`;
  const medal = medalFor(best.score, total);
  const time = medal?.id === 'gold' ? ` <small>${formatTime(best.timeMs)}</small>` : '';
  return `<span class="pill">${medal ? `${medal.emoji} ` : ''}${best.score}/${total}${time}</span>`;
}

export function renderHome(ctx) {
  const { league } = ctx;
  const total = league.teams.length;
  const bests = games.map((g) => bestFor(league.id, g.id));
  const medals = bests.map((b) => b && medalFor(b.score, total));
  const golds = medals.filter((m) => m?.id === 'gold').length;

  ctx.app.innerHTML = `
    <section class="screen home">
      ${topBar(ctx)}
      <h1 class="headline">${esc(t().headline)}</h1>
      <div class="shelf">
        ${medals
          .map((m, i) => {
            const label = esc(t().sr.shelf(t().games[games[i].id], m && t().medals[m.id]));
            return `<span class="slot${m ? '' : ' empty'}" role="img" aria-label="${label}">${m ? m.emoji : ''}</span>`;
          })
          .join('')}
        <p>${esc(t().golds(golds, games.length))}</p>
      </div>
      <nav class="tiles">
        ${games
          .map(
            (g, i) => `
          <a class="tile game-${g.id}" href="${ctx.urlFor(league.id, g.id)}" data-nav style="--i:${i}">
            ${bests[i] ? '' : `<span class="sticker">${esc(t().new)}</span>`}
            <span class="level">${esc(t().levels[g.level])} ${pips(g.level)}</span>
            ${icon(g.id, 'tile-bg')}
            ${icon(g.id, 'tile-icon')}
            <span class="tile-name">${esc(t().games[g.id])}</span>
            ${pill(bests[i], total)}
          </a>`,
          )
          .join('')}
      </nav>
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderHome(ctx));
}
