// Draws the generated images: the link previews of each league (assets/og/<league>/*.png, 1200×630) and the app icon PNGs
// (assets/apple-touch-icon.png, assets/icon-512.png, from assets/icon.svg). Run after adding a game or changing a
// game's name or color: node tools/images.mjs
// Game names come from i18n, colors from css/style.css (.game-<id> { --game }), icons from js/ui/icons.js, so the
// previews follow the app. Needs Playwright with Chromium (a development tool only; the site has no dependencies).

import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gamesOf } from '../js/engine/games.js';
import { icon, gameIcon } from '../js/ui/icons.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';

const { chromium } = createRequire(import.meta.url)('playwright');
// The quiz's name per sport (league.json "sport"), in both languages: previews are bilingual.
const QUIZ = { football: 'Football quiz · Quiz de futebol americano', baseball: 'Baseball quiz · Quiz de beisebol', basketball: 'Basketball quiz · Quiz de basquete' };
const root = new URL('../', import.meta.url);
const file = (path) => new URL(path, root);

const css = readFileSync(file('css/style.css'), 'utf8');
const colorOf = (id) => {
  const match = new RegExp(`\\.game-${id} \\{ --game: (#[0-9a-f]{6}); \\}`, 'i').exec(css);
  if (!match) throw new Error(`No color for ${id} in css/style.css`);
  return match[1];
};
const font = readFileSync(file('fonts/barlow-condensed-700.woff2')).toString('base64');
const base = `@font-face{font-family:D;src:url(data:font/woff2;base64,${font})}*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;font-family:-apple-system,Roboto,'Segoe UI',sans-serif;overflow:hidden}.d{font-family:D}.icon{width:1em;height:1em}`;

const named = (strings, league, key, id) => strings.leagues?.[league.id]?.[key]?.[id] ?? strings[key][id];

// A game's preview: its color, the wordmark (FAN on its yellow tag), the challenge name in English (large) and
// Portuguese, and the game's icon faded behind.
const gamePage = (league, g) => {
  const title = named(en, league, 'gameTitles', g.id);
  return `<style>${base}</style>
<div style="height:100%;background:${colorOf(g.id)};color:#fff;position:relative;padding:60px 72px;display:flex;flex-direction:column">
  <div style="display:flex;justify-content:space-between;align-items:center"><div class="d" style="font-size:52px;letter-spacing:2px;display:flex;align-items:center">SUPER<span style="display:inline-block;margin-left:.1em;padding:.02em .14em 0;border-radius:.1em;background:#FFD43B;color:#15171a;line-height:1;transform:rotate(-4deg)">FAN</span></div>
    <div style="background:rgba(255,255,255,.16);border-radius:99px;padding:10px 24px;font-size:26px;font-weight:700;letter-spacing:.04em">Free · Grátis</div></div>
  <div style="position:absolute;right:-50px;top:70px;font-size:500px;opacity:.16;transform:rotate(-12deg)">${gameIcon(league, g.id)}</div>
  <div style="margin-top:auto;font-size:30px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;opacity:.85;display:flex;align-items:center;gap:14px"><span style="font-size:34px;display:inline-flex">${icon(league.icon)}</span> ${QUIZ[league.sport]}</div>
  <div class="d" style="font-size:${title.length > 18 ? 116 : 132}px;line-height:.95;margin-top:14px;white-space:nowrap">${title}</div>
  <div class="d" style="font-size:56px;line-height:1;margin-top:8px;opacity:.85">${named(pt, league, 'gameTitles', g.id)}</div>
</div>`;
};

// The home preview: the headline in both languages, the free tag, and the home in its order: the finder banner on top,
// then the game tiles, with no logos.
const isFinder = (g) => g.format === 'finder';
const homePage = (league, finder = gamesOf(league).find(isFinder)) => `<style>${base}</style>
<div style="height:100%;background:#f7f5f0;color:#15171a;padding:40px 72px;display:grid;grid-template-columns:1fr 480px;gap:56px;align-items:center">
  <div><div class="d" style="font-size:60px;letter-spacing:2px;display:flex;align-items:center">SUPER<span style="display:inline-block;margin-left:.1em;padding:.02em .14em 0;border-radius:.1em;background:#FFD43B;color:#15171a;line-height:1;transform:rotate(-4deg)">FAN</span></div>
    <div class="d" style="font-size:84px;line-height:1;margin-top:28px"><span style="font-size:.9em;vertical-align:-.08em">${icon(league.icon)}</span> ${en.sports[league.sport].headline}</div>
    <div class="d" style="font-size:44px;line-height:1.05;color:#4b4f56;margin-top:18px">${pt.sports[league.sport].headline}</div>
    <div style="display:inline-block;margin-top:34px;background:#FFD43B;color:#15171a;border-radius:99px;padding:10px 24px;font-size:26px;font-weight:700;letter-spacing:.04em">Free · Grátis</div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">${
    finder
      ? `
    <div style="grid-column:1/-1;position:relative;overflow:hidden;background:${colorOf(finder.id)};color:#fff;border-radius:28px;height:${gamesOf(league).length > 1 ? 96 : 220}px;padding:0 24px;display:flex;align-items:center;box-shadow:0 6px 0 rgba(0,0,0,.18)">
      <div style="position:absolute;right:-6px;top:50%;margin-top:-62px;font-size:130px;opacity:.16;transform:rotate(-12deg);display:flex">${gameIcon(league, finder.id)}</div>
      <div class="d" style="font-size:44px;line-height:1;position:relative">${en.finder.title}</div></div>`
      : ''
  }${gamesOf(league)
    .filter((g) => !isFinder(g))
    .map(
      (g) => `
    <div style="background:${colorOf(g.id)};color:#fff;border-radius:28px;height:128px;padding:16px 18px;display:flex;flex-direction:column;box-shadow:0 6px 0 rgba(0,0,0,.18)">
      <div style="font-size:40px;margin-top:auto">${gameIcon(league, g.id)}</div><div class="d" style="font-size:42px;line-height:1">${named(en, league, 'games', g.id)}</div></div>`,
    )
    .join('')}</div>
</div>`;

// The start page's preview: the wordmark, "pick your sport" in both languages and one card per sport, by sport name
// and icon only (no league names or logos).
const sportsList = JSON.parse(readFileSync(file('leagues/index.json'), 'utf8'));
const pickerPage = `<style>${base}</style>
<div style="height:100%;background:#f7f5f0;color:#15171a;padding:60px 72px;display:grid;grid-template-columns:1fr 470px;gap:48px;align-items:center">
  <div><div class="d" style="font-size:60px;letter-spacing:2px;display:flex;align-items:center">SUPER<span style="display:inline-block;margin-left:.1em;padding:.02em .14em 0;border-radius:.1em;background:#FFD43B;color:#15171a;line-height:1;transform:rotate(-4deg)">FAN</span></div>
    <div class="d" style="font-size:96px;line-height:1;margin-top:28px">${en.picker.headline}</div>
    <div class="d" style="font-size:52px;line-height:1.05;color:#4b4f56;margin-top:18px">${pt.picker.headline}</div>
    <div style="display:inline-block;margin-top:34px;background:#FFD43B;color:#15171a;border-radius:99px;padding:10px 24px;font-size:26px;font-weight:700;letter-spacing:.04em">Free · Grátis</div></div>
  <div style="display:grid;gap:22px">${sportsList
    .map(
      (l) => `
    <div style="background:#fff;border-radius:28px;height:150px;padding:0 36px;display:flex;align-items:center;gap:28px;box-shadow:inset 0 0 0 3px #e6e2d9,0 6px 0 rgba(60,40,20,.14)">
      <div style="font-size:84px;color:#15171a;display:flex">${icon(l.icon)}</div>
      <div><div class="d" style="font-size:60px;line-height:1">${en.sports[l.sport].name}</div><div class="d" style="font-size:38px;line-height:1;color:#6a665e;margin-top:6px;white-space:nowrap">${pt.sports[l.sport].name}</div></div></div>`,
    )
    .join('')}</div>
</div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(pickerPage);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: file('assets/og/home.png').pathname });
console.log('wrote assets/og/home.png');

const leagueIds = readdirSync(file('leagues/'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
for (const id of leagueIds) {
  const league = JSON.parse(readFileSync(file(`leagues/${id}/league.json`), 'utf8'));
  mkdirSync(file(`assets/og/${id}/`), { recursive: true });
  for (const [name, html] of [['home', homePage(league)], ...gamesOf(league).map((g) => [g.id, gamePage(league, g)])]) {
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: file(`assets/og/${id}/${name}.png`).pathname });
    console.log(`wrote assets/og/${id}/${name}.png`);
  }
}

// iOS rounds the touch icon's corners itself, so that one is square; the 512 px icon keeps the SVG's corners.
const svg = readFileSync(file('assets/icon.svg'), 'utf8');
for (const [name, size, square] of [['apple-touch-icon.png', 180, true], ['icon-512.png', 512, false]]) {
  const p = await browser.newPage({ viewport: { width: size, height: size } });
  await p.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${square ? svg.replace(/rx="[^"]*"/, 'rx="0"') : svg}`);
  await p.screenshot({ path: file(`assets/${name}`).pathname, omitBackground: true });
  console.log(`wrote assets/${name}`);
}
await browser.close();
