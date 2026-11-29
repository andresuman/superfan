import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { games, findGame } from '../js/engine/games.js';
import { newRun, current, answer, isPerfect } from '../js/engine/run.js';
import { medalFor, medalThreshold, nextMedal, isBetter, formatTime, shareCase } from '../js/engine/results.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';
import { challengeHash, parseChallenge, beatsChallenge } from '../js/engine/challenge.js';
import { contextLine } from '../js/engine/teams.js';
import { load, save } from '../js/storage.js';
import { saveResult, bestFor } from '../js/ui/records.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const nfl = { ...read('leagues/nfl/league.json'), teams: read('leagues/nfl/teams.json') };

const seed = (n) => n.toString(36);

// An independent check of "this option would also be right", per game.
const alsoRight = {
  teams: (team, o) => o.key === team.id,
  cities: (team, o) => o.key === team.location,
  stadiums: (team, o) => nfl.teams.find((t) => t.id === o.key).stadium === team.stadium,
  divisions: (team, o) => o.key === team.division,
};

for (const game of games) {
  test(`${game.id}: every team once, 4 distinct options, exactly one right answer (500 runs)`, () => {
    for (let n = 1; n <= 500; n++) {
      const run = newRun(game, nfl, seed(n));
      assert.deepEqual(run.questions.map((q) => q.team.id).sort(), nfl.teams.map((t) => t.id).sort());
      for (const q of run.questions) {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options.map((o) => o.key)).size, 4, `seed ${n}: repeated option`);
        assert.equal(new Set(q.options.map((o) => o.label)).size, 4, `seed ${n}: repeated label`);
        const right = q.options.filter((o) => alsoRight[game.id](q.team, o));
        assert.equal(right.length, 1, `seed ${n}: ${q.team.id} has ${right.length} right answers`);
        assert.equal(right[0].key, q.answer.key);
      }
    }
  });
}

test('divisions: at least one wrong option is from the same conference', () => {
  const game = findGame('divisions');
  const conferenceOf = new Map(nfl.divisions.map((d) => [d.name, d.conference]));
  for (let n = 1; n <= 500; n++) {
    for (const q of newRun(game, nfl, seed(n)).questions) {
      const same = q.options.filter((o) => o.key !== q.answer.key && conferenceOf.get(o.key) === q.team.conference);
      assert.ok(same.length >= 1, `seed ${n}: ${q.team.id} has no same-conference option`);
    }
  }
});

test('the same seed replays the same run; different seeds differ', () => {
  for (const game of games) {
    const a = newRun(game, nfl, 'k9f2');
    const b = newRun(game, nfl, 'k9f2');
    assert.deepEqual(a.questions, b.questions);
    assert.equal(a.seed, 'k9f2');
    assert.notDeepEqual(a.questions.map((q) => q.team.id), newRun(game, nfl, 'k9f3').questions.map((q) => q.team.id));
  }
});

test('the first question is not always the same team', () => {
  const firsts = new Set();
  for (let n = 1; n <= 50; n++) firsts.add(newRun(games[0], nfl, seed(n)).questions[0].team.id);
  assert.ok(firsts.size > 10);
});

test('the right answer is not always in the same position', () => {
  const positions = new Set();
  for (const q of newRun(games[0], nfl, seed(7)).questions) positions.add(q.options.indexOf(q.answer));
  assert.equal(positions.size, 4);
});

test('a right answer moves on and adds the time; a wrong one ends the run', () => {
  let run = newRun(findGame('divisions'), nfl, seed(1));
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
  let run = newRun(findGame('teams'), nfl, seed(3));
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

test('next medal and how many are missing', () => {
  assert.deepEqual([0, 9, 10, 19, 21, 31].map((s) => [nextMedal(s, 32).medal.id, nextMedal(s, 32).missing]), [
    ['bronze', 10], ['bronze', 1], ['silver', 11], ['silver', 2], ['gold', 11], ['gold', 1],
  ]);
  assert.equal(nextMedal(32, 32), null);
});

test('best result: higher score wins, a tie goes to the lower time', () => {
  assert.ok(isBetter({ score: 5, timeMs: 9000 }, null));
  assert.ok(isBetter({ score: 6, timeMs: 9000 }, { score: 5, timeMs: 1000 }));
  assert.ok(!isBetter({ score: 4, timeMs: 1000 }, { score: 5, timeMs: 9000 }));
  assert.ok(isBetter({ score: 5, timeMs: 1000 }, { score: 5, timeMs: 2000 }));
  assert.ok(!isBetter({ score: 5, timeMs: 2000 }, { score: 5, timeMs: 2000 }));
});

test('new record: a first play counts, but a 0 does not', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => (original ? Object.defineProperty(globalThis, 'localStorage', original) : delete globalThis.localStorage));
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) },
    configurable: true,
  });

  assert.equal(saveResult('nfl', 'teams', { score: 5, timeMs: 9000 }), true, 'first play 5/32 is a record');
  assert.deepEqual(bestFor('nfl', 'teams'), { score: 5, timeMs: 9000 });
  assert.equal(saveResult('nfl', 'cities', { score: 0, timeMs: 1000 }), false, 'first play 0/32 is not');
  assert.equal(saveResult('nfl', 'teams', { score: 4, timeMs: 1000 }), false, 'a worse second play is not');
  assert.equal(saveResult('nfl', 'teams', { score: 6, timeMs: 9000 }), true, 'a better second play is');
  assert.deepEqual(bestFor('nfl', 'teams'), { score: 6, timeMs: 9000 });
});

test('time format', () => {
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(72_999), '1:12');
  assert.equal(formatTime(108_000), '1:48');
});

test('share case: plain results and challenge replies', () => {
  const friend = { score: 23, timeMs: 72_000 };
  const cases = [
    [{ score: 0, timeMs: 1_000 }, null, 'normal'],
    [{ score: 19, timeMs: 58_000 }, null, 'normal'],
    [{ score: 32, timeMs: 108_000 }, null, 'perfect'],
    [{ score: 27, timeMs: 90_000 }, friend, 'beat'],
    [{ score: 32, timeMs: 108_000 }, friend, 'beatPerfect'],
    [{ score: 21, timeMs: 50_000 }, friend, 'lost'],
    [{ score: 23, timeMs: 70_000 }, friend, 'tieWon'],
    [{ score: 23, timeMs: 72_500 }, friend, 'tieLost'],
  ];
  for (const [run, challenge, expected] of cases) assert.equal(shareCase(run, 32, challenge), expected, JSON.stringify(run));
});

test('share sentences: every case exists in both languages, names the game and Superfan, no league trademark', () => {
  const args = { title: 'Divisions', score: '19/32', medal: ' 🥉', friend: 23, time: '1:48' };
  for (const strings of [en, pt]) {
    for (const kind of ['normal', 'perfect', 'beat', 'beatPerfect', 'lost', 'tieWon', 'tieLost']) {
      const sentence = strings.share[kind](args);
      assert.ok(sentence.includes('Divisions') && sentence.includes('Superfan'), sentence);
      assert.ok(!/\bNFL\b|undefined/.test(sentence), sentence);
    }
  }
  assert.equal(pt.share.normal({ ...args, title: pt.gameTitles.divisions }), 'Fiz 19/32 🥉 no Desafio das Divisões do Superfan. Consegue me superar?');
  assert.equal(en.share.normal({ ...args, title: en.gameTitles.divisions }), 'I got 19/32 🥉 in the Divisions Challenge on Superfan. Can you beat me?');
});

test('challenge link round trip', () => {
  const hash = challengeHash({ score: 23, timeMs: 72_900, seed: 'k9f2' });
  assert.equal(hash, '#c=23.72.k9f2');
  assert.deepEqual(parseChallenge(hash, 32), { score: 23, timeMs: 72_000, seed: 'k9f2' });
  assert.deepEqual(parseChallenge('c=0.5.a', 32), { score: 0, timeMs: 5_000, seed: 'a' });
});

test('beating a challenge: score first, then whole seconds', () => {
  const friend = parseChallenge('#c=23.72.k9f2', 32);
  assert.ok(beatsChallenge({ score: 24, timeMs: 200_000 }, friend));
  assert.ok(!beatsChallenge({ score: 22, timeMs: 1_000 }, friend));
  assert.ok(beatsChallenge({ score: 23, timeMs: 71_900 }, friend));
  assert.ok(!beatsChallenge({ score: 23, timeMs: 72_400 }, friend), 'same whole second is not faster');
});

test('cities: the question never contains the answer', () => {
  for (const q of newRun(findGame('cities'), nfl, 'k9f2').questions) {
    assert.ok(!q.prompt.text.includes(q.answer.label), `${q.prompt.text} gives away ${q.answer.label}`);
  }
});

test('cities: the question carries the team, for its logo', () => {
  for (const q of newRun(findGame('cities'), nfl, 'k9f2').questions) {
    assert.equal(q.prompt.team.id, q.team.id);
  }
});

test('divisions: the question carries the team, for its logo', () => {
  for (const q of newRun(findGame('divisions'), nfl, 'k9f2').questions) {
    assert.equal(q.prompt.team.id, q.team.id);
  }
});

test('tie chip: both times, yours first', () => {
  assert.equal(pt.tie(true, '1:05', '1:12'), 'Empate · ganhou no tempo (1:05 × 1:12)');
  assert.equal(pt.tie(false, '1:20', '1:12'), 'Empate · perdeu no tempo (1:20 × 1:12)');
  assert.equal(pt.tie(false, '1:12', '1:12'), 'Empate · mesmo tempo (1:12)');
  assert.equal(en.tie(true, '1:05', '1:12'), 'Tie · won on time (1:05 vs 1:12)');
  assert.equal(en.tie(false, '1:12', '1:12'), 'Tie · same time (1:12)');
});

test('challenge links above 99:59 are ignored', () => {
  assert.equal(parseChallenge('#c=32.99999.k9f2', 32), null);
  assert.deepEqual(parseChallenge('#c=32.5999.k9f2', 32), { score: 32, timeMs: 5_999_000, seed: 'k9f2' });
});

test('a stored best in a bad shape is ignored', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => (original ? Object.defineProperty(globalThis, 'localStorage', original) : delete globalThis.localStorage));
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }, configurable: true });
  for (const bad of ['"oops"', '{"score":32}', '{"score":"5","timeMs":1}', '{"score":0,"timeMs":1}', '{"score":40,"timeMs":1}', '{"score":5,"timeMs":-1}']) {
    data.set('superfan:best:nfl:teams', bad);
    assert.equal(bestFor('nfl', 'teams', 32), null, bad);
  }
  data.set('superfan:best:nfl:teams', '{"score":5,"timeMs":9000}');
  assert.deepEqual(bestFor('nfl', 'teams', 32), { score: 5, timeMs: 9000 });
});

test('every division direction has a Portuguese word', () => {
  for (const d of nfl.divisions) assert.ok(pt.directions[d.name.split(' ').at(-1)], d.name);
  assert.equal(en.directions, undefined, 'English keeps the official names');
});

test('invalid challenge links are ignored', () => {
  for (const bad of [null, '', '#', '#c=', '#c=23.72', '#c=33.72.k9f2', '#c=a.72.k9f2', '#c=23.72.K9F2', '#c=23.72.k9f2x9z99', '#x=23.72.k9f2']) {
    assert.equal(parseChallenge(bad, 32), null, String(bad));
  }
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
