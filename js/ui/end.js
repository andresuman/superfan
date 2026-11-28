import { games } from '../engine/games.js';
import { medalFor, nextMedal, formatTime, shareText } from '../engine/results.js';
import { challengeHash, beatsChallenge } from '../engine/challenge.js';
import { contextLine } from '../engine/teams.js';
import { isPerfect } from '../engine/run.js';
import { t } from '../i18n.js';
import { shareOrCopy } from '../share.js';
import { esc, toast, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { saveResult } from './records.js';
import { startRun } from './play.js';

function reaction(run, total) {
  const next = nextMedal(run.score, total);
  if (next.missing <= 2 && run.score > 0) return t().reactions.close(t().medals[next.medal.id]);
  const medal = medalFor(run.score, total);
  if (medal?.id === 'silver') return t().reactions.great;
  if (medal?.id === 'bronze') return t().reactions.good;
  if (run.score >= 5) return t().reactions.warm;
  return t().reactions.start;
}

// The team's logo, or a circle in its colors with its id when the file is missing. The id is always
// white with a dark halo: the secondary color on the primary fails contrast on most teams.
function logo(ctx, team) {
  const fallback = `<span class="logo-fallback" style="background:${team.colors[0]};color:#fff;text-shadow:1px 0 0 #000,-1px 0 0 #000,0 1px 0 #000,0 -1px 0 #000,1px 1px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000">${esc(team.id.toUpperCase())}</span>`;
  if (!team.logo) return fallback;
  const src = new URL(`assets/logos/${ctx.league.id}/${team.logo}`, ctx.root).href;
  return `<img class="logo" src="${src}" alt="" data-fallback="${esc(fallback)}">`;
}

function missedCard(ctx, game, run) {
  const { question, picked } = run.missed;
  const team = question.team;
  const division =
    game.id === 'divisions'
      ? `<p class="ctx">${esc(team.division)}: ${ctx.league.teams
          .filter((o) => o.division === team.division)
          .map((o) => esc(o.name))
          .join(' · ')}</p>`
      : '';
  return `
    <div class="missed">
      ${logo(ctx, team)}
      <p class="no"><span class="tag">${esc(t().you)}</span>${icon('x')} ${esc(picked.label)}</p>
      <p class="yes"><span class="tag">${esc(t().right)}</span>${icon('check')} ${esc(question.answer.label)}</p>
      <p class="ctx">${esc(contextLine(team))}</p>
      ${division}
    </div>`;
}

function confetti() {
  if (reducedMotion()) return '';
  const colors = ['#C9962B', '#C2410C', '#1971C2', '#5F3DC4', '#0B7285', '#FFD43B'];
  return `<div class="burst" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => {
    const angle = Math.PI + (i / 27) * Math.PI;
    const r = 70 + ((i * 37) % 60);
    const x = Math.round(Math.cos(angle) * r * 1.4);
    const y = Math.round(Math.sin(angle) * r * 0.9);
    return `<i style="--x:${x}px;--y:${y}px;--r:${i * 41}deg;--d:${(i % 7) * 90}ms;background:${colors[i % 6]}"></i>`;
  }).join('')}</div>`;
}

// The score counts up from 0, so even a short run feels earned.
function countUp(el, to) {
  if (reducedMotion() || to === 0) return;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / 500);
    el.textContent = Math.round(to * p);
    if (p < 1 && el.isConnected) requestAnimationFrame(step);
  };
  el.textContent = '0';
  requestAnimationFrame(step);
}

export function renderEnd(ctx, game, run, challenge) {
  const { league } = ctx;
  const total = league.teams.length;
  const record = saveResult(league.id, game.id, run) && run.score > 0;
  const medal = medalFor(run.score, total);
  const perfect = isPerfect(run);
  const next = nextMedal(run.score, total);
  const nextGame = games[(games.indexOf(game) + 1) % games.length];
  const won = challenge && beatsChallenge(run, challenge);

  const share = async () => {
    const reply = challenge && (won ? t().share.beat(challenge.score, run.score) : t().share.lost(challenge.score));
    const text = shareText({
      emoji: league.emoji,
      gameName: t().games[game.id],
      level: t().levels[game.level],
      score: run.score,
      total,
      timeMs: run.timeMs,
      url: ctx.urlFor(league.id, game.id) + challengeHash(run),
      cta: t().share.cta,
      reply,
      perfect: t().share.perfect,
    });
    if ((await shareOrCopy(text)) === 'copied') toast(t().copied);
  };

  const diff = challenge && run.score - challenge.score;
  const vsFriend = challenge ? `<span class="chip">${esc(diff === 0 ? t().tie(won) : t().vsFriend(diff))}</span>` : '';
  const recordChip = record ? `<span class="chip record">${esc(t().newRecord)}</span>` : '';
  const nextChip = next ? `<span class="chip">${esc(t().moreFor(next.missing, next.medal.id, next.medal.emoji))}</span>` : '';
  const time = run.score > 0 ? formatTime(run.timeMs) : '';
  const meta = [medal && `${medal.emoji} <span class="medal-name">${esc(t().medals[medal.id])}</span>`, time].filter(Boolean).join(' · ');
  // In a challenge, Again is a rematch of the same run; "New run" starts a fresh one.
  const newRun = challenge ? `<button type="button" class="link" data-act="new">${esc(t().newRun)}</button>` : '';

  const body = perfect
    ? `
      ${confetti()}
      <div class="gold">
        <p class="medal-big">🥇</p>
        <h1 class="gold-title">${esc(t().superfan)}</h1>
        <p class="gold-sub">${esc(t().perfectScore(`${run.score}/${total}`))}</p>
        <p class="gold-time">${formatTime(run.timeMs)}</p>
        <p class="muted">${esc(t().faster)}</p>
        <div class="chips">${recordChip}${vsFriend}</div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(t().challengeFriends)}</button>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(t().again)}</button>
          <a class="btn secondary" href="${ctx.urlFor(league.id, nextGame.id)}" data-nav>${esc(t().games[nextGame.id])} ▸</a>
        </div>
        ${newRun}
      </div>`
    : `
      <div class="result">
        <h1 class="react">${esc(reaction(run, total))}</h1>
        <p class="score"><span class="count-up">${run.score}</span><small>/${total}</small></p>
        ${meta ? `<p class="muted">${meta}</p>` : ''}
        <div class="chips">${recordChip}${vsFriend}${nextChip}</div>
      </div>
      ${missedCard(ctx, game, run)}
      <div class="pair">
        <button type="button" class="btn primary" data-act="again">${icon('again')} ${esc(t().again)}</button>
        <button type="button" class="btn secondary" data-act="share">${icon('share')} ${esc(t().challenge)}</button>
      </div>
      <div class="links">${newRun}<a class="link" href="${ctx.urlFor(league.id)}" data-nav>${esc(t().otherGames)}</a></div>`;

  ctx.app.innerHTML = `<section class="screen end ${perfect ? 'is-gold' : ''} game-${game.id}">${body}</section>`;
  ctx.app.querySelector('img[data-fallback]')?.addEventListener('error', (e) => {
    e.target.outerHTML = e.target.dataset.fallback;
  });
  const score = ctx.app.querySelector('.count-up');
  if (score) countUp(score, run.score);
  ctx.app.querySelector('h1').setAttribute('tabindex', '-1');
  ctx.app.querySelector('h1').focus({ preventScroll: true });
  ctx.app.querySelector('[data-act="share"]').addEventListener('click', share);
  ctx.app.querySelector('[data-act="again"]').addEventListener('click', () => startRun(ctx, game, challenge));
  ctx.app.querySelector('[data-act="new"]')?.addEventListener('click', () => {
    history.replaceState(null, '', ctx.urlFor(league.id, game.id));
    startRun(ctx, game);
  });
}
