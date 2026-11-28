import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { games, findGame } from '../js/engine/games.js';
import { newRun, current, answer, isPerfect } from '../js/engine/run.js';
import { medalFor, medalThreshold, isBetter, formatTime, shareText } from '../js/engine/results.js';
import { contextLine } from '../js/engine/teams.js';
import { load, save } from '../js/storage.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const nfl = { ...read('leagues/nfl/league.json'), teams: read('leagues/nfl/teams.json') };

// Small seeded generator, so a failing run can be replayed.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// An independent check of "this option would also be right", per game.
const alsoRight = {
  teams: (team, o) => o.key === team.id,
  cities: (team, o) => o.key === team.location,
  stadiums: (team, o) => nfl.teams.find((t) => t.id === o.key).stadium === team.stadium,
  divisions: (team, o) => o.key === team.division,
};

for (const game of games) {
  test(`${game.id}: every team once, 4 distinct options, exactly one right answer (500 runs)`, () => {
    for (let seed = 1; seed <= 500; seed++) {
      const run = newRun(game, nfl, seeded(seed));
      assert.deepEqual(run.questions.map((q) => q.team.id).sort(), nfl.teams.map((t) => t.id).sort());
      for (const q of run.questions) {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options.map((o) => o.key)).size, 4, `seed ${seed}: repeated option`);
        assert.equal(new Set(q.options.map((o) => o.label)).size, 4, `seed ${seed}: repeated label`);
        const right = q.options.filter((o) => alsoRight[game.id](q.team, o));
        assert.equal(right.length, 1, `seed ${seed}: ${q.team.id} has ${right.length} right answers`);
        assert.equal(right[0].key, q.answer.key);
      }
    }
  });
}

test('the first question is not always the same team', () => {
  const firsts = new Set();
  for (let seed = 1; seed <= 50; seed++) firsts.add(newRun(games[0], nfl, seeded(seed)).questions[0].team.id);
  assert.ok(firsts.size > 10);
});

test('the right answer is not always in the same position', () => {
  const positions = new Set();
  for (const q of newRun(games[0], nfl, seeded(7)).questions) positions.add(q.options.indexOf(q.answer));
  assert.equal(positions.size, 4);
});

test('a right answer moves on and adds the time; a wrong one ends the run', () => {
  let run = newRun(findGame('divisions'), nfl, seeded(1));
  const first = current(run);
  run = answer(run, first.answer.key, 1500);
  assert.equal(run.score, 1);
  assert.equal(run.timeMs, 1500);
  assert.equal(run.over, false);

  const second = current(run);
  const wrong = second.options.find((o) => o.key !== second.answer.key);
  run = answer(run, wrong.key, 500);
  assert.equal(run.over, true);
  assert.equal(run.score, 1);
  assert.equal(run.timeMs, 2000);
  assert.equal(run.missed.question, second);
  assert.equal(run.missed.picked, wrong);
  assert.equal(current(run), null);
  assert.equal(answer(run, second.answer.key, 100), run, 'a finished run ignores answers');
});

test('answering every team right is a perfect run', () => {
  let run = newRun(findGame('teams'), nfl, seeded(3));
  while (!run.over) run = answer(run, current(run).answer.key, 1000);
  assert.equal(run.score, 32);
  assert.equal(run.timeMs, 32000);
  assert.ok(isPerfect(run));
});

test('medals: thirds rounded down', () => {
  assert.deepEqual(['bronze', 'silver', 'gold'].map((m) => medalThreshold(m, 32)), [10, 21, 32]);
  assert.deepEqual(['bronze', 'silver', 'gold'].map((m) => medalThreshold(m, 30)), [10, 20, 30]);
  assert.equal(medalFor(0, 32), null);
  assert.equal(medalFor(9, 32), null);
  assert.equal(medalFor(10, 32).id, 'bronze');
  assert.equal(medalFor(20, 32).id, 'bronze');
  assert.equal(medalFor(21, 32).id, 'silver');
  assert.equal(medalFor(31, 32).id, 'silver');
  assert.equal(medalFor(32, 32).id, 'gold');
});

test('best result: higher score wins, a tie goes to the lower time', () => {
  assert.ok(isBetter({ score: 5, timeMs: 9000 }, null));
  assert.ok(isBetter({ score: 6, timeMs: 9000 }, { score: 5, timeMs: 1000 }));
  assert.ok(!isBetter({ score: 4, timeMs: 1000 }, { score: 5, timeMs: 9000 }));
  assert.ok(isBetter({ score: 5, timeMs: 1000 }, { score: 5, timeMs: 2000 }));
  assert.ok(!isBetter({ score: 5, timeMs: 2000 }, { score: 5, timeMs: 2000 }));
});

test('time and share text', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(72_999), '1:12');
  assert.equal(formatTime(108_000), '1:48');
  const url = 'https://andresuman.github.io/superfan/#/nfl/divisions';
  const base = { emoji: '🏈', leagueName: 'NFL', gameName: 'Divisions', total: 32, url };
  assert.equal(shareText({ ...base, score: 23, timeMs: 72_000 }), `🏈 Superfan NFL · Divisions 23/32 🥈 · 1:12\n${url}`);
  assert.equal(shareText({ ...base, score: 3, timeMs: 9_000 }), `🏈 Superfan NFL · Divisions 3/32 · 0:09\n${url}`);
});

test('context line', () => {
  const ne = nfl.teams.find((t) => t.id === 'ne');
  assert.equal(contextLine(ne), 'New England Patriots · AFC East · Gillette Stadium, Foxborough, MA');
});

test('storage works, and falls back when it is missing or throws', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => (original ? Object.defineProperty(globalThis, 'localStorage', original) : delete globalThis.localStorage));
  const define = (value) => Object.defineProperty(globalThis, 'localStorage', { value, configurable: true });

  const data = new Map();
  define({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) });
  save('best', { score: 3 });
  assert.deepEqual(load('best'), { score: 3 });

  define(undefined);
  assert.equal(load('best', 'none'), 'none');
  save('best', 1);

  define({ getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } });
  assert.equal(load('best', 'none'), 'none');
  save('best', 1);

  define({ getItem: () => '{not json', setItem() {} });
  assert.equal(load('best', 'none'), 'none');
});
