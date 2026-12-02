// Writes the static entry pages: one per league and one per game, each with its own link preview.
// They all boot the same app. Run after changing anything here: node tools/pages.js
// tests/pages.test.js fails when the committed pages are out of date.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { games } from '../js/engine/games.js';

export const SITE = 'https://andresuman.github.io/superfan/';
const sitePath = new URL(SITE).pathname; // '/superfan/' — the absolute prefix for the 404 page.
const DEFAULT_LEAGUE = 'nfl';
// If any part of the app fails to download (a dropped connection), the module never runs; the script
// tag's error handler then shows the retry message, in both languages since i18n never loaded.
const LOAD_FAILED = "document.getElementById('app').innerHTML='<section class=&quot;screen load-error&quot;><p>Couldn’t load the game. Check your connection. · Não foi possível carregar o jogo. Confira sua conexão.</p><button type=&quot;button&quot; class=&quot;btn primary&quot; onclick=&quot;location.reload()&quot;>Try again · Tentar de novo</button></section>'";
const ANALYTICS_TOKEN = '1c06d0ff92384caaaf9b6f12019e3e96';
const root = new URL('../', import.meta.url);

const copy = {
  home: {
    title: 'Superfan · Football quiz · Quiz de futebol americano',
    description: (n) =>
      `A football quiz: teams, cities, stadiums, conferences, divisions and the draft. Get all ${n} right. · Quiz de futebol americano: times, cidades, estádios, conferências, divisões e draft. Acerte os ${n}.`,
  },
  teams: {
    title: 'Teams Challenge · Desafio dos Times',
    description: (n) => `Football quiz: name all ${n} teams from their city and colors. · Quiz de futebol americano: acerte o time pela cidade e pelas cores.`,
  },
  cities: {
    title: 'Cities Challenge · Desafio das Cidades',
    description: (n) => `Football quiz: name where each of the ${n} teams is from. · Quiz de futebol americano: acerte de onde é cada time.`,
  },
  stadiums: {
    title: 'Stadiums Challenge · Desafio dos Estádios',
    description: () => 'Football quiz: name the team that plays in each stadium. · Quiz de futebol americano: acerte quem joga em cada estádio.',
  },
  divisions: {
    title: 'Divisions Challenge · Desafio das Divisões',
    description: (n) => `Football quiz: name the division of each of the ${n} teams. · Quiz de futebol americano: acerte a divisão de cada time.`,
  },
  draft: {
    title: 'Draft Challenge · Desafio do Draft',
    description: (n) => `Football quiz: name the team that drafted each of ${n} famous players. · Quiz de futebol americano: acerte quem draftou cada craque.`,
  },
  conferences: {
    title: 'Conferences Challenge · Desafio das Conferências',
    description: () => 'Football quiz: sort the teams into their divisions. · Quiz de futebol americano: monte as divisões com os times.',
  },
};

function page({ depth, league, previewId, path, teamCount, absolute = false }) {
  // Entry pages use relative asset paths from their own folder. The 404 page is different: GitHub Pages
  // serves it under whatever bad URL was asked for, so relative paths would resolve under that URL and
  // break. It uses absolute paths from the site root instead.
  const rel = absolute ? sitePath : '../'.repeat(depth);
  const { title, description } = copy[previewId];
  const fullTitle = previewId === 'home' ? title : `${title} · Superfan`;
  return `<!doctype html>
<html lang="en" data-league="${league}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#f7f5f0">
<title>${fullTitle}</title>
<meta name="description" content="${description(teamCount)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Superfan">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description(teamCount)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}assets/og/${previewId}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${rel}assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="${rel}assets/icon-512.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="${rel}assets/apple-touch-icon.png">
<link rel="preload" href="${rel}fonts/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}css/style.css">
<script type="module" src="${rel}js/main.js" onerror="${LOAD_FAILED}"></script>
</head>
<body>
<main id="app"><p class="loading">Loading… · Carregando…</p></main>
<p id="live" class="sr-only" aria-live="polite"></p>
<noscript>Superfan needs JavaScript. · O Superfan precisa de JavaScript.</noscript>
<!-- Cloudflare Web Analytics: counts visits anonymously. If it fails or is blocked, the game is unaffected. -->
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${ANALYTICS_TOKEN}"}'></script>
</body>
</html>
`;
}

// Returns { 'path/index.html': html } for every entry page, plus 404.html.
export function pages() {
  const out = {};
  const leagues = readdirSync(new URL('leagues/', root), { withFileTypes: true }).filter((d) => d.isDirectory());
  let defaultTeamCount;
  for (const { name: league } of leagues) {
    const teamCount = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8')).length;
    out[`${league}/index.html`] = page({ depth: 1, league, previewId: 'home', path: `${league}/`, teamCount });
    for (const game of games) {
      out[`${league}/${game.id}/index.html`] = page({ depth: 2, league, previewId: game.id, path: `${league}/${game.id}/`, teamCount });
    }
    if (league === DEFAULT_LEAGUE) {
      out['index.html'] = page({ depth: 0, league, previewId: 'home', path: '', teamCount });
      defaultTeamCount = teamCount;
    }
  }
  // The 404 page is the home page with absolute asset paths, so the app boots under any bad URL and the
  // router sends the player home. It is generated once, outside the per-league loop. GitHub Pages still
  // answers 404 for the URL itself, which is the correct status.
  out['404.html'] = page({ depth: 0, league: DEFAULT_LEAGUE, previewId: 'home', path: '', teamCount: defaultTeamCount, absolute: true });
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, html] of Object.entries(pages())) {
    const file = new URL(path, root);
    mkdirSync(new URL('./', file), { recursive: true });
    writeFileSync(file, html);
    console.log('wrote', path);
  }
}
