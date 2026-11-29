export function fullName(team) {
  return `${team.location} ${team.name}`;
}

// division: the division as shown to the player (it may be translated); the data's name by default.
export function contextLine(team, division = team.division) {
  return `${fullName(team)} · ${division} · ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}
