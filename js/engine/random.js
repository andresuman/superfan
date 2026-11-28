// rng is injectable so tests can replay a run; it defaults to Math.random.

export function shuffle(items, rng = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function sample(items, count, rng = Math.random) {
  return shuffle(items, rng).slice(0, count);
}
