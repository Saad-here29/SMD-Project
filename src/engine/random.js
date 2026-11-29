/**
 * Turns a number (a "seed") into a repeatable random-number function (mulberry32).
 * The UI creates a fresh seed for each move and puts it in the action, so the
 * reducer stays PURE: same state + same action = same result.
 * @param {number} seed
 * @returns {() => number} function returning numbers in [0, 1)
 */
export function rngFromSeed(seed = 1) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A new random seed (the only place real randomness enters the app). */
export function newSeed() {
  return Math.floor(Math.random() * 4294967296);
}
