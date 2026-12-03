import { games } from '../engine/games.js';
import { medalFor, formatTime, shareCase } from '../engine/results.js';
import { headline, againKind, nextGame as pickNextGame } from '../engine/outcome.js';
import { challengeHash, beatsChallenge } from '../engine/challenge.js';
import { contextLine, placeLine, fullName } from '../engine/teams.js';
import { isPerfect } from '../engine/run.js';
import { t, divisionName, gameName, gameTitle } from '../i18n.js';
import { shareOrCopy } from '../share.js';
import { esc, toast, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { saveResult, bestFor, markPlayed } from './records.js';
import { teamLogo, wireLogos } from './logo.js';
import { startRun } from './play.js';
import { shownLabel } from './run.js';

// Conferences: the tapped team with its real division, then the whole division that was open.
function missedBoardCard(ctx, run) {
  const { team, division } = run.missed;
  const members = ctx.league.teams.filter((o) => o.division === division).map((o) => o.name).sort().map(esc);
  return `
    <div class="missed">
      ${teamLogo(ctx, team)}
      <p class="no"><span class="sr-only">${esc(t().sr.yourAnswer)}</span>${icon('x')} ${esc(team.name)} · ${esc(divisionName(team.division))}</p>
      <p class="yes"><span class="sr-only">${esc(t().sr.rightAnswer)}</span>${icon('check')} ${esc(divisionName(division))}: ${members.join(' · ')}</p>
    </div>`;
}

function missedCard(ctx, game, run) {
  if (game.format === 'board') return missedBoardCard(ctx, run);
  const shown = (label) => shownLabel(game, label);
  const { question, picked } = run.missed;
  const team = question.team;
  // Divisions: the ✓ line already names the division, so the card lists its teams without repeating it.
  const card = game.endCard ?? 'context';
  const division =
    card === 'division'
      ? `<p class="ctx">${ctx.league.teams
          .filter((o) => o.division === team.division)
          .map((o) => o.name)
          .sort()
          .map(esc)
          .join(' · ')}</p>`
      : '';
  const line = card === 'draft' ? t().draftContext(team, fullName(team)) : card === 'division' ? placeLine(team) : contextLine(team, divisionName(team.division));
  return `
    <div class="missed">
      ${teamLogo(ctx, team)}
      <p class="no"><span class="sr-only">${esc(t().sr.yourAnswer)}</span>${icon('x')} ${esc(shown(picked.label))}</p>
      <p class="yes"><span class="sr-only">${esc(t().sr.rightAnswer)}</span>${icon('check')} ${esc(shown(question.answer.label))}</p>
      <p class="ctx">${esc(line)}</p>
      ${division}
    </div>`;
}

function confetti() {
  if (reducedMotion()) return '';
  // Gold, the game's color and white: the moment is about the gold medal.
  const colors = ['#C9962B', '#E9C46A', '#FFD43B', 'var(--game)', '#fff'];
  return `<div class="burst" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => {
    const angle = Math.PI + (i / 27) * Math.PI;
    const r = 70 + ((i * 37) % 60);
    const x = Math.round(Math.cos(angle) * r * 1.4);
    const y = Math.round(Math.sin(angle) * r * 0.75);
    return `<i style="--x:${x}px;--y:${y}px;--r:${i * 41}deg;--d:${(i % 7) * 90}ms;background:${colors[i % colors.length]}"></i>`;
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
  const record = saveResult(league.id, game.id, run);
  markPlayed(league.id, game.id);
  const medal = medalFor(run.score, total);
  const perfect = isPerfect(run);
  const nextGame = pickNextGame(games, game, perfect, (id) => bestFor(league.id, id, total)?.score === total);
  const won = challenge && beatsChallenge(run, challenge);
  const said = perfect ? null : headline(run, total, challenge, record);
  // When "New best!" is the headline, it is not repeated as a chip.
  const recordHeadline = said?.key === 'newRecord';
  const title = !said ? '' : said.key === 'newRecord' ? t().newRecord : said.key === 'close' ? t().reactions.close(t().medals[said.medal]) : t().reactions[said.key];
  const againLabel = t()[againKind(run, challenge)];
  const nextLink = (className) =>
    `<a class="${className}" href="${ctx.urlFor(league.id, nextGame.id)}" data-nav="replace">${esc(gameName(league, nextGame.id))} ${icon('caret')}</a>`;

  const share = async () => {
    const sentence = t().share[shareCase(run, total, challenge)]({
      title: gameTitle(league, game.id),
      score: `${run.score}/${total}`,
      medal: medal ? ` ${medal.emoji}` : '',
      friend: challenge?.score,
      time: formatTime(run.timeMs),
      friendTime: challenge && formatTime(challenge.timeMs),
    });
    // The link goes alone on the last line: messaging apps build the preview from it.
    const text = `${league.emoji} ${sentence}\n${ctx.urlFor(league.id, game.id)}${challengeHash(run)}`;
    const result = await shareOrCopy(text);
    if (result === 'copied') toast(t().copied);
    if (result === 'failed') toast(t().shareFailed);
  };

  const diff = challenge && run.score - challenge.score;
  const vsFriend = challenge ? `<span class="chip">${esc(diff === 0 ? t().tie(formatTime(run.timeMs), formatTime(challenge.timeMs), perfect ? won : undefined) : t().vsFriend(diff))}</span>` : '';
  const recordChip = record && !recordHeadline ? `<span class="chip record">${icon('trophy')} ${esc(t().newRecord)}</span>` : '';
  const time = run.score > 0 && run.timeMs >= 1000 ? formatTime(run.timeMs) : '';
  const meta = [medal && `${medal.emoji} <span class="medal-name">${esc(t().medals[medal.id])}</span>`, time].filter(Boolean).join(' · ');
  // In a challenge, Again is a rematch of the same run; a fresh run starts from the home screen.

  const body = perfect
    ? `
      <div class="gold-screen">
        <div class="medal-wrap">${confetti()}<p class="medal-big">🥇</p></div>
        <h1 class="gold-title">${esc(t().superfan)}</h1>
        <p class="gold-sub">${esc(t().perfectScore(`${run.score}/${total}`))}</p>
        <p class="gold-time">${formatTime(run.timeMs)}</p>
        <p class="muted">${esc(t().faster)}</p>
        <div class="chips">${recordChip}${vsFriend}</div>
      </div>
      <div class="actions">
        <button type="button" class="btn primary" data-act="share">${icon('share')} ${esc(t().challengeFriends)}</button>
        <div class="pair">
          <button type="button" class="btn secondary" data-act="again">${icon('again')} ${esc(againLabel)}</button>
          ${nextLink('btn secondary')}
        </div>
        <div class="links"><a class="home-link" href="${ctx.urlFor(league.id)}" data-nav="replace" aria-label="${esc(t().home)}">${icon('home')}</a></div>
      </div>`
    : `
      <div class="end-main">
        <div class="result">
          <h1 class="react">${esc(title)}</h1>
          <p class="score"><span class="count-up">${run.score}</span><small>/${total}</small></p>
          ${meta ? `<p class="meta">${meta}</p>` : ''}
          <div class="chips">${recordChip}${vsFriend}</div>
        </div>
        ${missedCard(ctx, game, run)}
      </div>
      <div class="actions">
        <div class="pair">
          <button type="button" class="btn primary" data-act="again">${icon('again')} ${esc(againLabel)}</button>
          <button type="button" class="btn secondary" data-act="share">${icon('share')} ${esc(t().challenge)}</button>
        </div>
        <div class="links"><a class="home-link" href="${ctx.urlFor(league.id)}" data-nav="replace" aria-label="${esc(t().home)}">${icon('home')}</a>${nextLink('next-link')}</div>
      </div>`;

  ctx.app.innerHTML = `<section class="screen end ${perfect ? 'is-gold' : ''} game-${game.id}">${body}</section>`;
  wireLogos(ctx.app);
  const score = ctx.app.querySelector('.count-up');
  if (score) countUp(score, run.score);
  ctx.app.querySelector('h1').setAttribute('tabindex', '-1');
  ctx.app.querySelector('h1').focus({ preventScroll: true });
  ctx.app.querySelector('[data-act="share"]').addEventListener('click', share);
  ctx.app.querySelector('[data-act="again"]').addEventListener('click', () => startRun(ctx, game, challenge));
}
