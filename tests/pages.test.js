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
  // The NFL preview keeps the fanbase nickname; baseball has none to show.
  assert.match(all['nfl/find-your-team/bal/index.html'], /Baltimore Ravens \(Ravens Flock\)/);
  const orioles = all['mlb/find-your-team/bal/index.html'];
  assert.match(orioles, /landed on the Baltimore Orioles\./);
  assert.ok(!/landed on the Baltimore Orioles \(/.test(orioles), 'no nickname after the team');
  // The Athletics' official name has no place, in the preview as in the game.
  assert.match(all['mlb/find-your-team/ath/index.html'], /<title>Athletics · Who should you root for\? · Para quem torcer\? · Superfan<\/title>/);
});
