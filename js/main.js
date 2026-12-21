import { findGame } from './engine/games.js';
import { parseChallenge } from './engine/challenge.js';
import { renderHome } from './ui/home.js';
import { startRun } from './ui/play.js';
import { renderChallenge } from './ui/challenge.js';
import { renderLoadError } from './ui/error.js';
import { renderPicker } from './ui/picker.js';
import { startFinder } from './ui/finder.js';
import { clearToast } from './ui/dom.js';

// The site root is one folder above this file, so the app works at / locally and at /superfan/ on GitHub Pages.
const root = new URL('../', import.meta.url);
const app = document.querySelector('#app');
const leagues = new Map();
let leagueList = null;

// Until the first screen is drawn, a failure shows the load-error screen instead of leaving "Loading…".
// render() catches its own failures; this catches the rest. Errors from other origins (the analytics
// beacon) and anything after the first screen are not the app failing to start, so they are ignored.
let rendered = false;
addEventListener('error', (event) => {
  if (rendered || !(event instanceof ErrorEvent) || !event.filename) return;
  renderLoadError(app, render);
});

async function loadLeague(id) {
  if (!leagues.has(id)) {
    const get = (file) =>
      fetch(new URL(`leagues/${id}/${file}`, root)).then((r) => {
        if (!r.ok) throw Object.assign(new Error(`No league ${id}`), { missing: r.status === 404 });
        return r.json();
      });
    const [info, teams] = await Promise.all([get('league.json'), get('teams.json')]);
    leagues.set(id, { ...info, teams });
  }
  return leagues.get(id);
}

// The leagues on the start page, in order (leagues/index.json).
async function loadLeagueList() {
  if (!leagueList) {
    const r = await fetch(new URL('leagues/index.json', root));
    if (!r.ok) throw new Error('No league list');
    leagueList = await r.json();
  }
  return leagueList;
}

// Paths: '' (the start page: pick a sport), '<league>/' (home), '<league>/<game>/' (a run) and
// '<league>/find-your-team/<team>/' (a shared finder result naming the sender's team).
function route() {
  const parts = location.pathname
    .slice(new URL(root).pathname.length)
    .split('/')
    .filter((part) => part && part !== 'index.html');
  return { leagueId: parts[0] ?? null, gameId: parts[1] ?? null, slug: parts[2] ?? null };
}

// No league: the start page.
export function urlFor(leagueId, gameId) {
  if (!leagueId) return root.href;
  return new URL(gameId ? `${leagueId}/${gameId}/` : `${leagueId}/`, root).href;
}

// replace: leaving a run (quit, or Home on the end screen) replaces its entry in the history, so the back gesture
// never lands in a run and silently starts a new one.
export function navigate(href, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', href);
  render();
}

let renderedHref = '';
let renders = 0;

export async function render() {
  // On a slow connection the player can leave before the data arrives. Only the latest render may draw: an older one
  // stops here, and a screen with timers of its own asks ctx.live() before each one draws.
  const id = ++renders;
  const live = () => id === renders;
  renderedHref = location.href;
  const { leagueId, gameId, slug } = route();
  let league = null;
  let list = null;
  try {
    if (leagueId) league = await loadLeague(leagueId);
    else list = await loadLeagueList();
  } catch (error) {
    if (!live()) return;
    // An unknown league goes to the start page; anything else (a dropped connection) gets a retry, keeping the
    // address and any challenge in it.
    if (error.missing) {
      history.replaceState(null, '', urlFor(null));
      return render();
    }
    return renderLoadError(app, render);
  }
  if (!live()) return;
  const found = league && gameId && findGame(gameId);
  // A game this league does not have (the finder, outside its leagues) is an unknown game here.
  const game = found && (!found.leagues || found.leagues.includes(league.id)) ? found : null;
  // An unknown game shows the league home, with the home's address.
  if (league && gameId && !game) history.replaceState(null, '', urlFor(league.id));
  const ctx = { app, root, league, navigate, urlFor, render, live };
  window.scrollTo(0, 0);
  clearToast();
  document.querySelector('.about')?.remove();
  try {
    if (!league) renderPicker({ ...ctx, leagues: list });
    else if (!game) renderHome(ctx);
    else if (game.format === 'finder') startFinder(ctx, game, slug);
    else {
      const challenge = parseChallenge(location.hash, league.teams.length);
      if (challenge) renderChallenge(ctx, game, challenge);
      else startRun(ctx, game);
    }
    rendered = true;
  } catch (error) {
    if (rendered) throw error;
    renderLoadError(app, render);
  }
}

addEventListener('popstate', render);
// A challenge link opened on the page it points to changes only the hash, which loads nothing: render it. Browsers
// that also fire popstate for it have rendered already (same address), so it is not rendered twice.
addEventListener('hashchange', () => location.href !== renderedHref && render());
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-nav]');
  if (!link || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  // A link to the page already open adds no history entry, as in any browser.
  navigate(link.href, { replace: link.dataset.nav === 'replace' || link.href === location.href });
});

render();
