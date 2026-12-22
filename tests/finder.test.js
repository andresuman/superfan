import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { seededRandom } from '../js/engine/random.js';
import { rankTeams, matchPercent, maxScore, topReasons, profileFor, weightOf, weightsFor } from '../js/engine/finder.js';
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

// Which team fits you?, league by league. The NFL keeps its fanbase nickname line;
// the other leagues have none, so their data carries no nickname and their strings no fanbase line.
// biggest: the largest fanbases in Brazil (football: the league's own Brazilian survey) or, where no
// Brazilian ranking exists (baseball), worldwide; in basketball and hockey, the owner's pick. DESIGN asks them to win at least an even share.
const leagues = [
  { id: 'nfl', fanbase: true, biggest: ['gb', 'sf', 'ne', 'kc'] },
  { id: 'mlb', fanbase: false, biggest: ['chc', 'lad', 'bos', 'nyy'] },
  { id: 'nba', fanbase: false, biggest: ['lal', 'chi', 'gsw', 'bos'] },
  { id: 'nhl', fanbase: false, biggest: ['nyr', 'bos', 'chi', 'tor'] },
].map((league) => ({
  ...league,
  data: read(`leagues/${league.id}/finder.json`),
  teams: read(`leagues/${league.id}/teams.json`),
}));

test('finder: every league that has it is tested here', () => {
  const withFinder = readdirSync(new URL('../leagues/', import.meta.url), { withFileTypes: true })
    .filter((d) => d.isDirectory() && read(`leagues/${d.name}/league.json`).games.includes('find-your-team'));
  assert.deepEqual(withFinder.map((d) => d.name).sort(), leagues.map((l) => l.id).sort());
});

for (const { id, fanbase, biggest, data, teams } of leagues) {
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
      if (q.options.some((o) => o.id === 'either')) {
        assert.equal(q.options.at(-1).id, 'either', `${q.id}: either way is last`);
        assert.ok(!data.shuffle.includes(q.id), `${q.id} must not shuffle`);
      }
    }
    // Every other question shuffles, so position never steers the answer.
    for (const q of data.questions)
      if (!q.options.some((o) => o.swatch || o.id === 'either'))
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
      const pct = matchPercent(data, winner);
      assert.ok(pct >= 60 && pct <= 99, `pct ${pct}`);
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

  test(`${id} finder: a color weighs at most a medium fit`, () => {
    for (const [teamId, { points }] of Object.entries(data.teams))
      for (const [option, value] of Object.entries(points.colors ?? {})) assert.ok(value <= 2, `${teamId} ${option} ${value}`);
  });

  test(`${id} finder: answering as a team's fan lands on that team`, () => {
    // The fan's answers: on each question, the option that gives the team the most points.
    for (const team of teams) {
      const points = data.teams[team.id].points;
      const answers = Object.fromEntries(
        data.questions.map((q) => {
          const best = q.options.reduce((a, b) => ((points[q.id]?.[b.id] ?? 0) > (points[q.id]?.[a.id] ?? 0) ? b : a));
          return [q.id, best.id];
        }),
      );
      assert.equal(rankTeams(data, teams, answers)[0].team.id, team.id, team.id);
    }
  });

  test(`${id} finder: the biggest fanbases win at least an even share of all answer sets`, () => {
    // Every answer combination, scored incrementally with rankTeams' own order (score, the
    // tiebreak questions, then name); a sample is checked against rankTeams itself.
    const questions = data.questions;
    const table = questions.map((q) => q.options.map((o) => teams.map((t) => data.teams[t.id].points[q.id]?.[o.id] ?? 0)));
    const tiebreak = data.tiebreak.map((qid) => questions.findIndex((q) => q.id === qid));
    const names = teams.map((t) => `${t.location} ${t.name}`);
    const score = new Float64Array(teams.length);
    const byQuestion = questions.map(() => new Float64Array(teams.length));
    const wins = new Array(teams.length).fill(0);
    const better = (a, b) => {
      if (score[a] !== score[b]) return score[a] > score[b];
      for (const k of tiebreak) if (byQuestion[k][a] !== byQuestion[k][b]) return byQuestion[k][a] > byQuestion[k][b];
      return names[a] < names[b];
    };
    const picked = [];
    let total = 0;
    const walk = (k) => {
      if (k === questions.length) {
        let best = 0;
        for (let i = 1; i < teams.length; i++) if (better(i, best)) best = i;
        wins[best]++;
        if (total++ % 99991 === 0) {
          const answers = Object.fromEntries(questions.map((q, j) => [q.id, q.options[picked[j]].id]));
          assert.equal(rankTeams(data, teams, answers)[0].team.id, teams[best].id);
        }
        return;
      }
      table[k].forEach((row, o) => {
        picked[k] = o;
        for (let i = 0; i < teams.length; i++) {
          score[i] += row[i];
          byQuestion[k][i] = row[i];
        }
        walk(k + 1);
        for (let i = 0; i < teams.length; i++) score[i] -= row[i];
      });
    };
    walk(0);
    assert.equal(total, questions.reduce((n, q) => n * q.options.length, 1));
    for (const teamId of biggest) {
      const share = wins[teamIds.indexOf(teamId)] / total;
      assert.ok(share >= 1 / teams.length, `${teamId} ${(100 * share).toFixed(1)}%`);
    }
  });
}

test('finder share text names the team and the percent, never a league', () => {
  for (const league of leagues) {
    const team = { nfl: 'Baltimore Ravens', mlb: 'Baltimore Orioles', nba: 'Chicago Bulls', nhl: 'Boston Bruins' }[league.id];
    for (const lang of [pt, en]) {
      const sentence = finderText(league, lang).share({ team, pct: 86 });
      assert.ok(sentence.includes(`${team}, 86%`), sentence);
      assert.ok(!/\bNFL\b|\bMLB\b|\bNBA\b|\bNHL\b|Super Bowl|World Series/.test(sentence.replace(team, '')), sentence);
    }
  }
  assert.equal(finderText({ id: 'nfl' }, pt).share({ team: 'Baltimore Ravens', pct: 86 }), 'Meu match no Superfan: Baltimore Ravens, 86%! E o seu?');
  assert.equal(finderText({ id: 'mlb' }, en).share({ team: 'Baltimore Orioles', pct: 86 }), 'My Superfan match: Baltimore Orioles, 86%! And yours?');
});

// A full set of NFL answers, one per question, in the quiz's order.
const nflAnswers = {
  player: 'wall',
  identity: 'underdog',
  rooting: 'loyal',
  colors: 'purple',
  style: 'defense',
  food: 'seafood',
  mascot: 'hunter',
  city: 'working',
  popularity: 'hidden_gem',
  music: 'hip_hop',
};

test('nfl finder: the underdog, defense-first, purple answers land on Baltimore', () => {
  const { data, teams } = leagues[0];
  const rows = rankTeams(data, teams, nflAnswers);
  assert.equal(rows[0].team.id, 'bal');
  const reasons = topReasons(data, rows[0]);
  assert.equal(reasons.length, 3);
  assert.ok(reasons.every((r) => r.points > 0 && r.question !== 'colors'));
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

test('finder: match percent is the share of the team\'s own maximum, from 60 to 99', () => {
  const data = {
    questions: [{ id: 'a', options: [{ id: 'x' }, { id: 'y' }] }, { id: 'b', options: [{ id: 'x' }, { id: 'y' }] }],
    teams: { t: { points: { a: { x: 3, y: 1 }, b: { y: 1 } } } },
  };
  const pct = (score) => matchPercent(data, { team: { id: 't' }, score });
  assert.equal(maxScore(data, 't'), 4);
  assert.deepEqual([0, 2, 3, 4].map(pct), [60, 80, 89, 99]);
});

test('finder: the percent reads the same in every league, and 99% is rare', () => {
  const random = seededRandom('k9f2');
  const medians = [];
  for (const { id, data, teams } of leagues) {
    const pcts = Array.from({ length: 5000 }, () => {
      const answers = Object.fromEntries(data.questions.map((q) => [q.id, q.options[Math.floor(random() * q.options.length)].id]));
      return matchPercent(data, rankTeams(data, teams, answers)[0]);
    }).sort((a, b) => a - b);
    medians.push(pcts[2500]);
    assert.ok(pcts.filter((p) => p === 99).length <= 5, `${id}: 99% is not rare`);
    for (const team of teams) assert.equal(matchPercent(data, { team, score: maxScore(data, team.id) }), 99, `${id} ${team.id}: its ideal fan`);
  }
  assert.ok(Math.max(...medians) - Math.min(...medians) <= 3, `medians ${medians}`);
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

test('the same answer carries the same emoji in every league', () => {
  const emojis = {};
  for (const { id, data } of leagues) {
    for (const q of data.questions)
      for (const o of q.options) {
        const { text } = finderText({ id }, pt).questions[q.id].options[o.id];
        assert.equal(o.emoji, (emojis[text] ??= o.emoji), `${id}: ${text}`);
      }
  }
});
