import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankTeams, matchPercent, topReasons, profileFor, weightOf, weightsFor, finderHash, parseFinderHash } from '../js/engine/finder.js';
import { findGame } from '../js/engine/games.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';

// js/i18n.js reads the device language and sets the page language on import.
Object.defineProperty(globalThis, 'navigator', { value: { language: 'en-US' }, configurable: true });
Object.defineProperty(globalThis, 'document', {
  value: { documentElement: { lang: 'en' } },
  configurable: true,
});
const { finderText } = await import('../js/i18n.js');

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

// Who should you root for? exists in both leagues. The NFL keeps its fanbase nickname line;
// baseball has none, so the MLB data carries no nickname and its strings no fanbase line.
const leagues = [
  { id: 'nfl', fanbase: true },
  { id: 'mlb', fanbase: false },
].map((league) => ({
  ...league,
  data: read(`leagues/${league.id}/finder.json`),
  teams: read(`leagues/${league.id}/teams.json`),
}));

test('finder: the game lists both leagues', () => {
  assert.deepEqual(findGame('find-your-team').leagues, ['nfl', 'mlb']);
});

for (const { id, fanbase, data, teams } of leagues) {
  const teamIds = teams.map((t) => t.id);
  const words = [en, pt].map((strings) => finderText({ id }, strings));

  test(`${id} finder data: ten questions, every team scored, words in both languages`, () => {
    assert.equal(data.questions.length, 10);
    assert.deepEqual(Object.keys(data.teams).sort(), [...teamIds].sort());
    const questionIds = data.questions.map((q) => q.id);
    assert.equal(new Set(questionIds).size, questionIds.length, 'question ids are unique');
    for (const qid of [...data.shuffle, ...data.tiebreak, ...data.profileQuestions])
      assert.ok(questionIds.includes(qid), `unknown question ${qid}`);
    assert.deepEqual([...data.tiebreak].sort(), [...questionIds].sort(), 'tiebreak orders every question');
    for (const q of data.questions) {
      assert.ok(q.options.length >= 3, q.id);
      for (const strings of words) {
        assert.ok(strings.questions[q.id]?.text, `${q.id}: question text`);
        for (const o of q.options) {
          assert.ok(strings.questions[q.id].options[o.id]?.text, `${q.id}/${o.id}: option text`);
          if (o.reason) assert.ok(strings.questions[q.id].options[o.id].reason, `${q.id}/${o.id}: reason`);
        }
      }
      for (const team of Object.values(data.teams))
        for (const [optionId, points] of Object.entries(team.points[q.id] ?? {})) {
          assert.ok(q.options.some((o) => o.id === optionId), `${q.id}: points for unknown option ${optionId}`);
          assert.ok(typeof points === 'number' && points >= 0, `${q.id}/${optionId}: points`);
        }
    }
    for (const qid of data.profileQuestions)
      for (const o of data.questions.find((q) => q.id === qid).options)
        for (const strings of words) assert.ok(strings.profiles[qid][o.id], `profile ${qid}/${o.id}`);
    for (const team of Object.values(data.teams))
      assert.ok(/^#[0-9A-Fa-f]{6}$/.test(team.color), 'card color');
  });

  test(`${id} finder: options shuffle except colors and the fanbase poles`, () => {
    for (const q of data.questions) {
      // The color question keeps its rainbow (swatch) order.
      if (q.options.some((o) => o.swatch)) assert.ok(!data.shuffle.includes(q.id), `${q.id} must not shuffle`);
      // "Either way" is the way out: fixed last, its question never shuffles.
      if (q.options.some((o) => o.id === 'tanto_faz')) {
        assert.equal(q.options.at(-1).id, 'tanto_faz', `${q.id}: either way is last`);
        assert.ok(!data.shuffle.includes(q.id), `${q.id} must not shuffle`);
      }
    }
    // Every other question shuffles, so position never steers the answer.
    for (const q of data.questions)
      if (!q.options.some((o) => o.swatch || o.id === 'tanto_faz'))
        assert.ok(data.shuffle.includes(q.id), `${q.id} shuffles`);
  });

  test(`${id} finder: fanbase nickname ${fanbase ? 'on every team' : 'nowhere'}`, () => {
    for (const team of Object.values(data.teams))
      assert.equal('nickname' in team, fanbase, fanbase ? 'nickname present' : 'no nickname key');
    for (const strings of words)
      assert.equal(typeof strings.fanbase, fanbase ? 'function' : 'undefined');
  });

  test(`${id} finder: every possible answer set crowns exactly one team`, () => {
    // Enumerate a sample across the answer space: the winner is always a real team with a
    // match percent a person would believe. Only the winner gets a percent.
    const optionIds = data.questions.map((q) => q.options.map((o) => o.id));
    let state = 42;
    const next = () => (state = (state * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    for (let n = 0; n < 2000; n++) {
      const sample = Object.fromEntries(data.questions.map((q, i) => [q.id, optionIds[i][Math.floor(next() * optionIds[i].length)]]));
      const [winner] = rankTeams(data, teams, sample);
      assert.ok(teamIds.includes(winner.team.id));
      const pct = matchPercent(winner.score);
      assert.ok(pct >= 55 && pct <= 99, `pct ${pct}`);
    }
  });

  test(`${id} finder: scores add up and the ranking is complete and ordered`, () => {
    const answers = Object.fromEntries(data.questions.map((q) => [q.id, q.options[0].id]));
    const rows = rankTeams(data, teams, answers);
    assert.equal(rows.length, teams.length);
    assert.deepEqual(rows.map((r) => r.team.id).sort(), [...teamIds].sort());
    for (const row of rows) assert.equal(row.score, row.contributions.reduce((s, c) => s + c.points, 0));
    for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].score >= rows[i].score);
    const reasons = topReasons(data, rows[0]);
    assert.ok(reasons.length >= 1 && reasons.length <= 3);
    assert.ok(reasons.every((r) => r.points > 0));
    const profile = profileFor(data, rows[0]);
    assert.ok(data.profileQuestions.includes(profile.question));
    assert.equal(weightsFor(rows[0]).length, 10);
  });
}

test('finder share text names the league, the team and the percent', () => {
  const link = 'https://example.test/team/';
  assert.equal(
    finderText({ id: 'nfl' }, pt).share({ team: 'Baltimore Ravens', pct: 86, link }),
    `Meu match na NFL: Baltimore Ravens, 86%! E o seu?\n${link}`,
  );
  assert.equal(
    finderText({ id: 'nfl' }, en).share({ team: 'Baltimore Ravens', pct: 86, link }),
    `My NFL match: Baltimore Ravens, 86%! And yours?\n${link}`,
  );
  assert.equal(
    finderText({ id: 'mlb' }, pt).share({ team: 'Baltimore Orioles', pct: 86, link }),
    `Meu match na MLB: Baltimore Orioles, 86%! E o seu?\n${link}`,
  );
  assert.equal(
    finderText({ id: 'mlb' }, en).share({ team: 'Baltimore Orioles', pct: 86, link }),
    `My MLB match: Baltimore Orioles, 86%! And yours?\n${link}`,
  );
});

// A full set of NFL answers, one per question, in the quiz's order.
const nflAnswers = {
  jogador: 'defensor',
  identidade: 'azarao',
  torcer: 'fiel',
  cores: 'roxo',
  estilo: 'truncado',
  comida: 'frutos_do_mar',
  tradicao: 'ambiente',
  cidade: 'operaria',
  popularidade: 'fugir',
  musica: 'hiphop',
};

test('nfl finder: the underdog, defense-first, purple answers land on Baltimore', () => {
  const { data, teams } = leagues[0];
  const rows = rankTeams(data, teams, nflAnswers);
  assert.equal(rows[0].team.id, 'bal');
  const reasons = topReasons(data, rows[0]);
  assert.equal(reasons.length, 3);
  assert.ok(reasons.every((r) => r.points > 0 && r.question !== 'cores'));
  for (let i = 1; i < reasons.length; i++) assert.ok(reasons[i - 1].points >= reasons[i].points);
  const profile = profileFor(data, rows[0]);
  const heaviest = Math.max(
    ...rows[0].contributions.filter((c) => data.profileQuestions.includes(c.question)).map((c) => c.points),
  );
  assert.equal(profile.points, heaviest);
});

test('finder: a tie breaks by the tiebreak questions, then by name', () => {
  const mini = {
    questions: [
      { id: 'a', options: [{ id: 'x' }] },
      { id: 'b', options: [{ id: 'y' }] },
    ],
    tiebreak: ['b', 'a'],
    profileQuestions: ['a'],
    teams: {
      one: { points: { a: { x: 3 }, b: { y: 0 } } },
      two: { points: { a: { x: 0 }, b: { y: 3 } } },
      tre: { points: { a: { x: 0 }, b: { y: 3 } } },
    },
  };
  const miniTeams = [
    { id: 'one', location: 'Alpha', name: 'Ones' },
    { id: 'two', location: 'Beta', name: 'Twos' },
    { id: 'tre', location: 'Beta', name: 'Threes' },
  ];
  const rows = rankTeams(mini, miniTeams, { a: 'x', b: 'y' });
  // All score 3; b counts first, so Beta Threes and Beta Twos lead, in name order.
  assert.deepEqual(rows.map((r) => r.team.id), ['tre', 'two', 'one']);
});

test('finder: match percent rescales and caps', () => {
  assert.equal(matchPercent(0), 55);
  assert.equal(matchPercent(12), 85);
  assert.equal(matchPercent(12.5), 86);
  assert.equal(matchPercent(30), 99);
});

test('finder: fit speaks in words, heaviest first', () => {
  assert.equal(weightOf(3), 'strong');
  assert.equal(weightOf(2), 'some');
  assert.equal(weightOf(1.5), 'some');
  assert.equal(weightOf(0.5), 'some');
  assert.equal(weightOf(0), 'none');
  const { data, teams } = leagues[0];
  const [winner] = rankTeams(data, teams, nflAnswers);
  const weights = weightsFor(winner);
  assert.equal(weights.length, 10);
  for (let i = 1; i < weights.length; i++) assert.ok(weights[i - 1].points >= weights[i].points);
});

test('finder: the challenge hash names a team, anything else is ignored', () => {
  for (const { teams } of leagues) {
    const teamIds = teams.map((t) => t.id);
    assert.equal(parseFinderHash(finderHash(teamIds[0]), teamIds), teamIds[0]);
    assert.equal(parseFinderHash('#t=xxx', teamIds), null);
    assert.equal(parseFinderHash('#c=19.58.k9f2', teamIds), null);
    assert.equal(parseFinderHash('', teamIds), null);
  }
});
