import { shuffle, sample, seededRandom } from './random.js';

const OPTIONS = 4;

// league: { teams, divisions } as loaded from the league folder. The same seed always gives the same run.
export function newRun(game, league, seed) {
  const rng = seededRandom(seed);
  const pick = game.pickWrong ?? ((pool, team, count) => sample(pool, count, rng));
  const questions = shuffle(league.teams, rng).map((team) => {
    const answer = game.answer(team);
    const wrong = pick(game.wrongOptions(team, league), team, OPTIONS - 1, rng);
    return { team, prompt: game.question(team), answer, options: shuffle([answer, ...wrong], rng) };
  });
  return { gameId: game.id, seed, questions, total: questions.length, index: 0, score: 0, timeMs: 0, missed: null, over: false };
}

export function current(run) {
  return run.over ? null : run.questions[run.index];
}

// elapsedMs: time the question was on screen. Returns the next state; the run is never changed in place.
export function answer(run, key, elapsedMs) {
  if (run.over) return run;
  const question = run.questions[run.index];
  const timeMs = run.timeMs + elapsedMs;
  if (key !== question.answer.key) {
    const picked = question.options.find((o) => o.key === key);
    return { ...run, timeMs, missed: { question, picked }, over: true };
  }
  const index = run.index + 1;
  return { ...run, timeMs, index, score: run.score + 1, over: index === run.questions.length };
}

export function isPerfect(run) {
  return run.over && run.score === run.total;
}
