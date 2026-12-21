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

test('link previews stay lean: one job per surface, English leading', () => {
  const all = pages();
  assert.match(all['index.html'], /<title>Superfan · Football and baseball quizzes · Quiz de futebol americano e beisebol<\/title>/);
  assert.match(all['index.html'], /content="Find your team and test what you know\. · Descubra seu time e teste o que você sabe\."/);
  assert.match(all['nfl/index.html'], /<title>Football quiz · Quiz de futebol americano · Superfan<\/title>/);
  assert.match(all['mlb/index.html'], /<title>Baseball quiz · Quiz de beisebol · Superfan<\/title>/);
  assert.match(all['nfl/index.html'], /content="Which team fits you\? Plus challenges to test what you know\. · Que time combina com você\? E desafios pra testar o que você sabe\."/);
  assert.match(all['nfl/find-your-team/index.html'], /content="Ten quick questions\. · Dez perguntas rápidas\."/);
  // A challenge description is only the task, without repeating the sport.
  assert.match(all['nfl/teams/index.html'], /content="Name the team from its city and colors\. · Acerte o time pela cidade e pelas cores\."/);
  assert.match(all['mlb/stadiums/index.html'], /content="Name the team that plays in each ballpark\. · Acerte quem joga em cada estádio\."/);
});

test('finder pages: one per team in both leagues, no fanbase nickname in the preview', () => {
  const all = pages();
  for (const league of ['nfl', 'mlb']) {
    const teams = JSON.parse(readFileSync(new URL(`leagues/${league}/teams.json`, root), 'utf8'));
    assert.ok(all[`${league}/find-your-team/index.html`], `${league} finder page`);
    for (const team of teams) {
      const html = all[`${league}/find-your-team/${team.id}/index.html`];
      assert.ok(html, `${league}/${team.id} finder page`);
      assert.ok(!/In the stands|Na arquibancada/.test(html), `${league}/${team.id} preview has no fanbase line`);
    }
  }
  const ravens = all['nfl/find-your-team/bal/index.html'];
  assert.match(ravens, /<title>Baltimore Ravens · Which team fits you\?<\/title>/);
  assert.match(ravens, /content="Their match: Baltimore Ravens\. And yours\? · O match de quem te mandou foi o Baltimore Ravens\. E o seu\?"/);
  const orioles = all['mlb/find-your-team/bal/index.html'];
  assert.match(orioles, /<title>Baltimore Orioles · Which team fits you\?<\/title>/);
  assert.match(orioles, /content="Their match: Baltimore Orioles\. And yours\? · O match de quem te mandou foi o Baltimore Orioles\. E o seu\?"/);
  // The Athletics' official name has no place, in the preview as in the game.
  assert.match(all['mlb/find-your-team/ath/index.html'], /<title>Athletics · Which team fits you\?<\/title>/);
});
