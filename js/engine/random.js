// Runs are generated from a seed, so a challenge link can replay the exact same run.

export function newSeed() {
  return Math.floor(Math.random() * 36 ** 6).toString(36);
}

// mulberry32: small, fast and good enough for shuffling. The seed is a base-36 string.
export function seededRandom(seed) {
  let state = parseInt(seed, 36) | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(items, rng) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function sample(items, count, rng) {
  return shuffle(items, rng).slice(0, count);
}
