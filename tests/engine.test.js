import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { games, findGame } from '../js/engine/games.js';
import { newRun, current, answer, isPerfect } from '../js/engine/run.js';
import { newBoardRun, currentBoard, remaining, place, nextBoard, boardDone } from '../js/engine/board.js';
import { headline, againKind, challengeKicker } from '../js/engine/outcome.js';
import { medalFor, medalThreshold, nextMedal, isBetter, formatTime, shareCase } from '../js/engine/results.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';
import { challengeHash, parseChallenge, beatsChallenge } from '../js/engine/challenge.js';
import { contextLine, fullName } from '../js/engine/teams.js';
import { load, save } from '../js/storage.js';
import { saveResult, bestFor, lastMatch, saveMatch } from '../js/ui/records.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const leagueOf = (id) => ({ ...read(`leagues/${id}/league.json`), teams: read(`leagues/${id}/teams.json`) });
const nfl = leagueOf('nfl');
// Every league folder: the rules that hold for any league run on all of them.
const leagues = readdirSync(new URL('../leagues/', import.meta.url), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => leagueOf(d.name));

const seed = (n) => n.toString(36);
// Games with questions and 4 options; the board game (Conferences) has its own tests below.
const questionGames = games.filter((g) => !g.format);

// An independent check of "this option would also be right", per game.
const alsoRight = {
  teams: (team, o) => o.key === team.id,
  cities: (team, o) => o.key === team.location,
  stadiums: (team, o, league) => league.teams.find((t) => t.id === o.key).stadium === team.stadium,
  divisions: (team, o) => o.key === team.division,
  draft: (team, o) => o.key === team.id,
};

for (const league of leagues) for (const game of questionGames.filter((g) => league.games.includes(g.id))) {
  test(`${league.id} ${game.id}: every team once, 4 distinct options, exactly one right answer (500 runs)`, () => {
    for (let n = 1; n <= 500; n++) {
      const run = newRun(game, league, seed(n));
      assert.deepEqual(run.questions.map((q) => q.team.id).sort(), league.teams.map((t) => t.id).sort());
      for (const q of run.questions) {
        assert.equal(q.options.length, 4);
        assert.equal(new Set(q.options.map((o) => o.key)).size, 4, `seed ${n}: repeated option`);
        assert.equal(new Set(q.options.map((o) => o.label)).size, 4, `seed ${n}: repeated label`);
        const right = q.options.filter((o) => alsoRight[game.id](q.team, o, league));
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
  for (const game of questionGames) {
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
    [{ score: 32, timeMs: 50_000 }, { score: 32, timeMs: 95_000, seed: 'x' }, 'tieWonPerfect'],
    [{ score: 32, timeMs: 99_000 }, { score: 32, timeMs: 95_000, seed: 'x' }, 'tieLostPerfect'],
  ];
  for (const [run, challenge, expected] of cases) assert.equal(shareCase(run, 32, challenge), expected, JSON.stringify(run));
});

test('share sentences: every case exists in both languages, names the game and Superfan, no league trademark', () => {
  const args = { title: 'Divisions', score: '19/32', medal: ' 🥉', friend: 23, time: '1:48', friendTime: '1:35' };
  for (const strings of [en, pt]) {
    for (const kind of ['normal', 'perfect', 'beat', 'beatPerfect', 'lost', 'tieWon', 'tieLost', 'tieWonPerfect', 'tieLostPerfect']) {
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
  assert.equal(pt.tie('1:05', '1:12'), 'Empate · 1:05 × 1:12');
  assert.equal(pt.tie('1:12', '1:12'), 'Empate · 1:12');
  assert.equal(pt.tie('0:04', '1:15', true), 'Ganhou no tempo · 0:04 × 1:15', 'the gold screen has no headline: the chip says who won');
  assert.equal(en.tie('1:20', '1:15', false), 'Lost on time · 1:20 vs 1:15');
  assert.equal(en.tie('1:05', '1:12'), 'Tie · 1:05 vs 1:12');
  assert.equal(en.tie('1:12', '1:12'), 'Tie · 1:12');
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

test('the last finder match round-trips, and a bad one is ignored', (t) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => (original ? Object.defineProperty(globalThis, 'localStorage', original) : delete globalThis.localStorage));
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }, configurable: true });
  const teams = [{ id: 'ten', name: 'Titans' }];
  assert.equal(lastMatch('nfl', teams), null);
  saveMatch('nfl', 'ten', 80);
  assert.deepEqual(lastMatch('nfl', teams), { team: teams[0], pct: 80 });
  assert.equal(lastMatch('mlb', teams), null, 'one match per league');
  for (const bad of ['"oops"', '{"team":"xyz","pct":80}', '{"team":"ten","pct":"80"}', '{"team":"ten","pct":0}', '{"team":"ten","pct":100}']) {
    data.set('superfan:match:nfl', bad);
    assert.equal(lastMatch('nfl', teams), null, bad);
  }
});

test('every division direction has a Portuguese word', () => {
  for (const league of leagues) for (const d of league.divisions) assert.ok(pt.directions[d.name.split(' ').at(-1)], d.name);
  assert.equal(en.directions, undefined, 'English keeps the official names');
});

test('invalid challenge links are ignored', () => {
  for (const bad of [null, '', '#', '#c=', '#c=23.72', '#c=33.72.k9f2', '#c=a.72.k9f2', '#c=23.72.K9F2', '#c=23.72.k9f2x9z99', '#x=23.72.k9f2']) {
    assert.equal(parseChallenge(bad, 32), null, String(bad));
  }
});

test('context line', () => {
  const ne = nfl.teams.find((t) => t.id === 'ne');
  assert.equal(contextLine(ne), 'New England Patriots\u00a0· AFC East\u00a0· Gillette Stadium, Foxborough, MA');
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

// Conferences (board format)

const conferences = findGame('conferences');
const divisionOf = (run, id) => currentBoard(run).teams.find((t) => t.id === id).division;

// Plays a board run right to the end: a free tap on the first team left, then the rest of its division.
function playPerfect(run, ms = 1000) {
  while (!run.over) {
    if (boardDone(run)) run = nextBoard(run);
    const left = remaining(run);
    const pick = run.open ? left.find((t) => t.division === run.open) : left[0];
    run = place(run, pick.id, ms);
  }
  return run;
}

test('conferences: one board per conference, in league order, each with all its teams', () => {
  const run = newBoardRun(conferences, nfl, seed(1));
  assert.deepEqual(run.boards.map((b) => b.conference), nfl.conferences);
  for (const board of run.boards) {
    assert.deepEqual(board.teams.map((t) => t.id).sort(), nfl.teams.filter((t) => t.conference === board.conference).map((t) => t.id).sort());
  }
  assert.equal(run.total, 32);
});

test('conferences: the same seed gives the same boards; different seeds differ', () => {
  const ids = (s) => newBoardRun(conferences, nfl, s).boards.flatMap((b) => b.teams.map((t) => t.id));
  assert.deepEqual(ids('k9f2'), ids('k9f2'));
  assert.notDeepEqual(ids('k9f2'), ids('k9f3'));
});

test('conferences: a free tap opens its division; only that division is right until it is full', () => {
  let run = newBoardRun(conferences, nfl, seed(2));
  const first = currentBoard(run).teams[0];
  run = place(run, first.id, 1200);
  assert.equal(run.open, first.division);
  assert.equal(run.score, 1);
  assert.equal(run.timeMs, 1200);
  for (const mate of remaining(run).filter((t) => t.division === first.division)) run = place(run, mate.id, 100);
  assert.equal(run.open, null, 'a full division frees the next tap');
  assert.equal(run.score, 4);
  assert.equal(run.rows.length, 1);
});

test('conferences: a wrong tap ends the run and says what was missing', () => {
  let run = newBoardRun(conferences, nfl, seed(3));
  const first = currentBoard(run).teams[0];
  run = place(run, first.id, 1000);
  const wrong = remaining(run).find((t) => t.division !== first.division);
  run = place(run, wrong.id, 500);
  assert.equal(run.over, true);
  assert.equal(run.score, 1);
  assert.equal(run.timeMs, 1500);
  assert.equal(run.missed.team, wrong);
  assert.equal(run.missed.division, first.division);
  assert.deepEqual(run.missed.missing.map((t) => t.division), [first.division, first.division, first.division]);
  assert.equal(place(run, run.missed.missing[0].id, 100), run, 'a finished run ignores taps');
});

test('conferences: tapping a placed team or one from another board does nothing', () => {
  let run = newBoardRun(conferences, nfl, seed(4));
  const first = currentBoard(run).teams[0];
  run = place(run, first.id, 1000);
  assert.equal(place(run, first.id, 100), run);
  assert.equal(place(run, run.boards[1].teams[0].id, 100), run);
});

test('conferences: the last division of a board completes itself', () => {
  let run = newBoardRun(conferences, nfl, seed(5));
  for (let built = 0; built < 3; built++) {
    const first = remaining(run)[0];
    run = place(run, first.id, 100);
    for (const mate of remaining(run).filter((t) => t.division === first.division)) run = place(run, mate.id, 100);
  }
  assert.ok(boardDone(run));
  assert.equal(run.rows.length, 4);
  assert.equal(run.score, 16);
  assert.ok(run.auto);
  assert.equal(new Set(run.rows.find((r) => r.division === run.auto).teams.map((t) => t.division)).size, 1);
  assert.equal(run.over, false, 'the second board is still to play');
  const next = nextBoard(run);
  assert.equal(next.board, 1);
  assert.deepEqual(next.rows, []);
  assert.equal(next.score, 16);
});

test('conferences: a full run is perfect, 32/32, with every tap timed', () => {
  for (let n = 1; n <= 50; n++) {
    const run = playPerfect(newBoardRun(conferences, nfl, seed(n)));
    assert.equal(run.score, 32);
    assert.ok(isPerfect(run));
    // 3 divisions tapped per board, 4 teams each: 24 taps; the last division of each board is free.
    assert.equal(run.timeMs, 24 * 1000);
  }
});

test('conferences: every division row holds only its own teams', () => {
  let run = newBoardRun(conferences, nfl, seed(6));
  run = place(run, remaining(run)[0].id, 100);
  for (const row of run.rows) for (const t of row.teams) assert.equal(divisionOf(run, t.id), row.division);
});

// Challenge links replay a run from its seed. The run also depends on the order of teams.json and on each game's
// option rules, so changing either silently changes old links. This pins a known run per league (the first three
// questions and the first four logos of each board): if it fails, the change breaks every challenge link already
// shared (see README, "Challenge links"). A new league adds its own row.
const PINNED = {
  nfl: {
    teams: [['pit', ['pit', 'sf', 'gb', 'jax']], ['phi', ['was', 'gb', 'phi', 'cle']], ['det', ['lar', 'sf', 'det', 'kc']]],
    cities: [
      ['pit', ['New England', 'Buffalo', 'Pittsburgh', 'Houston']],
      ['phi', ['Philadelphia', 'Miami', 'New York', 'Minnesota']],
      ['det', ['Tennessee', 'Detroit', 'Kansas City', 'Houston']],
    ],
    divisions: [
      ['pit', ['AFC North', 'AFC East', 'NFC East', 'NFC North']],
      ['phi', ['NFC West', 'NFC North', 'AFC North', 'NFC East']],
      ['det', ['AFC South', 'NFC North', 'NFC East', 'AFC North']],
    ],
    boards: [['nyj', 'bal', 'den', 'kc'], ['phi', 'car', 'det', 'no']],
  },
  mlb: {
    teams: [['col', ['col', 'laa', 'bos', 'sf']], ['kc', ['kc', 'nyy', 'stl', 'nym']], ['sf', ['chc', 'bal', 'det', 'sf']]],
    cities: [
      ['col', ['Los Angeles', 'Colorado', 'Detroit', 'Kansas City']],
      ['kc', ['Arizona', 'Miami', 'Colorado', 'Kansas City']],
      ['sf', ['Chicago', 'San Francisco', 'St. Louis', 'New York']],
    ],
    divisions: [
      ['col', ['NL East', 'AL East', 'NL Central', 'NL West']],
      ['kc', ['AL East', 'AL Central', 'AL West', 'NL East']],
      ['sf', ['NL Central', 'NL East', 'NL West', 'AL West']],
    ],
    boards: [['ath', 'cle', 'cws', 'bal'], ['col', 'sd', 'mil', 'stl']],
  },
  nba: {
    teams: [['det', ['det', 'lal', 'chi', 'por']], ['lac', ['lac', 'nyk', 'sac', 'nop']], ['por', ['cle', 'cha', 'hou', 'por']]],
    cities: [
      ['det', ['Detroit', 'Portland', 'Indiana', 'Memphis']],
      ['lac', ['Detroit', 'Indiana', 'Chicago', 'Los Angeles']],
      ['por', ['Miami', 'Houston', 'Portland', 'Atlanta']],
    ],
    divisions: [
      ['det', ['Atlantic', 'Southeast', 'Southwest', 'Central']],
      ['lac', ['Atlantic', 'Pacific', 'Southwest', 'Central']],
      ['por', ['Southwest', 'Pacific', 'Northwest', 'Southeast']],
    ],
    boards: [['atl', 'cha', 'chi', 'bkn'], ['lac', 'por', 'min', 'sas']],
  },
  nhl: {
    teams: [['tor', ['tor', 'utah', 'fla', 'mtl']], ['tb', ['wsh', 'fla', 'tb', 'col']], ['edm', ['nyr', 'utah', 'edm', 'nj']]],
    cities: [
      ['tor', ['San Jose', 'Seattle', 'Carolina', 'Toronto']],
      ['tb', ['Pittsburgh', 'Tampa Bay', 'Minnesota', 'Vancouver']],
      ['edm', ['St. Louis', 'Ottawa', 'Utah', 'Edmonton']],
    ],
    divisions: [
      ['tor', ['Metropolitan', 'Central', 'Atlantic', 'Pacific']],
      ['tb', ['Central', 'Metropolitan', 'Pacific', 'Atlantic']],
      ['edm', ['Atlantic', 'Pacific', 'Central', 'Metropolitan']],
    ],
    boards: [['tb', 'bos', 'det', 'nyi'], ['stl', 'chi', 'edm', 'sea']],
  },
};

for (const league of leagues) test(`${league.id}: a known seed still gives the same runs (shared links keep working)`, () => {
  const pinned = PINNED[league.id];
  assert.ok(pinned, `${league.id} has no pinned run`);
  const first3 = (id) => newRun(findGame(id), league, 'k9f2').questions.slice(0, 3).map((q) => [q.team.id, q.options.map((o) => o.key)]);
  for (const id of ['teams', 'cities', 'divisions']) if (league.games.includes(id)) assert.deepEqual(first3(id), pinned[id], id);
  for (const id of ['stadiums', 'draft']) if (league.games.includes(id)) assert.deepEqual(first3(id), pinned.teams, id);
  if (!league.games.includes('conferences')) return;
  assert.deepEqual(newBoardRun(conferences, league, 'k9f2').boards.map((b) => b.teams.slice(0, 4).map((t) => t.id)), pinned.boards);
});

// End and challenge screens: what they say, decided without the DOM.

test('end headline: challenge first, then the medal ladder; a new best replaces only the low reactions', () => {
  const friend = { score: 10, timeMs: 60_000, seed: 'x' };
  const h = (score, challenge = null, record = false) => headline({ score, timeMs: 50_000 }, 32, challenge, record);
  assert.deepEqual(h(12, friend), { key: 'beat' });
  assert.deepEqual(h(10, friend), { key: 'wonOnTime' });
  assert.deepEqual(h(9, friend), { key: 'almost' });
  assert.deepEqual(h(3, friend, true), { key: 'notThisTime' }, 'a challenge keeps its reaction even on a new best');
  assert.deepEqual(h(9), { key: 'close', medal: 'bronze' });
  assert.deepEqual(h(15), { key: 'good' });
  assert.deepEqual(h(25), { key: 'great' });
  assert.deepEqual(h(6), { key: 'warm' });
  assert.deepEqual(h(2), { key: 'start' });
  assert.deepEqual(h(6, null, true), { key: 'newRecord' });
  assert.deepEqual(h(2, null, true), { key: 'newRecord' });
  assert.deepEqual(h(15, null, true), { key: 'good' }, 'a medal reaction stays; the best shows as a chip');
});

test('again button: plain run, revenge after a loss, again after a win', () => {
  const friend = { score: 10, timeMs: 60_000, seed: 'x' };
  assert.equal(againKind({ score: 3, timeMs: 1 }, null), 'again');
  assert.equal(againKind({ score: 9, timeMs: 1 }, friend), 'rematch');
  assert.equal(againKind({ score: 10, timeMs: 70_000 }, friend), 'rematch', 'a tie lost on time');
  assert.equal(againKind({ score: 11, timeMs: 1 }, friend), 'again');
  for (const strings of [en, pt]) for (const k of ['again', 'rematch']) assert.ok(strings[k], k);
});

test('challenge screen: a perfect score is a time to beat', () => {
  assert.equal(challengeKicker(32, 32), 'timeToBeat');
  assert.equal(challengeKicker(21, 32), 'numberToBeat');
  for (const strings of [en, pt]) for (const k of ['timeToBeat', 'numberToBeat']) assert.ok(strings[k], k);
});

test('every game declares how it is shown with known values only (the screens never test a game id)', () => {
  const allowed = { format: [undefined, 'board', 'finder'], answers: [undefined, 'logos'], labels: [undefined, 'division'], endCard: [undefined, 'context', 'division', 'draft'] };
  for (const game of games) for (const [key, values] of Object.entries(allowed)) assert.ok(values.includes(game[key]), `${game.id}.${key} = ${game[key]}`);
  for (const file of ['play', 'board', 'end', 'challenge', 'home', 'run', 'finder']) {
    const src = readFileSync(new URL(`../js/ui/${file}.js`, import.meta.url), 'utf8');
    assert.doesNotMatch(src, /game\.id ===/, `js/ui/${file}.js tests a game id`);
  }
});

test('every league: a perfect Conferences run places every team', () => {
  for (const league of leagues) {
    for (let n = 1; n <= 20; n++) {
      const run = playPerfect(newBoardRun(conferences, league, seed(n)));
      assert.equal(run.score, league.teams.length, `${league.id} seed ${n}`);
      assert.ok(isPerfect(run));
    }
  }
});

test('every league: its sport has words in both languages, and any game name it overrides exists', () => {
  for (const league of leagues) {
    for (const strings of [en, pt]) {
      const sport = strings.sports[league.sport];
      assert.ok(sport?.headline && sport?.homeTitle, `${league.id}: no sport text for ${league.sport}`);
      for (const key of ['games', 'gameTitles', 'gameDescriptions']) {
        for (const id of Object.keys(strings.leagues?.[league.id]?.[key] ?? {})) assert.ok(findGame(id), `${league.id}: unknown game ${id}`);
      }
    }
  }
});

test('cities: a state that contains the answer city is never a wrong option (Astros: no "Texas")', () => {
  const mlb = leagueOf('mlb');
  const cities = findGame('cities');
  for (let n = 1; n <= 200; n++) {
    const q = newRun(cities, mlb, seed(n)).questions.find((x) => x.team.id === 'hou');
    assert.ok(!q.options.some((o) => o.key === 'Texas'), `seed ${n}`);
  }
});

test('cities: "New York" is never a wrong option for the Nets (Brooklyn), nor "Golden State" for the other Californians', () => {
  const nba = leagueOf('nba');
  for (let n = 1; n <= 200; n++) {
    for (const q of newRun(findGame('cities'), nba, seed(n)).questions) {
      const wrong = { bkn: 'New York', lal: 'Golden State', lac: 'Golden State', sac: 'Golden State' }[q.team.id];
      if (wrong) assert.ok(!q.options.some((o) => o.key === wrong), `seed ${n}: ${q.team.id}`);
    }
  }
});

test('a team can have its own full name, and a Draft line names the team that made the pick', () => {
  const mlb = leagueOf('mlb');
  const ath = mlb.teams.find((t) => t.id === 'ath');
  const mia = mlb.teams.find((t) => t.id === 'mia');
  assert.equal(fullName(ath), 'Athletics');
  assert.equal(ath.location, 'Sacramento', 'Cities still answers Sacramento');
  assert.match(en.draftContext(mia, fullName(mia)), /Florida Marlins\u00a0· 2010/);
  assert.match(pt.draftContext(ath, fullName(ath)), /Oakland Athletics\u00a0· 2024, 4ª escolha geral/);
});
