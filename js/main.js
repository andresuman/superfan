import { findGame } from './engine/games.js';
import { parseChallenge } from './engine/challenge.js';
import { renderHome } from './ui/home.js';
import { startRun } from './ui/play.js';
import { renderChallenge } from './ui/challenge.js';
import { renderLoadError } from './ui/error.js';
import { clearToast } from './ui/dom.js';

// The site root is one folder above this file, so the app works at / locally and at /superfan/ on GitHub Pages.
const root = new URL('../', import.meta.url);
const app = document.querySelector('#app');
const leagues = new Map();
const defaultLeague = document.documentElement.dataset.league;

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

// Paths: '' (default league home), '<league>/' (home) and '<league>/<game>/' (a run).
function route() {
  const parts = location.pathname
    .slice(new URL(root).pathname.length)
    .split('/')
    .filter((part) => part && part !== 'index.html');
  return { leagueId: parts[0] ?? defaultLeague, gameId: parts[1] ?? null };
}

export function urlFor(leagueId, gameId) {
  return new URL(gameId ? `${leagueId}/${gameId}/` : `${leagueId}/`, root).href;
}

// replace: leaving a run (quit, home, next game) replaces its entry in the history, so the back gesture
// never lands in a run and silently starts a new one.
export function navigate(href, { replace = false } = {}) {
  history[replace ? 'replaceState' : 'pushState'](null, '', href);
  render();
}

let renderedHref = '';

export async function render() {
  renderedHref = location.href;
  const { leagueId, gameId } = route();
  let league;
  try {
    league = await loadLeague(leagueId);
  } catch (error) {
    // An unknown league goes to the default league's home; anything else (a dropped connection) gets a retry,
    // keeping the address and any challenge in it.
    if (error.missing && leagueId !== defaultLeague) {
      history.replaceState(null, '', urlFor(defaultLeague));
      return render();
    }
    return renderLoadError(app, render);
  }
  const game = gameId && findGame(gameId);
  // An unknown game shows the league home, with the home's address.
  if (gameId && !game) history.replaceState(null, '', urlFor(league.id));
  const ctx = { app, root, league, navigate, urlFor, render };
  window.scrollTo(0, 0);
  clearToast();
  document.querySelector('.about')?.remove();
  try {
    if (!game) renderHome(ctx);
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
  navigate(link.href, { replace: link.dataset.nav === 'replace' });
});

render();
