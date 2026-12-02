import { newBoardRun, currentBoard, placedIds, place, nextBoard, boardDone } from '../engine/board.js';
import { newSeed } from '../engine/random.js';
import { formatTime } from '../engine/results.js';
import { fullName } from '../engine/teams.js';
import { t, divisionName } from '../i18n.js';
import { esc, announce, clearToast, setTitle, reducedMotion } from './dom.js';
import { icon } from './icons.js';
import { bestFor } from './records.js';
import { teamLogo, wireLogos, preloadLogo } from './logo.js';
import { renderEnd } from './end.js';
import { progressBar, growBar } from './bar.js';

const MISS_HOLD = 1200;
const FLY = 250;
// A finished board goes straight to the next one, with no text: its four bands stay a moment (a short reward,
// the clock paused), then the next grid rises in and the board label changes with a pulse. The new grid ignores
// taps briefly, so a finger still tapping fast cannot hit it by accident (a wrong tap ends the run).
const BOARD_HOLD = 1050;
const LAST_HOLD = 500;
const GRID_GUARD = 300;

// The board format (Conferences): the conference's logos in a 4-column grid, the divisions built above it.
// Logos never move in the grid: a placed logo leaves an empty cell, so the next tap always lands where the
// player aimed (a wrong tap ends the run).
export function startBoard(ctx, game, challenge = null) {
  clearToast();
  const total = ctx.league.teams.length;
  const state = {
    run: newBoardRun(game, ctx.league, challenge?.seed ?? newSeed()),
    shownAt: 0,
    // Taps wait for the first grid to be in place (resume() unlocks it).
    locked: true,
    timer: 0,
  };
  const target = challenge ? challenge.score : bestFor(ctx.league.id, game.id, total)?.score;
  const onScreen = () => ctx.app.querySelector('.play')?.dataset.seed === state.run.seed;
  const $ = (sel) => ctx.app.querySelector(sel);

  function renderShell() {
    setTitle(`${t().gameTitles[game.id]} · Superfan`);
    ctx.app.innerHTML = `
      <section class="screen play board-play game-${game.id}" data-seed="${state.run.seed}">
        ${progressBar({ score: state.run.score, total, target, timeMs: state.run.timeMs })}
        <p class="board-label"></p>
        <h1 class="ask" tabindex="-1"></h1>
        <div class="rows"></div>
        <div class="cells"></div>
      </section>`;
    $('.quit').addEventListener('click', quit);
    $('.cells').addEventListener('click', (event) => {
      const cell = event.target.closest('.cell');
      if (cell && !cell.classList.contains('gone')) tap(cell);
    });
  }

  // The board: its label, the prompt, no rows yet and every logo in the grid. next: a board after the first.
  function showBoard(next = false) {
    const { run } = state;
    const board = currentBoard(run);
    const label = $('.board-label');
    label.textContent = t().board.label(board.conference, run.board + 1, run.boards.length);
    if (next) {
      enter(label, 'pulse');
      announce(label.textContent);
    }
    $('.rows').innerHTML = '';
    const cells = $('.cells');
    cells.classList.remove('cleared');
    cells.innerHTML = board.teams
      .map((team) => `<button type="button" class="cell" data-id="${esc(team.id)}" aria-label="${esc(fullName(team))}">${teamLogo(ctx, team)}</button>`)
      .join('');
    wireLogos(cells);
    // The next board's logos load while this one is played.
    run.boards[run.board + 1]?.teams.forEach((team) => preloadLogo(ctx, team));
    enter(cells);
    prompt();
    $('.ask').focus({ preventScroll: true });
    // The clock starts when the grid has risen in and takes taps (on the next board, after the tap guard too).
    const wait = next ? GRID_GUARD : reducedMotion() ? 0 : GRID_GUARD;
    if (wait) setTimeout(() => onScreen() && resume(), wait);
    else resume();
  }

  function prompt() {
    const { run } = state;
    $('.ask').textContent = run.open
      ? t().board.who(divisionName(run.open))
      : run.rows.length
        ? t().board.next
        : t().board.first;
  }

  function rowHtml(row) {
    const size = currentBoard(state.run).teams.filter((tm) => tm.division === row.division).length;
    const full = row.teams.length === size;
    const slots = Array.from({ length: size }, (_, i) => {
      const team = row.teams[i];
      return team ? `<span class="slot" data-id="${esc(team.id)}">${teamLogo(ctx, team)}</span>` : '<span class="slot empty"></span>';
    }).join('');
    return `<div class="row ${full ? 'done' : 'open'}" data-division="${esc(row.division)}"><span class="row-name">${esc(divisionName(row.division))}</span><span class="slots">${slots}</span></div>`;
  }

  function renderRows(fresh = null) {
    $('.rows').innerHTML = state.run.rows.map(rowHtml).join('');
    wireLogos($('.rows'));
    if (fresh) $(`.row[data-division="${CSS.escape(fresh)}"]`)?.classList.add('auto');
  }

  // The clock runs only while the board is waiting for a tap.
  function resume() {
    state.shownAt = performance.now();
    state.locked = false;
    clearInterval(state.timer);
    const time = $('.time');
    state.timer = setInterval(() => {
      if (!time.isConnected) return clearInterval(state.timer);
      time.textContent = formatTime(state.run.timeMs + performance.now() - state.shownAt);
    }, 250);
  }

  function pause() {
    state.locked = true;
    clearInterval(state.timer);
  }

  function tap(cell) {
    if (state.locked) return;
    const before = state.run;
    const now = performance.now();
    const from = new Map();
    const remember = (id) => {
      const el = $(`.cell[data-id="${CSS.escape(id)}"]`);
      const logo = el?.firstElementChild;
      if (logo) from.set(id, { logo, rect: logo.getBoundingClientRect() });
      el?.classList.add('gone');
      // A placed logo's empty cell is out of the game: hidden from screen readers and out of the tab order.
      el?.setAttribute('aria-hidden', 'true');
      if (el) el.disabled = true;
      el?.replaceChildren();
    };
    state.run = place(before, cell.dataset.id, now - state.shownAt);
    const { run } = state;
    if (run === before) return;

    if (run.missed) return miss(cell);

    const placed = placedIds(run);
    const had = placedIds(before);
    for (const id of placed) if (!had.has(id)) remember(id);
    renderRows(run.auto);
    for (const [id, { logo, rect }] of from) fly(logo, rect, $(`.slot[data-id="${CSS.escape(id)}"]`));
    const reached = growBar(ctx.app, { before: before.score, score: run.score, total, friend: challenge?.score });
    prompt();
    announce(t().sr.right(run.score, total) + (reached ? ` ${t().sr.medal(reached.id)}` : ''));

    state.shownAt = now;
    if (!boardDone(run)) return;
    pause();
    // The finished board shows only its divisions. The empty grid keeps its place (so the bands do not jump and the
    // last logos land where they fly), but is invisible; the prompt would be wrong now.
    $('.cells').classList.add('cleared');
    $('.ask').textContent = '';
    setTimeout(() => onScreen() && enter($('.rows'), 'pulse'), FLY);
    setTimeout(() => {
      if (!onScreen()) return;
      if (run.over) return finish();
      state.run = nextBoard(state.run);
      showBoard(true);
    }, run.over ? LAST_HOLD : BOARD_HOLD);
  }

  // A wrong tap: the tapped logo turns red with ✕, the teams that were still missing get ✓. A tap skips the hold.
  function miss(cell) {
    pause();
    const { missed } = state.run;
    cell.classList.add('wrong');
    cell.insertAdjacentHTML('beforeend', `<span class="badge">${icon('x')}</span>`);
    for (const team of missed.missing) {
      const right = $(`.cell[data-id="${CSS.escape(team.id)}"]`);
      right?.classList.add('hint');
      right?.insertAdjacentHTML('beforeend', `<span class="badge">${icon('check')}</span>`);
    }
    announce(t().sr.wrong(`${divisionName(missed.division)}: ${missed.missing.map((tm) => tm.name).join(', ')}`));
    const skip = () => {
      clearTimeout(hold);
      document.removeEventListener('click', skip, true);
      if (onScreen()) finish();
    };
    const hold = setTimeout(skip, MISS_HOLD);
    setTimeout(() => document.addEventListener('click', skip, true), 150);
  }

  function finish() {
    clearInterval(state.timer);
    renderEnd(ctx, game, state.run, challenge);
  }

  function quit() {
    clearInterval(state.timer);
    ctx.navigate(ctx.urlFor(ctx.league.id), { replace: true });
  }

  renderShell();
  showBoard();
}

// A placed logo flies from its cell to its slot in the division row.
function fly(logo, from, slot) {
  const to = slot?.firstElementChild;
  if (!to || reducedMotion()) return;
  const end = to.getBoundingClientRect();
  logo.classList.add('ghost');
  Object.assign(logo.style, {
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
  });
  // The rectangles are already scaled (logoScale), so the flying copy must not scale again.
  logo.style.scale = 'none';
  document.body.append(logo);
  to.style.visibility = 'hidden';
  // Start the transition from the cell's place: the reflow commits the start position first.
  void logo.offsetWidth;
  logo.style.transform = `translate(${end.left - from.left}px, ${end.top - from.top}px) scale(${end.width / from.width})`;
  setTimeout(() => {
    logo.remove();
    to.style.visibility = '';
  }, FLY);
}

// Restart an animation (the entrance by default) on an element that stays in the page.
function enter(el, name = 'enter') {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
