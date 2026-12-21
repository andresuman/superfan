import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rankTeams, matchPercent, topReasons, profileFor, weightOf, weightsFor, finderHash, parseFinderHash } from '../js/engine/finder.js';
import en from '../i18n/en.js';
import pt from '../i18n/pt.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const data = read('leagues/nfl/finder.json');
const teams = read('leagues/nfl/teams.json');
const teamIds = teams.map((t) => t.id);

// A full set of answers, one per question, in the quiz's order.
const answers = {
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

test('finder data: ten questions, every team scored, words in both languages', () => {
  assert.equal(data.questions.length, 10);
  assert.deepEqual(Object.keys(data.teams).sort(), [...teamIds].sort());
  for (const q of data.questions) {
    assert.ok(q.options.length >= 3, q.id);
    for (const strings of [en, pt]) {
      assert.ok(strings.finder.questions[q.id]?.text, `${q.id}: question text`);
      for (const o of q.options) {
        assert.ok(strings.finder.questions[q.id].options[o.id]?.text, `${q.id}/${o.id}: option text`);
        if (o.reason) assert.ok(strings.finder.questions[q.id].options[o.id].reason, `${q.id}/${o.id}: reason`);
      }
    }
    for (const team of Object.values(data.teams))
      for (const optionId of Object.keys(team.points[q.id] ?? {}))
        assert.ok(q.options.some((o) => o.id === optionId), `${q.id}: points for unknown option ${optionId}`);
  }
  for (const qid of data.profileQuestions)
    for (const o of data.questions.find((q) => q.id === qid).options)
      for (const strings of [en, pt]) assert.ok(strings.finder.profiles[qid][o.id], `profile ${qid}/${o.id}`);
  for (const team of Object.values(data.teams)) {
    assert.ok(team.nickname && /^#[0-9A-Fa-f]{6}$/.test(team.color), 'nickname and card color');
  }
});

test('finder: scores add up and the ranking is complete and ordered', () => {
  const rows = rankTeams(data, teams, answers);
  assert.equal(rows.length, teams.length);
  assert.deepEqual(rows.map((r) => r.team.id).sort(), [...teamIds].sort());
  for (const row of rows) assert.equal(row.score, row.contributions.reduce((s, c) => s + c.points, 0));
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].score >= rows[i].score);
  // The underdog, defense-first, purple answers land on Baltimore.
  assert.equal(rows[0].team.id, 'bal');
});

test('finder: every possible answer set crowns exactly one team', () => {
  // Enumerate a sample across the answer space: the winner is always a real team with a
  // match percent a person would believe.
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

test('finder: reasons are the heaviest answers that explain something', () => {
  const [winner] = rankTeams(data, teams, answers);
  const reasons = topReasons(data, winner);
  assert.equal(reasons.length, 3);
  assert.ok(reasons.every((r) => r.points > 0 && r.question !== 'cores'));
  for (let i = 1; i < reasons.length; i++) assert.ok(reasons[i - 1].points >= reasons[i].points);
});

test('finder: the profile comes from the heaviest profile answer', () => {
  const [winner] = rankTeams(data, teams, answers);
  const profile = profileFor(data, winner);
  assert.ok(data.profileQuestions.includes(profile.question));
  const heaviest = Math.max(
    ...winner.contributions.filter((c) => data.profileQuestions.includes(c.question)).map((c) => c.points),
  );
  assert.equal(profile.points, heaviest);
});

test('finder: weights speak in words, heaviest first', () => {
  assert.equal(weightOf(3), 'strong');
  assert.equal(weightOf(2), 'medium');
  assert.equal(weightOf(1.5), 'medium');
  assert.equal(weightOf(0.5), 'weak');
  assert.equal(weightOf(0), 'none');
  const [winner] = rankTeams(data, teams, answers);
  const weights = weightsFor(winner);
  assert.equal(weights.length, 10);
  for (let i = 1; i < weights.length; i++) assert.ok(weights[i - 1].points >= weights[i].points);
});

test('finder: the challenge hash names a team, anything else is ignored', () => {
  assert.equal(parseFinderHash(finderHash('bal'), teamIds), 'bal');
  assert.equal(parseFinderHash('#t=xxx', teamIds), null);
  assert.equal(parseFinderHash('#c=19.58.k9f2', teamIds), null);
  assert.equal(parseFinderHash('', teamIds), null);
});
