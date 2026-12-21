import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { pages } from '../tools/pages.js';

const root = new URL('../', import.meta.url);

test('entry pages are up to date (run: node tools/pages.js)', () => {
  for (const [path, html] of Object.entries(pages())) {
    assert.ok(existsSync(new URL(path, root)), `missing ${path}`);
    assert.equal(readFileSync(new URL(path, root), 'utf8'), html, `${path} is out of date`);
  }
});

test('every preview image exists', () => {
  for (const html of Object.values(pages())) {
    const image = /og:image" content="[^"]*\/(assets\/og\/[^"]+)"/.exec(html)[1];
    assert.ok(existsSync(new URL(image, root)), `missing ${image}`);
  }
});

test('no league trademark in page titles or previews', () => {
  for (const html of Object.values(pages())) {
    const meta = html.match(/<title>.*<\/title>|content="[^"]*"/g).join(' ');
    assert.ok(!/\bNFL\b|\bMLB\b|Super Bowl/.test(meta), meta);
  }
});

test('every page shows a retry message if the app fails to download', () => {
  for (const [path, html] of Object.entries(pages())) {
    assert.match(html, /<script type="module" src="[^"]*js\/main\.js" onerror="[^"]*location\.reload\(\)/, path);
  }
});

test('finder pages: one per team in both leagues, nickname only where the data has one', () => {
  const all = pages();
  for (const league of ['nfl', 'mlb']) {
    const teams = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8'));
    assert.ok(all[`${league}/find-your-team/index.html`], `${league} finder page`);
    for (const team of teams)
      assert.ok(all[`${league}/find-your-team/${team.id}/index.html`], `${league}/${team.id} finder page`);
  }
  // The NFL preview carries the card's fanbase line, as its own sentence; baseball has none to show.
  const ravens = all['nfl/find-your-team/bal/index.html'];
  assert.match(ravens, /matched with the Baltimore Ravens\. In the stands: Ravens Flock\./);
  assert.match(ravens, /foi o Baltimore Ravens\. Na arquibancada: Ravens Flock\. E o seu\?/);
  assert.match(all['nfl/find-your-team/min/index.html'], /In the stands: Skol, Vikings! ·/);
  const orioles = all['mlb/find-your-team/bal/index.html'];
  assert.match(orioles, /matched with the Baltimore Orioles\. ·/);
  assert.ok(!/stands|arquibancada/.test(orioles), 'no fanbase line in baseball');
  // The Athletics' official name has no place, in the preview as in the game.
  assert.match(all['mlb/find-your-team/ath/index.html'], /<title>Athletics · Which team fits you\? · Que time combina com você\? · Superfan<\/title>/);
});
