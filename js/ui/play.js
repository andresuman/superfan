import { newRun, current, answer } from '../engine/run.js';
import { newSeed } from '../engine/random.js';
import { medalThreshold, formatTime } from '../engine/results.js';
import { t } from '../i18n.js';
import { load, save } from '../storage.js';
import { esc } from './dom.js';
import { icon } from './icons.js';
import { bestFor } from './records.js';
import { renderEnd } from './end.js';

const NEXT_DELAY = 400;
const MISS_HOLD = 1200;
const EMOJI = { bronze: '🥉', silver: '🥈', gold: '🥇' };

// challenge: { score, timeMs, seed } when the run answers a friend's link; a rematch passes the same one again.
export function startRun(ctx, game, challenge = null) {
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
  const pct = (n) => `${(n / total) * 100}%`;
  // Pins are centered on their mark (translateX(-50%) in CSS). The gold pin sits at 100%, so centering
  // it would push half of it past the end of the track and into the time; it is right-aligned instead.
  const pinStyle = (m) => (m.id === 'gold' ? 'left:100%;transform:translateX(-100%)' : `left:min(${pct(m.at)}, 94%)`);

  // False once the player has left the run (back button, wordmark), so late timers do nothing.
  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === state.run.seed;

  function bar() {
    const score = state.run.score;
    return `
      <div class="bar">
        <button type="button" class="quit" aria-label="${esc(t().quit)}">✕</button>
        <span class="count">${score}/${total}</span>
        <div class="track" role="progressbar" aria-label="${esc(t().sr.progress)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${score}">
          <div class="fill" style="transform:scaleX(${score / total})"></div>
          ${target ? `<span class="tick" style="left:${pct(target)}"></span>` : ''}
          ${marks
            .map((m) => `<span class="pin ${score >= m.at ? 'got' : ''}" style="${pinStyle(m)}">${EMOJI[m.id]}${m.at}</span>`)
            .join('')}
        </div>
        <span class="time">${formatTime(state.run.timeMs)}</span>
      </div>`;
  }

  function prompt(q) {
    const strip = q.prompt.colors
      ? `<div class="jersey" style="--p:${q.prompt.colors[0]};--s:${q.prompt.colors[1]}"></div>`
      : '';
    const intro = state.showIntro
      ? `<p class="intro">${esc(t().intro)}<br>${marks.map((m) => `${EMOJI[m.id]}${m.at}`).join(' · ')}</p>`
      : '';
    // Cities shows the team's logo next to its name, Divisions above it. The name always stays —
    // the logo only adds a visual cue, it never replaces the question.
    const logo = q.prompt.team ? teamLogo(q.prompt.team) : '';
    const heading =
      q.prompt.logo === 'above'
        ? `<div class="prompt-team above">${logo}<h1 class="big" tabindex="-1">${esc(q.prompt.text)}</h1></div>`
        : q.prompt.logo === 'side'
          ? `<div class="prompt-team">${logo}<h1 class="big" tabindex="-1">${esc(q.prompt.text)}</h1></div>`
          : `<h1 class="big" tabindex="-1">${esc(q.prompt.text)}</h1>`;
    return `
      <div class="prompt">
        ${intro}
        <p class="ask">${esc(t().ask[game.id])}</p>
        ${heading}
        ${strip}
      </div>`;
  }

  // The team's logo, or a circle in its colors with its id when the file is missing — the same
  // fallback as the end screen's missed card.
  function teamLogo(team) {
    const fallback = `<span class="logo-fallback prompt-logo" style="background:${team.colors[0]};color:#fff;text-shadow:1px 0 0 #000,-1px 0 0 #000,0 1px 0 #000,0 -1px 0 #000,1px 1px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000">${esc(team.id.toUpperCase())}</span>`;
    if (!team.logo) return fallback;
    const src = new URL(`assets/logos/${ctx.league.id}/${team.logo}`, ctx.root).href;
    return `<img class="logo prompt-logo" src="${src}" alt="" data-fallback="${esc(fallback)}">`;
  }

  function show(announce = '') {
    const q = current(state.run);
    ctx.app.innerHTML = `
      <section class="screen play game-${game.id}" data-seed="${state.run.seed}">
        ${bar()}
        ${prompt(q)}
        <div class="answers">
          ${q.options.map((o) => `<button type="button" class="answer" data-key="${esc(o.key)}">${esc(o.label)}</button>`).join('')}
        </div>
        <p class="sr-only" aria-live="polite">${esc(announce)}</p>
      </section>`;
    ctx.app.querySelectorAll('.answer').forEach((b) => b.addEventListener('click', () => pick(b)));
    ctx.app.querySelector('.quit')?.addEventListener('click', quit);
    ctx.app.querySelector('img[data-fallback]')?.addEventListener('error', (e) => {
      e.target.outerHTML = e.target.dataset.fallback;
    });
    ctx.app.querySelector('.big').focus({ preventScroll: true });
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
      const reached = celebrate(before);
      const said = t().sr.right(state.run.score, total) + (reached ? ` ${t().sr.medal(reached.id)}` : '');
      setTimeout(() => onScreen() && (state.run.over ? finish() : show(said)), NEXT_DELAY);
      return;
    }
    button.classList.add('wrong');
    button.insertAdjacentHTML('beforeend', icon('x'));
    ctx.app.querySelector('[aria-live]').textContent = t().sr.wrong(q.answer.label);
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
    ctx.app.querySelector('.fill').style.transform = `scaleX(${score / total})`;
    const reached = marks.find((m) => m.id !== 'gold' && m.at === score);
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

  show();
}
