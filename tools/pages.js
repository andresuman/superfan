// Writes the static entry pages: one per league and one per game, each with its own link preview.
// They all boot the same app. Run after changing anything here: node tools/pages.js
// tests/pages.test.js fails when the committed pages are out of date.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { games } from '../js/engine/games.js';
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

// Preview text is bilingual with English leading and Portuguese as support (a preview cannot follow the
// receiver's language, and English is the app's default). One job per surface, each phrase once: the image
// is the hook, the title names the thing, and the description only adds what neither has said. Game names,
// challenge titles and tasks come from i18n, with a league's own names (MLB "Leagues"); the sport sets the
// quiz's name.
const SPORTS = {
  football: { word: { en: 'football', pt: 'futebol americano' }, en: 'Football quiz', pt: 'Quiz de futebol americano' },
  baseball: { word: { en: 'baseball', pt: 'beisebol' }, en: 'Baseball quiz', pt: 'Quiz de beisebol' },
};

const named = (strings, league, key, id) => strings.leagues?.[league]?.[key]?.[id] ?? strings[key][id];
const list = (items, and) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`);

// The start page preview names the sports (leagues/index.json), never a league, so it stays right when a
// sport is added. Its image carries the finder question; the title and description say what Superfan is.
const sportsOnStartPage = () =>
  JSON.parse(readFileSync(new URL('leagues/index.json', root), 'utf8')).map((l) => SPORTS[l.sport].word);
function pickerCopy() {
  const words = sportsOnStartPage();
  const enSports = list(words.map((w) => w.en), 'and');
  return {
    title: `Superfan · ${enSports[0].toUpperCase()}${enSports.slice(1)} quizzes · Quiz de ${list(words.map((w) => w.pt), 'e')}`,
    description: 'Find your team and test what you know. · Descubra seu time e teste o que você sabe.',
  };
}

function copyFor(league, sport, previewId) {
  if (previewId === 'picker') return pickerCopy();
  const words = SPORTS[sport];
  if (previewId === 'home') {
    return {
      title: `${words.en} · ${words.pt} · Superfan`,
      description: 'Which team fits you? Plus challenges to test what you know. · Que time combina com você? E desafios pra testar o que você sabe.',
    };
  }
  // The finder description gives the effort, which its title and image have not said. A challenge
  // description is only the task, without repeating the sport.
  const description = previewId === 'find-your-team'
    ? 'Ten quick questions. · Dez perguntas rápidas.'
    : `${named(enStrings, league, 'gameDescriptions', previewId)} · ${named(ptStrings, league, 'gameDescriptions', previewId)}`;
  return {
    title: `${named(enStrings, league, 'gameTitles', previewId)} · ${named(ptStrings, league, 'gameTitles', previewId)}`,
    description,
  };
}

// A finder result page per team: the share link's preview names the sender's team first, then the
// question, and the description puts the invitation before messaging apps truncate it. No fanbase
// nickname here: the shared result image already carries it in football, and baseball has none.
// Neither title nor description names the league, as on every other preview.
function finderCopy(team) {
  const name = fullName(team);
  return {
    title: `${name} · ${enStrings.finder.title}`,
    titleIsFull: true,
    description: `Their match: ${name}. And yours? · O match de quem te mandou foi o ${name}. E o seu?`,
  };
}

function page({ depth, league, sport, previewId, path, absolute = false, copy = null }) {
  // Entry pages use relative asset paths from their own folder. The 404 page is different: GitHub Pages
  // serves it under whatever bad URL was asked for, so relative paths would resolve under that URL and
  // break. It uses absolute paths from the site root instead.
  const rel = absolute ? sitePath : '../'.repeat(depth);
  const { title, description, titleIsFull } = copy ?? copyFor(league, sport, previewId);
  const fullTitle = titleIsFull || previewId === 'home' || previewId === 'picker' ? title : `${title} · Superfan`;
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
    const { sport } = JSON.parse(readFileSync(new URL(`leagues/${league}/league.json`, root), 'utf8'));
    out[`${league}/index.html`] = page({ depth: 1, league, sport, previewId: 'home', path: `${league}/` });
    for (const game of games) {
      // A game a league does not have (the finder, outside its leagues) gets no page there.
      if (game.leagues && !game.leagues.includes(league)) continue;
      out[`${league}/${game.id}/index.html`] = page({ depth: 2, league, sport, previewId: game.id, path: `${league}/${game.id}/` });
      // The finder also gets one page per team, so a shared result previews that team.
      if (game.format === 'finder') {
        const teams = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8'));
        for (const team of teams) {
          out[`${league}/${game.id}/${team.id}/index.html`] = page({
            depth: 3, league, sport, previewId: game.id, path: `${league}/${game.id}/${team.id}/`,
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
