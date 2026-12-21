// A team's full name: place and name ("Boston Red Sox"), unless the data gives one (the Athletics, whose official name
// has no place).
export function fullName(team) {
  return team.fullName ?? `${team.location} ${team.name}`;
}

// The team and where it plays, without the division (when the division is already on screen).
// A no-break space before each "·" keeps it at the end of a line, never at the start of the next.
export function placeLine(team) {
  return `${fullName(team)}\u00a0· ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}

// division: the division as shown to the player (it may be translated); the data's name by default.
export function contextLine(team, division = team.division) {
  return `${fullName(team)}\u00a0· ${division}\u00a0· ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}
