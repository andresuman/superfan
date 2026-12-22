import { gamesOf } from '../engine/games.js';
import { medalFor, formatTime } from '../engine/results.js';
import { t, sportText, gameName } from '../i18n.js';
import { esc, setTitle } from './dom.js';
import { icon, gameIcon } from './icons.js';
import { topBar, footer, wireChrome } from './chrome.js';
import { bestFor, wasPlayed, lastMatch } from './records.js';

const PIPS = { easy: 1, medium: 2, hard: 3 };

function pips(level) {
  const n = PIPS[level];
  return `<span class="pips" aria-hidden="true">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(3 - n)}</span>`;
}

function pill(best, total) {
  if (!best) return `<span class="pill">${esc(t().play)} ${icon('caret')}</span>`;
  const medal = medalFor(best.score, total);
  const time = medal?.id === 'gold' ? ` <small>${formatTime(best.timeMs)}</small>` : '';
  const score = `${best.score}/${total}`;
  return `<span class="pill">${medal ? `${medal.emoji} ${score}${time}` : esc(t().best(score))}</span>`;
}

// What a screen reader hears for a tile: the game first, then its level and progress.
function tileLabel(league, game, best, total, fresh) {
  const medal = best && medalFor(best.score, total);
  return t().sr.tile({
    game: gameName(league, game.id),
    level: t().levels[game.level],
    score: best?.score,
    fresh,
    total,
    medal: medal && t().medals[medal.id],
    time: medal?.id === 'gold' ? formatTime(best.timeMs) : null,
  });
}

export function renderHome(ctx) {
  setTitle(sportText(ctx.league).homeTitle);
  const { league } = ctx;
  const total = league.teams.length;
  // The finder is not a tile: it is the banner above them, open to any fan. Like a tile, it ends in a
  // white pill: "Find out" until a first result, then the last match ("Titans · 80%"; no logo, as
  // nowhere on the home). The banner already says what it is, so it links with #play and skips the
  // landing screen.
  const games = gamesOf(league);
  const tiles = games.filter((g) => g.format !== 'finder');
  const finder = games.find((g) => g.format === 'finder');
  const bests = tiles.map((g) => bestFor(league.id, g.id, total));
  // NEW until the first finished run, even one that scored 0.
  const fresh = tiles.map((g, i) => !bests[i] && !wasPlayed(league.id, g.id));
  const match = finder && lastMatch(league.id, league.teams);
  const matchPill = match
    ? `<span class="pill">${esc(match.team.name)} · ${match.pct}%</span>`
    : `<span class="pill">${esc(t().finder.find)} ${icon('caret')}</span>`;

  ctx.app.innerHTML = `
    <section class="screen home">
      ${topBar(ctx, null)}
      <div class="home-head">
        <h1 class="headline">${league.icon ? icon(league.icon, 'sport') : ''}${esc(sportText(league).headline)}</h1>
        <a class="pill sport-switch" href="${ctx.urlFor(null)}" data-nav>${esc(t().picker.others)} ${icon('caret')}</a>
      </div>
      ${finder ? `<a class="finder-banner game-${finder.id}" href="${ctx.urlFor(league.id, finder.id)}#play" data-nav>
        ${gameIcon(league, finder.id, 'finder-banner-bg')}
        <span class="finder-banner-text"><strong>${esc(t().finder.title)}</strong>${matchPill}</span>
      </a>` : ''}
      ${tiles.length ? `<h2 class="section-label">${esc(t().challenges)}</h2>
      <nav class="tiles">
        ${tiles
          .map(
            (g, i) => `
          <a class="tile game-${g.id}" href="${ctx.urlFor(league.id, g.id)}" data-nav style="--i:${i}" aria-label="${esc(tileLabel(league, g, bests[i], total, fresh[i]))}">
            ${fresh[i] ? `<span class="sticker">${esc(t().new)}</span>` : ''}
            <span class="level">${esc(t().levels[g.level])} ${pips(g.level)}</span>
            ${gameIcon(league, g.id, 'tile-bg')}
            <span class="tile-name">${esc(gameName(league, g.id))}</span>
            ${pill(bests[i], total)}
          </a>`,
          )
          .join('')}
      </nav>` : ''}
      ${footer()}
    </section>`;
  wireChrome(ctx, () => renderHome(ctx));
}
