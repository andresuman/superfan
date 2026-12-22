import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { pages } from '../tools/pages.js';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const leagues = readdirSync(new URL('leagues/', root), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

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
    assert.ok(!/\bNFL\b|\bMLB\b|\bNBA\b|Super Bowl/.test(meta), meta);
  }
});

test('every page shows a retry message if the app fails to download', () => {
  for (const [path, html] of Object.entries(pages())) {
    assert.match(html, /<script type="module" src="[^"]*js\/main\.js" onerror="[^"]*location\.reload\(\)/, path);
  }
});

test('finder pages: one per team in every league that has the finder, the match first in both languages', () => {
  const all = pages();
  for (const league of leagues) {
    if (!read(`leagues/${league}/league.json`).games.includes('find-your-team')) continue;
    const teams = read(`leagues/${league}/teams.json`);
    assert.ok(all[`${league}/find-your-team/index.html`], `${league} finder page`);
    for (const team of teams)
      assert.ok(all[`${league}/find-your-team/${team.id}/index.html`], `${league}/${team.id} finder page`);
  }
  // A messenger shows about two lines: the description is the match itself, short, in both languages.
  assert.match(
    all['nfl/find-your-team/bal/index.html'],
    /content="Whoever sent this matched with the Baltimore Ravens\. And yours\? · O match de quem te mandou foi o Baltimore Ravens\. E o seu\?"/,
  );
  assert.match(all['mlb/find-your-team/bal/index.html'], /matched with the Baltimore Orioles\. And yours\? ·/);
  // The Athletics' official name has no place, in the preview as in the game.
  assert.match(all['mlb/find-your-team/ath/index.html'], /<title>Athletics · Which team fits you\? · Que time combina com você\? · Superfan<\/title>/);
});
