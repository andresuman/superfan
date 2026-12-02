import { newRun, current, answer } from '../engine/run.js';
import { fullName } from '../engine/teams.js';
import { newSeed } from '../engine/random.js';
import { formatTime } from '../engine/results.js';
import { t, divisionName } from '../i18n.js';
import { esc, announce, clearToast, setTitle, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { bestFor } from './records.js';
import { teamLogo, wireLogos, preloadLogo } from './logo.js';
import { renderEnd } from './end.js';
import { progressBar, growBar } from './bar.js';
import { startBoard } from './board.js';

const NEXT_DELAY = 400;
// The answers slide in for 200 ms (see .answers.enter): the clock starts when they are in place, so players with
// reduced motion (no slide) get no head start in a timed challenge.
const ENTER = 200;
const MISS_HOLD = 1200;

// challenge: { score, timeMs, seed } when the run answers a friend's link; a rematch passes the same one again.
export function startRun(ctx, game, challenge = null) {
  if (game.format === 'board') return startBoard(ctx, game, challenge);
  clearToast();
  const total = ctx.league.teams.length;
  const state = {
    run: newRun(game, ctx.league, challenge?.seed ?? newSeed()),
    shownAt: 0,
    locked: false,
    timer: 0,
  };

  const target = challenge ? challenge.score : bestFor(ctx.league.id, game.id, total)?.score;
  // Divisions answers are division names, shown in the player's language ("AFC Leste").
  const shown = (label) => (game.id === 'divisions' ? divisionName(label) : label);
  const logos = game.answers === 'logos';

  // False once the player has left the run (back button, wordmark), so late timers do nothing.
  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === state.run.seed;

  const bar = () => progressBar({ score: state.run.score, total, target, timeMs: state.run.timeMs });

  // The shell is rendered once per run: the bar, the question phrase and the answers frame stay
  // put for the whole run; only the subject and the answer buttons change per question.
  function renderShell() {
    setTitle(`${t().gameTitles[game.id]} · Superfan`);
    ctx.app.innerHTML = `
      <section class="screen play game-${game.id}" data-seed="${state.run.seed}">
        ${bar()}
        <div class="prompt">
          <p class="ask">${esc(t().ask[game.id])}</p>
          <div class="subject"></div>
        </div>
        <div class="answers ${logos ? 'logos' : ''}"></div>
      </section>`;
    ctx.app.querySelector('.quit')?.addEventListener('click', quit);
  }

  function subjectHtml(q) {
    const strip = q.prompt.colors
      ? `<div class="jersey" style="--p:${q.prompt.colors[0]};--s:${q.prompt.colors[1]}"></div>`
      : '';
    // A question about a team shows its logo above the name. The name stays the question; the logo is a cue.
    const logo = q.prompt.team ? teamLogo(ctx, q.prompt.team, 'prompt-logo') : '';
    // Draft: the player's pick under the name ("QB · 2000 · 199ª escolha").
    const pick = q.prompt.draft ? `<p class="pick">${esc(t().draftPick(q.prompt.draft))}</p>` : '';
    return `${logo}<h1 class="big" tabindex="-1">${esc(q.prompt.text)}</h1>${pick}${strip}`;
  }

  // Logo answers show only the logo; screen readers hear the team's full name.
  function answerHtml(o) {
    if (!logos) return `<button type="button" class="answer" data-key="${esc(o.key)}">${esc(shown(o.label))}</button>`;
    return `<button type="button" class="answer logo-answer" data-key="${esc(o.key)}" aria-label="${esc(fullName(o.team))}">${teamLogo(ctx, o.team)}</button>`;
  }

  function show(said = '') {
    const q = current(state.run);
    // Only the subject and the answers change; the phrase above them was rendered once.
    const subject = ctx.app.querySelector('.subject');
    subject.innerHTML = subjectHtml(q);
    const answers = ctx.app.querySelector('.answers');
    answers.innerHTML = q.options.map(answerHtml).join('');
    enter(subject);
    enter(answers);
    ctx.app.querySelectorAll('.answer').forEach((b) => b.addEventListener('click', () => pick(b)));
    wireLogos(ctx.app);
    // The next question's logos load now, so they show at once: with logo answers, the logos are the answers.
    const next = state.run.questions[state.run.index + 1];
    preloadLogo(ctx, next?.prompt.team);
    if (logos) next?.options.forEach((o) => preloadLogo(ctx, o.team));
    ctx.app.querySelector('.big').focus({ preventScroll: true });
    if (said) announce(said);
    state.shownAt = performance.now() + (reducedMotion() ? 0 : ENTER);
    state.locked = false;
    clearInterval(state.timer);
    const time = ctx.app.querySelector('.time');
    state.timer = setInterval(() => {
      if (!time.isConnected) return clearInterval(state.timer);
      time.textContent = formatTime(state.run.timeMs + Math.max(0, performance.now() - state.shownAt));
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
    state.run = answer(state.run, button.dataset.key, Math.max(0, performance.now() - state.shownAt));
    const right = ctx.app.querySelector(`.answer[data-key="${CSS.escape(q.answer.key)}"]`);
    right.classList.add('right');
    right.insertAdjacentHTML('beforeend', icon('check'));

    if (state.run.score > before) {
      const reached = celebrate(before);
      const said = t().sr.right(state.run.score, total) + (reached ? ` ${t().sr.medal(reached.id)}` : '');
      // The last right answer is announced too, so a screen reader never stops at "31 of 32".
      setTimeout(() => onScreen() && (state.run.over ? (announce(said), finish()) : show(said)), NEXT_DELAY);
      return;
    }
    button.classList.add('wrong');
    button.insertAdjacentHTML('beforeend', icon('x'));
    announce(t().sr.wrong(shown(q.answer.label)));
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

  function celebrate(before) {
    return growBar(ctx.app, { before, score: state.run.score, total, friend: challenge?.score });
  }

  function finish() {
    clearInterval(state.timer);
    renderEnd(ctx, game, state.run, challenge);
  }

  // Quitting abandons the run: nothing is saved (records are only written on the end screen)
  // and the player goes back home.
  function quit() {
    clearInterval(state.timer);
    ctx.navigate(ctx.urlFor(ctx.league.id), { replace: true });
  }

  renderShell();
  show();
}
