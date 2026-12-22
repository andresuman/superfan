// Writes the static entry pages: one per league and one per game, each with its own link preview.
// They all boot the same app. Run after changing anything here: node tools/pages.js
// tests/pages.test.js fails when the committed pages are out of date.

import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gamesOf } from '../js/engine/games.js';
import { fullName } from '../js/engine/teams.js';
import enStrings from '../i18n/en.js';
import ptStrings from '../i18n/pt.js';

export const SITE = 'https://andresuman.github.io/superfan/';
const sitePath = new URL(SITE).pathname; // '/superfan/' — the absolute prefix for the 404 page.
// If any part of the app fails to download (a dropped connection), the module never runs; the script
// tag's error handler then shows the retry message, in both languages since i18n never loaded.
const LOAD_FAILED = "document.getElementById('app').innerHTML='<section class=&quot;screen load-error&quot;><p>Couldn’t load the game. Check your connection. · Não foi possível carregar o jogo. Confira sua conexão.</p><button type=&quot;button&quot; class=&quot;btn primary&quot; onclick=&quot;location.reload()&quot;>Try again · Tentar de novo</button></section>'";
const ANALYTICS_TOKEN = '1c06d0ff92384caaaf9b6f12019e3e96';
const root = new URL('../', import.meta.url);

// Preview text is bilingual with English leading (a preview cannot follow the receiver's language). Game names and
// challenge titles come from i18n, with a league's own names (MLB "Leagues"); the sport sets the quiz's name.
const SPORTS = {
  football: { word: { en: 'football', pt: 'futebol americano' }, en: 'Football quiz', enA: 'A football quiz', pt: 'Quiz de futebol americano' },
  // "baseball" once in the Portuguese description too: Brazilians type both words when they search.
  baseball: { word: { en: 'baseball', pt: 'beisebol' }, en: 'Baseball quiz', enA: 'A baseball quiz', pt: 'Quiz de beisebol', ptLong: 'Quiz de beisebol (baseball)' },
  basketball: { word: { en: 'basketball', pt: 'basquete' }, en: 'Basketball quiz', enA: 'A basketball quiz', pt: 'Quiz de basquete' },
};

// The start page (pick a sport): it names the sports (leagues/index.json), never a league or a game, so it stays
// right when a game or a sport is added.
const sportsOnStartPage = () =>
  JSON.parse(readFileSync(new URL('leagues/index.json', root), 'utf8')).map((l) => SPORTS[l.sport].word);
function pickerCopy() {
  const words = sportsOnStartPage();
  return {
    title: 'Superfan · Pick your sport · Escolha seu esporte',
    description: `Free quiz games for ${list(words.map((w) => w.en), 'and')} fans. Pick your sport and test what you know. · Quiz grátis para fãs de ${list(words.map((w) => w.pt), 'e')}. Escolha seu esporte e teste o que você sabe.`,
  };
}

// What each game asks, after "<Sport> quiz:". n: the league's team count.
const ASKS = {
  teams: { en: (n) => `name all ${n} teams from their city and colors`, pt: (n) => `acerte os ${n} times pela cidade e pelas cores` },
  cities: { en: (n) => `name where each of the ${n} teams is from`, pt: () => 'acerte de onde é cada time' },
  stadiums: { en: () => 'name the team that plays in each stadium', pt: () => 'acerte quem joga em cada estádio' },
  conferences: { en: () => 'sort the teams into their divisions', pt: () => 'monte as divisões com os times' },
  divisions: { en: (n) => `name the division of each of the ${n} teams`, pt: () => 'acerte a divisão de cada time' },
  draft: { en: (n) => `name the team that drafted each of ${n} famous players`, pt: () => 'acerte quem draftou cada craque' },
};

// A league's own wording for what a game asks (baseball says "ballpark", basketball "arena").
const LEAGUE_ASKS = {
  mlb: { stadiums: { en: () => 'name the team that plays in each ballpark' } },
  nba: { stadiums: { en: () => 'name the team that plays in each arena', pt: () => 'acerte quem joga em cada ginásio' } },
};

const named = (strings, league, key, id) => strings.leagues?.[league]?.[key]?.[id] ?? strings[key][id];
const list = (items, and) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`);

function copyFor(league, info, previewId, n) {
  if (previewId === 'picker') return pickerCopy();
  const words = SPORTS[info.sport];
  if (previewId === 'home') {
    // The finder is not a knowledge game, so the home preview does not list it among the challenges.
    const challenges = gamesOf(info).filter((g) => g.format !== 'finder');
    if (!challenges.length) return { title: `Superfan · ${words.en} · ${words.pt}`, description: `${enStrings.finder.title} ${finderLine(enStrings)} · ${ptStrings.finder.title} ${finderLine(ptStrings)}` };
    const en = challenges.map((g) => (g.id === 'draft' ? 'the draft' : named(enStrings, league, 'games', g.id).toLowerCase()));
    const pt = challenges.map((g) => named(ptStrings, league, 'games', g.id).toLowerCase());
    return {
      title: `Superfan · ${words.en} · ${words.pt}`,
      description: `${words.enA}: ${list(en, 'and')}. Get all ${n} right. · ${words.ptLong ?? words.pt}: ${list(pt, 'e')}. Acerte os ${n}.`,
    };
  }
  // The finder preview carries its subtitle, since it travels alone.
  const description = previewId === 'find-your-team'
    ? `${finderLine(enStrings)} · ${finderLine(ptStrings)}`
    : `${words.en}: ${(LEAGUE_ASKS[league]?.[previewId] ?? ASKS[previewId]).en(n)}. · ${words.ptLong ?? words.pt}: ${ASKS[previewId].pt(n)}.`;
  return {
    title: `${named(enStrings, league, 'gameTitles', previewId)} · ${named(ptStrings, league, 'gameTitles', previewId)}`,
    description,
  };
}

// The finder's one-line rule, as on its landing screen.
const finderLine = (strings) => strings.gameDescriptions['find-your-team'];

// A finder result page per team: the share link's preview names the sender's team. The words
// come from i18n, like every other preview. A messenger shows about two lines of description,
// so it opens with the match itself, short, in both languages; the image is the mode's own.
// Neither title nor description names the league, as on every other preview.
function finderCopy(team) {
  const name = fullName(team);
  return {
    title: `${name} · ${enStrings.finder.title} · ${ptStrings.finder.title}`,
    description: `Whoever sent this matched with the ${name}. ${enStrings.finder.yours} · O match de quem te mandou foi o ${name}. ${ptStrings.finder.yours}`,
  };
}

// Every module of the app and the data of the page's league, announced up front: without this the browser finds each
// file only after the one that imports it arrives, a chain of round trips that is slow on a mobile connection.
const modules = ['js/', 'js/engine/', 'js/ui/', 'i18n/'].flatMap((dir) =>
  readdirSync(new URL(dir, root)).filter((file) => file.endsWith('.js')).sort().map((file) => dir + file),
);
function preloads(rel, league) {
  const data = league
    ? ['league', 'teams', 'finder'].map((name) => `leagues/${league}/${name}.json`).filter((file) => existsSync(new URL(file, root)))
    : ['leagues/index.json'];
  return [
    ...modules.map((file) => `<link rel="modulepreload" href="${rel}${file}">`),
    ...data.map((file) => `<link rel="preload" href="${rel}${file}" as="fetch" crossorigin>`),
  ].join('\n');
}

function page({ depth, league, info, previewId, path, teamCount, absolute = false, copy = null }) {
  // Entry pages use relative asset paths from their own folder. The 404 page is different: GitHub Pages
  // serves it under whatever bad URL was asked for, so relative paths would resolve under that URL and
  // break. It uses absolute paths from the site root instead.
  const rel = absolute ? sitePath : '../'.repeat(depth);
  const { title, description } = copy ?? copyFor(league, info, previewId, teamCount);
  const fullTitle = previewId === 'home' || previewId === 'picker' ? title : `${title} · Superfan`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#f7f5f0">
<title>${fullTitle}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Superfan">
<meta property="og:title" content="${fullTitle}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}assets/og/${league ? `${league}/${previewId}` : 'home'}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${rel}assets/icon.svg" type="image/svg+xml">
<link rel="icon" href="${rel}assets/icon-512.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="${rel}assets/apple-touch-icon.png">
<link rel="preload" href="${rel}fonts/barlow-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}css/style.css">
${preloads(rel, league)}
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
  for (const { name: league } of leagues) {
    const teamCount = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8')).length;
    const info = JSON.parse(readFileSync(new URL(`leagues/${league}/league.json`, root), 'utf8'));
    out[`${league}/index.html`] = page({ depth: 1, league, info, previewId: 'home', path: `${league}/`, teamCount });
    for (const game of gamesOf(info)) {
      out[`${league}/${game.id}/index.html`] = page({ depth: 2, league, info, previewId: game.id, path: `${league}/${game.id}/`, teamCount });
      // The finder also gets one page per team, so a shared result previews that team.
      if (game.format === 'finder') {
        const teams = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8'));
        for (const team of teams) {
          out[`${league}/${game.id}/${team.id}/index.html`] = page({
            depth: 3, league, info, previewId: game.id, path: `${league}/${game.id}/${team.id}/`, teamCount,
            copy: finderCopy(team),
          });
        }
      }
    }
  }
  // The site's root is the start page, where the player picks a sport.
  out['index.html'] = page({ depth: 0, league: '', previewId: 'picker', path: '' });
  // The 404 page is the start page with absolute asset paths, so the app boots under any bad URL and the router
  // sends the player there. GitHub Pages still answers 404 for the URL itself, which is the correct status.
  out['404.html'] = page({ depth: 0, league: '', previewId: 'picker', path: '', absolute: true });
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
