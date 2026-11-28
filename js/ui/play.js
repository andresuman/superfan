import { newRun, current, answer } from '../engine/run.js';
import { newSeed } from '../engine/random.js';
import { medalThreshold, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { load, save } from '../storage.js';
import { esc, toast, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { footer, wireChrome } from './chrome.js';
import { bestFor } from './records.js';
import { renderEnd } from './end.js';

const NEXT_DELAY = 400;
const MISS_HOLD = 1200;

// challenge: { score, timeMs, seed } when the run answers a friend's link.
export function startRun(ctx, game, challenge = null) {
  const total = ctx.league.teams.length;
  const state = {
    run: newRun(game, ctx.league, challenge?.seed ?? newSeed()),
    best: bestFor(ctx.league.id, game.id),
    showIntro: !load('intro-seen'),
    shownAt: 0,
    locked: false,
    timer: 0,
  };
  save('intro-seen', true);

  const marks = ['bronze', 'silver', 'gold'].map((m) => ({ id: m, at: medalThreshold(m, total) }));
  const emoji = { bronze: '🥉', silver: '🥈', gold: '🥇' };
  const target = challenge ? challenge.score : state.best?.score;

  function bar() {
    const pct = (n) => `${(n / total) * 100}%`;
    return `
      <div class="bar">
        <span class="count">${state.run.score}/${total}</span>
        <div class="track">
          <div class="fill" style="width:${pct(state.run.score)}"></div>
          ${target ? `<span class="tick" style="left:${pct(target)}"></span>` : ''}
          ${marks
            .map((m) => `<span class="pin ${state.run.score >= m.at ? 'got' : ''}" data-medal="${m.id}" style="left:min(${pct(m.at)}, 94%)">${emoji[m.id]}${m.at}</span>`)
            .join('')}
        </div>
        <span class="time">${formatTime(state.run.timeMs)}</span>
      </div>`;
  }

  function prompt(q) {
    const strip = q.prompt.colors
      ? `<div class="jersey" style="--p:${q.prompt.colors[0]};--s:${q.prompt.colors[1]}"></div>`
      : '';
    return `
      <div class="prompt">
        ${state.showIntro ? `<p class="intro">${esc(t().intro)}<br>🥉${marks[0].at} · 🥈${marks[1].at} · 🥇${marks[2].at}</p>` : ''}
        <p class="ask">${esc(t().ask[game.id])}</p>
        <p class="big">${esc(q.prompt.text)}</p>
        ${strip}
      </div>`;
  }

  function show() {
    const q = current(state.run);
    ctx.app.innerHTML = `
      <section class="screen play game-${game.id}" data-seed="${state.run.seed}">
        ${bar()}
        ${prompt(q)}
        <div class="answers">
          ${q.options.map((o) => `<button type="button" class="answer" data-key="${esc(o.key)}">${esc(o.label)}</button>`).join('')}
        </div>
        ${footer()}
      </section>`;
    wireChrome(ctx, show);
    ctx.app.querySelectorAll('.answer').forEach((b) => b.addEventListener('click', () => pick(b)));
    state.shownAt = performance.now();
    state.locked = false;
    clearInterval(state.timer);
    const time = ctx.app.querySelector('.time');
    state.timer = setInterval(() => {
      if (!time.isConnected) return clearInterval(state.timer);
      time.textContent = formatTime(state.run.timeMs + performance.now() - state.shownAt);
    }, 250);
  }

  function pick(button) {
    if (state.locked) return;
    state.locked = true;
    clearInterval(state.timer);
    const q = current(state.run);
    const before = state.run.score;
    state.run = answer(state.run, button.dataset.key, performance.now() - state.shownAt);
    state.showIntro = false;
    const right = ctx.app.querySelector(`.answer[data-key="${CSS.escape(q.answer.key)}"]`);
    right.classList.add('right');
    right.insertAdjacentHTML('beforeend', icon('check'));

    if (state.run.score > before) {
      celebrate(before);
      setTimeout(() => onScreen() && (state.run.over ? finish() : show()), NEXT_DELAY);
      return;
    }
    button.classList.add('wrong');
    button.insertAdjacentHTML('beforeend', icon('x'));
    const skip = () => {
      clearTimeout(hold);
      document.removeEventListener('pointerdown', skip);
      if (onScreen()) finish();
    };
    const hold = setTimeout(skip, MISS_HOLD);
    setTimeout(() => document.addEventListener('pointerdown', skip), 150);
  }

  // False once the player has left the run (back button, wordmark), so late timers do nothing.
  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === state.run.seed;

  // Medal marks and the friend's score light up as soon as they are passed.
  function celebrate(before) {
    const score = state.run.score;
    ctx.app.querySelector('.count').textContent = `${score}/${total}`;
    ctx.app.querySelector('.fill').style.width = `${(score / total) * 100}%`;
    const reached = marks.find((m) => m.id !== 'gold' && m.at === score);
    if (reached) {
      const pin = ctx.app.querySelector(`.pin[data-medal="${reached.id}"]`);
      pin.classList.add('got');
      if (!reducedMotion()) pin.classList.add('pop');
    }
    if (challenge && before === challenge.score) toast(t().passed);
  }

  function finish() {
    clearInterval(state.timer);
    renderEnd(ctx, game, state.run, challenge);
  }

  show();
}
