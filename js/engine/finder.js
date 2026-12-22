// Find your team: a personality quiz. The league's finder.json declares the questions, the options
// and, per team, the points each answer is worth; this engine only adds them up. Pure functions,
// no DOM and no words: the screens read the text from i18n by question and option id.

// The points one answer is worth to one team. A missing cell is worth nothing.
function pointsFor(data, teamId, questionId, optionId) {
  return data.teams[teamId]?.points[questionId]?.[optionId] ?? 0;
}

// Every team's score for a set of answers ({ questionId: optionId }), best first. A tie at the top
// is settled by who scored more on the tiebreak questions, in order, then by team name, so the
// result never depends on the order of the data file.
export function rankTeams(data, teams, answers) {
  const rows = teams.map((team) => {
    const contributions = data.questions.map((q) => ({
      question: q.id,
      option: answers[q.id],
      points: pointsFor(data, team.id, q.id, answers[q.id]),
    }));
    return { team, contributions, score: contributions.reduce((sum, c) => sum + c.points, 0) };
  });
  const byQuestion = (row, questionId) => row.contributions.find((c) => c.question === questionId).points;
  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    for (const questionId of data.tiebreak) {
      const diff = byQuestion(b, questionId) - byQuestion(a, questionId);
      if (diff) return diff;
    }
    const nameA = `${a.team.location} ${a.team.name}`;
    const nameB = `${b.team.location} ${b.team.name}`;
    return nameA < nameB ? -1 : 1;
  });
  return rows;
}

// The most points a team can get: its best answer to every question.
export function maxScore(data, teamId) {
  return data.questions.reduce((sum, q) => sum + Math.max(...q.options.map((o) => pointsFor(data, teamId, q.id, o.id))), 0);
}

// The match shown on the result card: how close the answers are to the winner's ideal fan, on a friendly scale from 60
// to 99. Measured against the team's own maximum, so it means the same in every league, whatever its points add up to.
export function matchPercent(data, row) {
  return Math.round(60 + (39 * row.score) / maxScore(data, row.team.id));
}

// The three answers that counted most for the winner, among the options that carry a reason
// (a color, or "doesn't matter", explains nothing). Ties keep the question order.
export function topReasons(data, row) {
  const withReason = new Set(
    data.questions.flatMap((q) => q.options.filter((o) => o.reason).map((o) => `${q.id}:${o.id}`)),
  );
  return row.contributions
    .filter((c) => c.points > 0 && withReason.has(`${c.question}:${c.option}`))
    .sort((a, b) => b.points - a.points)
    .slice(0, 3);
}

// The fan profile comes from the answer that counted most among the profile questions;
// a tie keeps the profile questions' own order.
export function profileFor(data, row) {
  let best = null;
  for (const questionId of data.profileQuestions) {
    const c = row.contributions.find((x) => x.question === questionId);
    if (!best || c.points > best.points) best = c;
  }
  return best;
}

// How an answer fit the winner, in words instead of numbers: 'strong', 'some' or 'none'.
// Medium and weak share 'some': the distinction is internal scoring detail, not a decision
// the player makes, and grouping keeps the explanation honest about its own precision.
export function weightOf(points) {
  if (points >= 3) return 'strong';
  if (points > 0) return 'some';
  return 'none';
}

// Every answer with its weight for the winner, heaviest first; ties keep the question order.
export function weightsFor(row) {
  return [...row.contributions].sort((a, b) => b.points - a.points);
}
