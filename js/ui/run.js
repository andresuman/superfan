import { formatTime } from '../engine/results.js';
import { divisionName } from '../i18n.js';
import { renderEnd } from './end.js';

// What both game formats (question games in play.js, the Conferences board in board.js) share while a run is on
// screen: the clock, the hold after a miss, finishing and quitting.

const MISS_HOLD = 1200;

// getRun: the run as it is now (each screen keeps its own state). The section on screen carries the run's seed, so
// a timer that fires after the player has left (back button, wordmark) does nothing.
export function runControls(ctx, game, challenge, getRun) {
  let timer = 0;
  let shownAt = 0;

  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === getRun().seed;

  // The clock counts from `from` (a performance.now() time, possibly a little ahead while answers slide in).
  function startClock(from = performance.now()) {
    shownAt = from;
    clearInterval(timer);
    const time = ctx.app.querySelector('.time');
    timer = setInterval(() => {
      if (!time.isConnected) return clearInterval(timer);
      time.textContent = formatTime(getRun().timeMs + Math.max(0, performance.now() - shownAt));
    }, 250);
  }

  // Time since the clock last started (or was marked), never negative.
  const elapsed = (now = performance.now()) => Math.max(0, now - shownAt);

  // The board keeps its clock running across taps: each tap's time is counted, then the count restarts from it.
  const mark = (now) => {
    shownAt = now;
  };

  const stopClock = () => clearInterval(timer);

  function finish() {
    stopClock();
    renderEnd(ctx, game, getRun(), challenge);
  }

  // Quitting abandons the run: nothing is saved (records are only written on the end screen).
  function quit() {
    stopClock();
    ctx.navigate(ctx.urlFor(ctx.league.id), { replace: true });
  }

  // After a miss the right answer stays on screen for a moment; a tap skips it. Listening for the click (not the
  // touch start) keeps that same tap from also pressing a button on the end screen that appears under the finger.
  // A tap on quit only quits: showing the end screen first would flash it before the home.
  function holdThenFinish() {
    stopClock();
    const skip = (event) => {
      clearTimeout(hold);
      document.removeEventListener('click', skip, true);
      if (onScreen() && !event?.target.closest?.('.quit')) finish();
    };
    const hold = setTimeout(skip, MISS_HOLD);
    setTimeout(() => document.addEventListener('click', skip, true), 150);
  }

  return { onScreen, startClock, elapsed, mark, stopClock, finish, quit, holdThenFinish };
}

// An answer label as shown: Divisions answers are division names, shown in the player's language ("AFC Leste").
export function shownLabel(game, label) {
  return game.labels === 'division' ? divisionName(label) : label;
}

// Restart an animation (the entrance by default) on an element that stays in the page.
export function enter(el, name = 'enter') {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
