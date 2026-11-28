export function fullName(team) {
  return `${team.location} ${team.name}`;
}

export function contextLine(team) {
  return `${fullName(team)} · ${team.division} · ${team.stadium}, ${team.stadiumCity}, ${team.stadiumState}`;
}
