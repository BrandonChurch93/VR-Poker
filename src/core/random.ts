// One seeded generator with a named stream for each system, so that a new call in one system never
// shifts another (kit/05-ARCHITECTURE.md, Determinism). Whole-number arithmetic only: the same seed
// and stream give the same values on every machine and in every JavaScript engine.
// Nothing in the game calls Math.random; the one outside draw is the night's seed (src/main.ts).

export type StreamState = [number, number, number, number];

export interface Stream {
  /** A number from 0 up to, not including, 1. */
  next(): number;
  /** A whole number from 0 up to, not including, n. */
  int(n: number): number;
  range(low: number, high: number): number;
  pick<T>(items: readonly T[]): T;
  chance(probability: number): boolean;
  /** The four words of state, for saving a night and for tests. */
  save(): StreamState;
  load(state: Readonly<StreamState>): void;
}

export interface Random {
  readonly seed: number;
  /** The stream of that name. Asking twice gives the same stream, which carries on where it was. */
  stream(name: string): Stream;
}

const hash4 = (text: string): StreamState => {
  let h = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const word = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
  return [word(), word(), word(), word()];
};

const makeStream = (seedText: string): Stream => {
  let [a, b, c, d] = hash4(seedText);
  const next = () => {
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 12; i++) next();
  return {
    next,
    int: (n) => Math.floor(next() * n),
    range: (low, high) => low + next() * (high - low),
    pick: (items) => items[Math.floor(next() * items.length)],
    chance: (probability) => next() < probability,
    save: () => [a >>> 0, b >>> 0, c >>> 0, d >>> 0],
    load: (state) => {
      [a, b, c, d] = state;
    },
  };
};

export const createRandom = (seed: number): Random => {
  const streams = new Map<string, Stream>();
  return {
    seed,
    stream(name) {
      let s = streams.get(name);
      if (!s) {
        s = makeStream(`${seed}:${name}`);
        streams.set(name, s);
      }
      return s;
    },
  };
};

/**
 * A number from 0 up to 1 that depends only on the seed and the whole numbers given: no state,
 * so it can be asked for any tick in any order (a frame drawn alone equals the same frame in a run).
 */
export const valueAt = (seed: number, ...at: number[]): number => {
  let h = (seed | 0) ^ 0x9e3779b9;
  for (const v of at) {
    h = Math.imul(h ^ (v | 0), 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
  }
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h ^= h >>> 12;
  return (h >>> 0) / 4294967296;
};
