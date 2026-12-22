import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { icon } from '../js/ui/icons.js';
import { findGame, gamesOf } from '../js/engine/games.js';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const leagues = readdirSync(new URL('leagues/', root), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const required = ['id', 'name', 'location', 'conference', 'division', 'stadium', 'stadiumCity', 'stadiumState', 'colors'];

for (const league of leagues) {
  const info = read(`leagues/${league}/league.json`);
  const teams = read(`leagues/${league}/teams.json`);
  const byId = new Map(teams.map((t) => [t.id, t]));

  test(`${league}: every team has the required fields`, () => {
    for (const t of teams) {
      for (const field of required) assert.ok(t[field], `${t.id} is missing ${field}`);
      assert.ok(t.colors.length >= 2, `${t.id} needs at least 2 colors`);
      for (const c of t.colors) assert.match(c, /^#[0-9A-F]{6}$/, `${t.id} has a bad color ${c}`);
    }
  });

  // The Draft game needs every team's pick: a player drafted by the team under its current name and city.
  if (info.games.includes('draft')) test(`${league}: every team has a draft pick in a sensible shape`, () => {
    for (const t of teams) {
      const d = t.draft;
      assert.ok(d, `${t.id} has no draft pick`);
      assert.ok(typeof d.player === 'string' && d.player.trim() === d.player && d.player, `${t.id}: player`);
      assert.match(d.position, /^[A-Z0-9]{1,3}$/, `${t.id}: position`);
      assert.ok(Number.isInteger(d.year) && d.year >= 1936 && d.year <= new Date().getFullYear(), `${t.id}: year`);
      assert.ok(Number.isInteger(d.pick) && d.pick > 0 && d.pick < 500, `${t.id}: pick`);
    }
    assert.equal(new Set(teams.map((t) => t.draft.player)).size, teams.length, 'a player appears twice');
  });

  test(`${league}: its games exist, once each`, () => {
    assert.equal(gamesOf(info).length, info.games.length);
  });

  test(`${league}: a logo scale, when present, is a small enlargement`, () => {
    for (const t of teams) if ('logoScale' in t) assert.ok(t.logoScale > 1 && t.logoScale <= 1.3, `${t.id}: logoScale`);
  });

  test(`${league}: the league's sport and game icons exist`, () => {
    if (info.icon) assert.ok(!icon(info.icon).includes('undefined'), `unknown icon ${info.icon}`);
    for (const [game, name] of Object.entries(info.gameIcons ?? {})) {
      assert.ok(findGame(game), `gameIcons names unknown game ${game}`);
      assert.ok(!icon(name).includes('undefined'), `unknown icon ${name} for ${game}`);
    }
  });

  test(`${league}: ids and full names are unique`, () => {
    assert.equal(byId.size, teams.length);
    const names = teams.map((t) => `${t.location} ${t.name}`);
    assert.equal(new Set(names).size, names.length);
  });

  test(`${league}: divisions and conferences match league.json`, () => {
    const divisions = new Map(info.divisions.map((d) => [d.name, d.conference]));
    for (const t of teams) {
      assert.ok(info.conferences.includes(t.conference), `${t.id}: unknown conference ${t.conference}`);
      assert.equal(divisions.get(t.division), t.conference, `${t.id}: division ${t.division} is not in ${t.conference}`);
    }
    for (const d of info.divisions) assert.ok(teams.some((t) => t.division === d.name), `${d.name} has no teams`);
  });

  test(`${league}: a stadium is shared only when both teams say so`, () => {
    for (const t of teams) {
      const others = teams.filter((o) => o !== t && o.stadium === t.stadium);
      if (t.sharedStadiumWith) {
        const other = byId.get(t.sharedStadiumWith);
        assert.ok(other, `${t.id} shares with unknown ${t.sharedStadiumWith}`);
        assert.equal(other.sharedStadiumWith, t.id, `${other.id} does not share back with ${t.id}`);
        assert.equal(other.stadium, t.stadium, `${t.id} and ${other.id} name different stadiums`);
        assert.equal(others.length, 1, `${t.stadium} has more than 2 teams`);
      } else {
        assert.equal(others.length, 0, `${t.stadium} is used by ${t.id} and ${others.map((o) => o.id)} but not marked shared`);
      }
    }
  });

  test(`${league}: every logo file exists`, () => {
    for (const t of teams) {
      if (t.logo) assert.ok(existsSync(new URL(`assets/logos/${league}/${t.logo}`, root)), `${t.id}: missing ${t.logo}`);
    }
  });
}

test('the start page lists every league folder once, with its sport and icon', () => {
  const list = read('leagues/index.json');
  assert.deepEqual(list.map((l) => l.id).sort(), [...leagues].sort());
  for (const l of list) {
    const info = read(`leagues/${l.id}/league.json`);
    assert.equal(l.sport, info.sport, `${l.id}: sport`);
    assert.equal(l.icon, info.icon, `${l.id}: icon`);
  }
});
