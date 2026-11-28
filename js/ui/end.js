import { games } from '../engine/games.js';
import { medalFor, nextMedal, formatTime, shareText } from '../engine/results.js';
import { challengeHash } from '../engine/challenge.js';
import { contextLine } from '../engine/teams.js';
import { isPerfect } from '../engine/run.js';
import { t } from '../i18n.js';
import { shareOrCopy } from '../share.js';
import { esc, toast, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { footer, wireChrome } from './chrome.js';
import { saveResult } from './records.js';
import { startRun } from './play.js';

function beatFriend(run, challenge) {
  return run.score > challenge.score || (run.score === challenge.score && run.timeMs < challenge.timeMs);
}

function reaction(run, total) {
  const next = nextMedal(run.score, total);
  if (next.missing <= 2 && run.score > 0) return t().reactions.close(t().medals[next.medal.id]);
  const medal = medalFor(run.score, total);
  if (medal?.id === 'silver') return t().reactions.great;
  if (medal?.id === 'bronze') return t().reactions.good;
  return t().reactions.start;
}

// The team's logo, or a circle in its colors with its id when the file is missing.
function logo(ctx, team) {
  const fallback = `<span class="logo-fallback" style="background:${team.colors[0]};color:${team.colors[1]}">${esc(team.id.toUpperCase())}</span>`;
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
      <p><span class="no">${icon('x')} ${esc(picked.label)}</span> <span class="muted">${esc(t().you)}</span></p>
      <p><span class="yes">${icon('check')} ${esc(question.answer.label)}</span> <span class="muted">${esc(t().right)}</span></p>
      <p class="ctx">${esc(contextLine(team))}</p>
      ${division}
    </div>`;
}

function confetti() {
  if (reducedMotion()) return '';
  const colors = ['#C9962B', '#D9480F', '#1971C2', '#5F3DC4', '#0B7285', '#FFD43B'];
  return `<div class="burst" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => {
    const angle = Math.PI + (i / 27) * Math.PI;
    const r = 70 + ((i * 37) % 60);
    return `<i style="--x:${Math.round(Math.cos(angle) * r * 1.4)}px;--y:${Math.round(Math.sin(angle) * r * 0.9)}px;--r:${i * 41}deg;background:${colors[i % 6]}"></i>`;
  }).join('')}</div>`;
}

export function renderEnd(ctx, game, run, challenge) {
  const { league } = ctx;
  const total = league.teams.length;
  const record = saveResult(league.id, game.id, run);
  const medal = medalFor(run.score, total);
  const perfect = isPerfect(run);
  const nextGame = games[(games.indexOf(game) + 1) % games.length];

  const share = async () => {
    const reply = challenge && (beatFriend(run, challenge) ? t().share.beat(challenge.score, run.score) : t().share.lost(challenge.score));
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

  const vsFriend = challenge ? `<span class="chip">${esc(t().vsFriend(run.score - challenge.score))}</span>` : '';
  const recordChip = record ? `<span class="chip record">${esc(t().newRecord)}</span>` : '';

  const body = perfect
    ? `
      ${confetti()}
      <div class="gold">
        <p class="medal-big">🥇</p>
        <h1 class="gold-title">${esc(t().superfan)}</h1>
        <p class="gold-sub">${esc(t().perfectScore(`${run.score}/${total}`))}</p>
        <p class="gold-time">${formatTime(run.timeMs)}${record ? ` <small>${esc(t().record)}</small>` : ''}</p>
        <p class="muted">${esc(t().faster)}</p>
        <div class="chips">${vsFriend}</div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(t().challengeFriends)}</button>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(t().again)}</button>
          <a class="btn secondary" href="${ctx.urlFor(league.id, nextGame.id)}" data-nav>${esc(t().games[nextGame.id])} ▸</a>
        </div>
      </div>`
    : `
      <div class="result">
        <h1 class="react">${esc(reaction(run, total))}</h1>
        <p class="score">${run.score}<small>/${total}</small></p>
        <p class="muted">${medal ? `${medal.emoji} <span class="medal-name">${esc(t().medals[medal.id])}</span> · ` : ''}${formatTime(run.timeMs)}</p>
        <div class="chips">${recordChip}${vsFriend}
          <span class="chip">${esc(t().moreFor(nextMedal(run.score, total).missing, nextMedal(run.score, total).medal.emoji))}</span></div>
      </div>
      ${missedCard(ctx, game, run)}
      <div class="pair">
        <button type="button" class="btn primary" data-act="again">${icon('again')} ${esc(t().again)}</button>
        <button type="button" class="btn secondary" data-act="share">${icon('share')} ${esc(t().challenge)}</button>
      </div>
      <a class="link" href="${ctx.urlFor(league.id)}" data-nav>${esc(t().otherGames)}</a>`;

  ctx.app.innerHTML = `<section class="screen end ${perfect ? 'is-gold' : ''} game-${game.id}">${body}${footer()}</section>`;
  wireChrome(ctx, () => renderEnd(ctx, game, run, challenge));
  ctx.app.querySelector('img[data-fallback]')?.addEventListener('error', (e) => {
    e.target.outerHTML = e.target.dataset.fallback;
  });
  ctx.app.querySelector('[data-act="share"]').addEventListener('click', share);
  ctx.app.querySelector('[data-act="again"]').addEventListener('click', () => {
    if (location.hash) history.replaceState(null, '', ctx.urlFor(league.id, game.id));
    startRun(ctx, game);
  });
}
