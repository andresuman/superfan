// Writes the static entry pages: one per league and one per game, each with its own link preview.
// They all boot the same app. Run after changing anything here: node tools/pages.js
// tests/pages.test.js fails when the committed pages are out of date.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { games } from '../js/engine/games.js';

export const SITE = 'https://andresuman.github.io/superfan/';
const DEFAULT_LEAGUE = 'nfl';
const ANALYTICS_TOKEN = '1c06d0ff92384caaaf9b6f12019e3e96';
const root = new URL('../', import.meta.url);

const copy = {
  home: {
    title: 'Superfan',
    description: (n) =>
      `How well do you know your football? Teams, cities, stadiums and divisions: get all ${n} right. · Quanto você sabe de futebol americano?`,
  },
  teams: { title: 'Teams · Times', description: (n) => `Name all ${n} teams from their colors. One miss and it's over. · Acerte os ${n} times pelas cores.` },
  cities: { title: 'Cities · Cidades', description: (n) => `Where does each of the ${n} teams come from? One miss and it's over. · De onde é cada time?` },
  stadiums: { title: 'Stadiums · Estádios', description: (n) => `Whose stadium is it? All ${n} teams. One miss and it's over. · De quem é o estádio?` },
  divisions: { title: 'Divisions · Divisões', description: (n) => `Put all ${n} teams in their divisions. One miss and it's over. · Qual é a divisão de cada time?` },
};

function page({ depth, league, previewId, path, teamCount }) {
  const rel = '../'.repeat(depth);
  const { title, description } = copy[previewId];
  const fullTitle = previewId === 'home' ? title : `Superfan · ${title}`;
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
<link rel="preload" href="${rel}fonts/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}css/style.css">
<script type="module" src="${rel}js/main.js"></script>
</head>
<body>
<main id="app"></main>
<noscript>Superfan needs JavaScript. · O Superfan precisa de JavaScript.</noscript>
<!-- Cloudflare Web Analytics: counts visits anonymously. If it fails or is blocked, the game is unaffected. -->
<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${ANALYTICS_TOKEN}"}'></script>
</body>
</html>
`;
}

// Returns { 'path/index.html': html } for every entry page.
export function pages() {
  const out = {};
  const leagues = readdirSync(new URL('leagues/', root), { withFileTypes: true }).filter((d) => d.isDirectory());
  for (const { name: league } of leagues) {
    const teamCount = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8')).length;
    out[`${league}/index.html`] = page({ depth: 1, league, previewId: 'home', path: `${league}/`, teamCount });
    for (const game of games) {
      out[`${league}/${game.id}/index.html`] = page({ depth: 2, league, previewId: game.id, path: `${league}/${game.id}/`, teamCount });
    }
    if (league === DEFAULT_LEAGUE) out['index.html'] = page({ depth: 0, league, previewId: 'home', path: '', teamCount });
  }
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
