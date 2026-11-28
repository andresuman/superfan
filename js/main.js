import { findGame } from './engine/games.js';
import { parseChallenge } from './engine/challenge.js';
import { renderHome } from './ui/home.js';
import { startRun } from './ui/play.js';
import { renderChallenge } from './ui/challenge.js';

// The site root is one folder above this file, so the app works at / locally and at /superfan/ on GitHub Pages.
const root = new URL('../', import.meta.url);
const app = document.querySelector('#app');
const leagues = new Map();
const defaultLeague = document.documentElement.dataset.league;

async function loadLeague(id) {
  if (!leagues.has(id)) {
    const get = (file) =>
      fetch(new URL(`leagues/${id}/${file}`, root)).then((r) => {
        if (!r.ok) throw new Error(`No league ${id}`);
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

export function navigate(href) {
  history.pushState(null, '', href);
  render();
}

export async function render() {
  const { leagueId, gameId } = route();
  let league;
  try {
    league = await loadLeague(leagueId);
  } catch (error) {
    if (leagueId === defaultLeague) throw error;
    // An unknown address goes to the default league's home.
    history.replaceState(null, '', urlFor(defaultLeague));
    return render();
  }
  const game = gameId && findGame(gameId);
  const ctx = { app, root, league, navigate, urlFor, render };
  window.scrollTo(0, 0);
  if (!game) return renderHome(ctx);
  const challenge = parseChallenge(location.hash, league.teams.length);
  if (challenge) return renderChallenge(ctx, game, challenge);
  return startRun(ctx, game);
}

addEventListener('popstate', render);
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-nav]');
  if (!link || event.metaKey || event.ctrlKey) return;
  event.preventDefault();
  navigate(link.href);
});

render();
