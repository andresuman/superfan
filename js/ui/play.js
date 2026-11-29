import { newRun, current, answer } from '../engine/run.js';
import { newSeed } from '../engine/random.js';
import { medalThreshold, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { load, save } from '../storage.js';
import { esc, announce, clearToast } from './dom.js';
import { icon } from './icons.js';
import { bestFor } from './records.js';
import { teamLogo, wireLogos, preloadLogo } from './logo.js';
import { renderEnd } from './end.js';

const NEXT_DELAY = 400;
const MISS_HOLD = 1200;
const EMOJI = { bronze: '🥉', silver: '🥈', gold: '🥇' };

// challenge: { score, timeMs, seed } when the run answers a friend's link; a rematch passes the same one again.
export function startRun(ctx, game, challenge = null) {
  clearToast();
  const total = ctx.league.teams.length;
  const state = {
    run: newRun(game, ctx.league, challenge?.seed ?? newSeed()),
    showIntro: !load('intro-seen'),
    shownAt: 0,
    locked: false,
    timer: 0,
  };
  save('intro-seen', true);

  const marks = ['bronze', 'silver', 'gold'].map((m) => ({ id: m, at: medalThreshold(m, total) }));
  const target = challenge ? challenge.score : bestFor(ctx.league.id, game.id)?.score;

  // False once the player has left the run (back button, wordmark), so late timers do nothing.
  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === state.run.seed;

  // The bar is three segments, one per medal stretch, with a medal node sitting on each
  // boundary (bronze and silver between segments, gold at the finish line). No numbers:
  // the count next to the bar is the exact score, the bar is the position in the run.
  const segLen = [marks[0].at, marks[1].at - marks[0].at, total - marks[1].at];
  const segFill = (i, score) => {
    const start = i === 0 ? 0 : marks[i - 1].at;
    const end = i < 2 ? marks[i].at : total;
    return Math.round(Math.min(1, Math.max(0, (score - start) / (end - start))) * 10000) / 10000;
  };
  // x position of score n on the segmented track. The segments take (W - 20px); each
  // boundary crossed adds one 10px gap.
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const pos = (n) => {
    const gaps = marks.filter((m) => m.at < n).length;
    const base = r3((n / total) * 100);
    const inset = r3((n / total) * 20);
    return gaps ? `calc(${base}% - ${inset}px + ${gaps * 10}px)` : `calc(${base}% - ${inset}px)`;
  };

  function bar() {
    const score = state.run.score;
    return `
      <div class="bar">
        <button type="button" class="quit" aria-label="${esc(t().quit)}">✕</button>
        <span class="count">${score}/${total}</span>
        <div class="track" role="progressbar" aria-label="${esc(t().sr.progress)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${score}">
          ${segLen.map((g, i) => `<div class="seg" style="flex-grow:${g}"><div class="fill" style="transform:scaleX(${segFill(i, score)})"></div></div>`).join('')}
          ${target ? `<span class="tick" style="left:${pos(target)}"></span>` : ''}
          ${marks
            .map((m) => `<span class="pin ${m.id}${score >= m.at ? ' got' : ''}" style="left:${m.id === 'gold' ? '100%' : pos(m.at)}">${EMOJI[m.id]}</span>`)
            .join('')}
        </div>
        <span class="time">${formatTime(state.run.timeMs)}</span>
      </div>`;
  }

  // The shell is rendered once per run: the bar, the question phrase and the answers frame stay
  // put for the whole run; only the subject and the answer buttons change per question.
  function renderShell() {
    ctx.app.innerHTML = `
      <section class="screen play game-${game.id}" data-seed="${state.run.seed}">
        ${bar()}
        ${state.showIntro ? `<p class="intro">${esc(t().intro)}</p>` : ''}
        <div class="prompt">
          <p class="ask">${esc(t().ask[game.id])}</p>
          <div class="subject"></div>
        </div>
        <div class="answers"></div>
      </section>`;
    ctx.app.querySelector('.quit')?.addEventListener('click', quit);
  }

  function subjectHtml(q) {
    const strip = q.prompt.colors
      ? `<div class="jersey" style="--p:${q.prompt.colors[0]};--s:${q.prompt.colors[1]}"></div>`
      : '';
    // A question about a team shows its logo above the name. The name stays the question; the logo is a cue.
    const logo = q.prompt.team ? teamLogo(ctx, q.prompt.team, 'prompt-logo') : '';
    return `${logo}<h1 class="big" tabindex="-1">${esc(q.prompt.text)}</h1>${strip}`;
  }

  function show(said = '') {
    const q = current(state.run);
    // Only the subject and the answers change; the phrase above them was rendered once.
    const subject = ctx.app.querySelector('.subject');
    subject.innerHTML = subjectHtml(q);
    const answers = ctx.app.querySelector('.answers');
    answers.innerHTML = q.options.map((o) => `<button type="button" class="answer" data-key="${esc(o.key)}">${esc(o.label)}</button>`).join('');
    enter(subject);
    enter(answers);
    if (!state.showIntro) ctx.app.querySelector('.intro')?.remove();
    ctx.app.querySelectorAll('.answer').forEach((b) => b.addEventListener('click', () => pick(b)));
    wireLogos(ctx.app);
    preloadLogo(ctx, state.run.questions[state.run.index + 1]?.prompt.team);
    ctx.app.querySelector('.big').focus({ preventScroll: true });
    if (said) announce(said);
    state.shownAt = performance.now();
    state.locked = false;
    clearInterval(state.timer);
    const time = ctx.app.querySelector('.time');
    state.timer = setInterval(() => {
      if (!time.isConnected) return clearInterval(state.timer);
      time.textContent = formatTime(state.run.timeMs + performance.now() - state.shownAt);
    }, 250);
  }

  // Restart the entrance animation on an element that stays in the page.
  function enter(el) {
    el.classList.remove('enter');
    void el.offsetWidth;
    el.classList.add('enter');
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
      const reached = celebrate(before);
      const said = t().sr.right(state.run.score, total) + (reached ? ` ${t().sr.medal(reached.id)}` : '');
      setTimeout(() => onScreen() && (state.run.over ? finish() : show(said)), NEXT_DELAY);
      return;
    }
    button.classList.add('wrong');
    button.insertAdjacentHTML('beforeend', icon('x'));
    announce(t().sr.wrong(q.answer.label));
    // A tap skips the hold. Listening for the click (not the touch start) keeps that same tap from also
    // pressing a button on the end screen that appears under the finger.
    const skip = () => {
      clearTimeout(hold);
      document.removeEventListener('click', skip, true);
      if (onScreen()) finish();
    };
    const hold = setTimeout(skip, MISS_HOLD);
    setTimeout(() => document.addEventListener('click', skip, true), 150);
  }

  // The bar grows, and medals and the friend's score are celebrated as soon as they are passed.
  // Mid-run feedback is animation only: the pin (or the friend's tick) pulses on the bar. Nothing
  // written appears over the question; the medal is announced to screen readers with the next
  // question instead. Returns the medal reached, if any.
  function celebrate(before) {
    const score = state.run.score;
    ctx.app.querySelector('.count').textContent = `${score}/${total}`;
    ctx.app.querySelectorAll('.fill').forEach((el, i) => {
      el.style.transform = `scaleX(${segFill(i, score)})`;
    });
    const reached = marks.find((m) => m.at === score);
    if (reached) {
      ctx.app.querySelectorAll('.pin')[marks.indexOf(reached)].classList.add('got', 'pulse');
      return reached;
    }
    if (challenge && before === challenge.score) ctx.app.querySelector('.tick')?.classList.add('pulse');
    return null;
  }

  function finish() {
    clearInterval(state.timer);
    renderEnd(ctx, game, state.run, challenge);
  }

  // Quitting abandons the run: nothing is saved (records are only written on the end screen)
  // and the player goes back home.
  function quit() {
    clearInterval(state.timer);
    ctx.navigate(ctx.urlFor(ctx.league.id));
  }

  renderShell();
  show();
}
