export function fullName(team) {
  return `${team.location} ${team.name}`;
}

// The team and where it plays, without the division (when the division is already on screen).
export function placeLine(team) {
  return `${fullName(team)} · ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}

// division: the division as shown to the player (it may be translated); the data's name by default.
export function contextLine(team, division = team.division) {
  return `${fullName(team)} · ${division} · ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}
