// Draws the generated images: the link previews of each league (assets/og/<league>/*.png, 1200×630) and the app icon PNGs
// (assets/apple-touch-icon.png, assets/icon-512.png, from assets/icon.svg). Run after adding a game or changing a
// game's name or color: node tools/images.mjs
// Game names come from i18n, colors from css/style.css (.game-<id> { --game }), icons from js/ui/icons.js, so the
// previews follow the app. Needs Playwright with Chromium (a development tool only; the site has no dependencies).

import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { games } from '../js/engine/games.js';
import { icon, gameIcon } from '../js/ui/icons.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';

const { chromium } = createRequire(import.meta.url)('playwright');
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
body{width:1200px;height:630px;font-family:-apple-system,Roboto,'Segoe UI',sans-serif;overflow:hidden}.d{font-family:D}.icon{width:1em;height:1em}.line{white-space:nowrap}`;
// Every phrase stays on one line: shrink only the line that would wrap, keeping English leading and
// Portuguese readable as support, with the breathing room between them untouched.
const fitLines = `<script>document.querySelectorAll('.line').forEach((el)=>{let size=parseFloat(el.dataset.size);while(el.scrollWidth>el.parentElement.clientWidth&&size>40){size-=2;el.style.fontSize=size+'px'}})</script>`;
const line = (text, size, style = '') => `<div class="d line" data-size="${size}" style="font-size:${size}px;${style}">${text}</div>`;

const named = (strings, league, key, id) => strings.leagues?.[league.id]?.[key]?.[id] ?? strings[key][id];
const wordmark = (size) => `<div class="d" style="font-size:${size}px;letter-spacing:2px;display:flex;align-items:center">SUPER<span style="display:inline-block;margin-left:.1em;padding:.02em .14em 0;border-radius:.1em;background:#FFD43B;color:#15171a;line-height:1;transform:rotate(-4deg)">FAN</span></div>`;
// One lockup in every preview: the wordmark at one size, with the sport icon beside it in a plain
// silhouette, no circle or badge. The yellow stays the brand's alone, in the FAN tag.
const lockup = (league, color = '#fff') =>
  `<div style="display:flex;align-items:center;gap:22px">${wordmark(72)}<div style="width:68px;height:68px;font-size:68px;color:${color};display:flex;flex:none">${icon(league.icon)}</div></div>`;

// Preview images are the hook, bilingual with English leading and Portuguese as support. One job per
// surface: the image does not repeat the title or description, the Free tag appears only on the start
// page, and no image carries a sport line or a list of games.
// A game's preview: its color, the wordmark, the sport icon, the name in English (large) and Portuguese,
// and the game's icon faded behind. The finder follows the same layout on its own color.
const gamePage = (league, g) => {
  const title = named(en, league, 'gameTitles', g.id);
  return `<style>${base}</style>
<div style="height:100%;background:${colorOf(g.id)};color:#fff;position:relative;padding:60px 72px;display:flex;flex-direction:column">
  ${lockup(league)}
  <div style="position:absolute;right:-50px;top:70px;font-size:500px;opacity:.16;transform:rotate(-12deg)">${gameIcon(league, g.id)}</div>
  <div style="margin-top:auto">
    ${line(title, title.length > 18 ? 112 : 128, 'line-height:.98')}
    ${line(named(pt, league, 'gameTitles', g.id), 72, 'line-height:1.08;margin-top:26px;opacity:.92')}
  </div>
</div>${fitLines}`;
};

// A league home preview: the wordmark, the sport in English (large) and Portuguese, and the sport icon.
// No game tiles: the description already promises the finder and the challenges.
const homePage = (league) => `<style>${base}</style>
<div style="height:100%;background:#f7f5f0;color:#15171a;padding:60px 72px;display:flex;flex-direction:column">
  ${lockup(league, '#15171a')}
  <div style="margin-top:auto">
    ${line(en.sports[league.sport].headline, 124, 'line-height:.98')}
    ${line(pt.sports[league.sport].headline, 72, 'line-height:1.1;color:#4b4f56;margin-top:28px')}
  </div>
</div>${fitLines}`;

// The start page preview: the wordmark, the finder question in English (large) and Portuguese, the sport
// icons and the one Free tag. No sport cards with text: the title names the quizzes.
const sportsList = JSON.parse(readFileSync(file('leagues/index.json'), 'utf8'));
const pickerPage = `<style>${base}</style>
<div style="height:100%;background:#f7f5f0;color:#15171a;padding:60px 72px;display:grid;grid-template-columns:1fr 240px;gap:48px;align-items:center">
  <div>
    <div style="display:flex;align-items:center;gap:28px">${wordmark(72)}
      <div style="background:#FFD43B;color:#15171a;border-radius:99px;padding:9px 22px;font-size:25px;font-weight:700;letter-spacing:.04em">Free · Grátis</div></div>
    ${line(en.finder.title, 108, 'line-height:.98;margin-top:48px')}
    ${line(pt.finder.title, 70, 'line-height:1.1;color:#4b4f56;margin-top:28px')}
  </div>
  <div style="display:grid;gap:36px;justify-items:center">${sportsList
    .map((l) => `<div style="font-size:190px;color:#15171a;display:flex">${icon(l.icon)}</div>`)
    .join('')}</div>
</div>${fitLines}`;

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
  for (const [name, html] of [['home', homePage(league)], ...games.filter((g) => !g.leagues || g.leagues.includes(id)).map((g) => [g.id, gamePage(league, g)])]) {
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
