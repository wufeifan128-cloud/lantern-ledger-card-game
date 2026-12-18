// Deterministic seeded randomness: the same seed always deals the same duel,
// which is what makes the ?shot= screenshots reproducible.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleInPlace(rng, list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

export function pickOne(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function pickDistinct(rng, list, count) {
  const pool = shuffleInPlace(rng, list.slice());
  return pool.slice(0, Math.min(count, pool.length));
}
