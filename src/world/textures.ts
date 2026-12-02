// The surface layers of the shared materials (kit/03-METHOD.md, The clay and the cloth): each is one square picture
// that repeats without a seam, made here in code from a seed and the recipe in config/look.json (materials.<name>).
// Nothing is read from a file and nothing is shipped. No Math.random, no clock: the same recipe gives the same
// bytes on every machine (integers and plain arithmetic only). The recipe of every layer is in README.md.
//
// A picture holds, for each point: R and G the slope of the height across and down (so a light can read the
// surface), B the height, A the "tone" (how much of the material's second colour shows there).
// No three.js here: a test can make a layer with no browser.

/** One step of a recipe. Sizes are parts of the picture's side, so a recipe does not change with the pixel size. */
export interface LayerStep {
  kind: "noise" | "dots" | "strokes" | "weave" | "stripes" | "planks" | "peel";
  /** How much height this step adds (negative digs in). */
  amount?: number;
  /** How much of the second colour this step shows (0 none). */
  tone?: number;
  /** noise: lattice cells across and down, and how many finer copies are added. */
  cellsU?: number;
  cellsV?: number;
  octaves?: number;
  /** A slow mask over the step: lattice cells, and the band of the mask's value in which the step fades in. Makes a step uneven. */
  maskCells?: number;
  maskLow?: number;
  maskHigh?: number;
  /** dots: cells across (one dot a cell at most), the share of cells that hold a dot, the dot's radius as a part of its cell (from, to). */
  cells?: number;
  share?: number;
  radius?: [number, number];
  /** strokes: how many, their length and width (parts of the side, from, to), and the direction in turns with its spread. */
  count?: number;
  length?: [number, number];
  width?: [number, number];
  turn?: number;
  spread?: number;
  /** weave: threads across and down in one picture, and the pattern. */
  threadsU?: number;
  threadsV?: number;
  pattern?: "plain" | "twill" | "rib" | "satin";
  /** stripes and planks: how many across the picture, and the line's width as a part of the gap. */
  lines?: number;
  lineWidth?: number;
  /** peel: the level of the slow noise above which the top coat is gone. */
  level?: number;
}

export interface LayerRecipe {
  seed: number;
  steps: LayerStep[];
}

export interface Layer {
  px: number;
  /** RGBA, 8 bits: slope across, slope down, height, tone. */
  data: Uint8Array;
  /** What a full slope byte is worth: height units for one whole picture's side. */
  slope: number;
  /** How long the making took is not kept here (no clock in this file); the caller measures it. */
}

const hash = (seed: number, a: number, b: number): number => {
  let h = (seed | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (a | 0), 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h ^ (b | 0), 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
};
const smooth = (t: number) => t * t * (3 - 2 * t);
const step01 = (low: number, high: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - low) / Math.max(1e-9, high - low)));
  return smooth(t);
};
const mod = (i: number, n: number) => ((i % n) + n) % n;

/** Value noise that repeats: u and v from 0 to 1, a lattice of cu by cv cells. 0 to 1. */
const lattice = (seed: number, u: number, v: number, cu: number, cv: number): number => {
  const x = u * cu;
  const y = v * cv;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = smooth(x - x0);
  const fy = smooth(y - y0);
  const a = hash(seed, mod(x0, cu), mod(y0, cv));
  const b = hash(seed, mod(x0 + 1, cu), mod(y0, cv));
  const c = hash(seed, mod(x0, cu), mod(y0 + 1, cv));
  const d = hash(seed, mod(x0 + 1, cu), mod(y0 + 1, cv));
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
};
const fbm = (seed: number, u: number, v: number, cu: number, cv: number, octaves: number): number => {
  let sum = 0;
  let weight = 0;
  let w = 1;
  for (let o = 0; o < octaves; o++) {
    sum += w * lattice(seed + o * 101, u, v, cu << o, cv << o);
    weight += w;
    w *= 0.5;
  }
  return sum / weight;
};

/** Makes one layer. `px` is the picture's side in pixels. */
export const makeLayer = (recipe: LayerRecipe, px: number): Layer => {
  const n = px * px;
  const height = new Float32Array(n);
  const tone = new Float32Array(n);
  const seed = recipe.seed | 0;

  recipe.steps.forEach((s, index) => {
    const sd = seed + (index + 1) * 7919;
    const amount = s.amount ?? 0;
    const toneAmount = s.tone ?? 0;
    const masked = (u: number, v: number) => (s.maskCells ? step01(s.maskLow ?? 0.4, s.maskHigh ?? 0.6, fbm(sd + 17, u, v, s.maskCells, s.maskCells, 2)) : 1);
    /** Adds a soft round mark (a bump, or a pit when the amount is negative) around a point, wrapped. */
    const splat = (cx: number, cy: number, r: number, h: number, t: number) => {
      const rp = Math.max(1, r * px);
      const x0 = Math.floor(cx * px - rp);
      const x1 = Math.ceil(cx * px + rp);
      const y0 = Math.floor(cy * px - rp);
      const y1 = Math.ceil(cy * px + rp);
      for (let y = y0; y <= y1; y++) {
        const dy = (y + 0.5 - cy * px) / rp;
        for (let x = x0; x <= x1; x++) {
          const dx = (x + 0.5 - cx * px) / rp;
          const d2 = dx * dx + dy * dy;
          if (d2 >= 1) continue;
          const f = (1 - d2) * (1 - d2);
          const i = mod(y, px) * px + mod(x, px);
          height[i] += h * f;
          tone[i] += t * f;
        }
      }
    };

    if (s.kind === "noise" || s.kind === "peel") {
      const cu = s.cellsU ?? 8;
      const cv = s.cellsV ?? cu;
      const octaves = s.octaves ?? 3;
      for (let y = 0; y < px; y++) {
        const v = (y + 0.5) / px;
        for (let x = 0; x < px; x++) {
          const u = (x + 0.5) / px;
          const value = fbm(sd, u, v, cu, cv, octaves);
          const i = y * px + x;
          if (s.kind === "noise") {
            const m = masked(u, v);
            height[i] += amount * (value - 0.5) * 2 * m;
            tone[i] += toneAmount * value * m;
          } else {
            // Where the slow noise is above the level the top coat is gone: a sharp, slightly ragged step down.
            const level = s.level ?? 0.62;
            const gone = step01(level, level + 0.015, value + 0.03 * (lattice(sd + 5, u, v, cu * 12, cv * 12) - 0.5));
            height[i] += amount * gone;
            tone[i] += toneAmount * gone;
          }
        }
      }
    } else if (s.kind === "dots") {
      const cells = s.cells ?? 64;
      const share = s.share ?? 1;
      const [r0, r1] = s.radius ?? [0.3, 0.6];
      for (let cy = 0; cy < cells; cy++) {
        for (let cx = 0; cx < cells; cx++) {
          if (hash(sd, cx, cy) >= share) continue;
          const u = (cx + hash(sd + 1, cx, cy)) / cells;
          const v = (cy + hash(sd + 2, cx, cy)) / cells;
          const m = masked(u, v);
          if (m <= 0) continue;
          const r = (r0 + (r1 - r0) * hash(sd + 3, cx, cy)) / cells;
          const strength = (0.5 + 0.5 * hash(sd + 4, cx, cy)) * m;
          splat(u, v, r, amount * strength, toneAmount * strength);
        }
      }
    } else if (s.kind === "strokes") {
      const count = s.count ?? 20;
      const [l0, l1] = s.length ?? [0.1, 0.3];
      const [w0, w1] = s.width ?? [0.004, 0.01];
      for (let k = 0; k < count; k++) {
        const u0 = hash(sd, k, 0);
        const v0 = hash(sd, k, 1);
        const turn = ((s.turn ?? 0) + (hash(sd, k, 2) - 0.5) * (s.spread ?? 1)) * Math.PI * 2;
        const len = l0 + (l1 - l0) * hash(sd, k, 3);
        const w = w0 + (w1 - w0) * hash(sd, k, 4);
        const strength = 0.4 + 0.6 * hash(sd, k, 5);
        const bend = (hash(sd, k, 6) - 0.5) * 0.6;
        const dots = Math.max(2, Math.ceil((len / w) * 2));
        for (let j = 0; j <= dots; j++) {
          const t = j / dots;
          const a = turn + bend * (t - 0.5);
          // A stroke is deepest in its middle and fades at both ends, as a tool drawn through clay does.
          const fade = Math.sin(Math.PI * t);
          // Neighbouring marks of a stroke lie over each other about three deep.
          splat(u0 + Math.cos(a) * len * t, v0 + Math.sin(a) * len * t, w, (amount * strength * fade) / 3, (toneAmount * strength * fade) / 3);
        }
      }
    } else if (s.kind === "weave") {
      const tu = s.threadsU ?? 64;
      const tv = s.threadsV ?? tu;
      const pattern = s.pattern ?? "plain";
      for (let y = 0; y < px; y++) {
        const v = (y + 0.5) / px;
        for (let x = 0; x < px; x++) {
          const u = (x + 0.5) / px;
          const i = y * px + x;
          const a = u * tu;
          const b = v * tv;
          const ia = Math.floor(a);
          const ib = Math.floor(b);
          const fa = a - ia;
          const fb = b - ib;
          // A thread is a round rod: highest along its middle.
          const rodU = Math.sin(Math.PI * fa);
          const rodV = Math.sin(Math.PI * fb);
          let h = 0;
          let t = 0;
          if (pattern === "rib") {
            // Knit ribs run down: rounded columns with small stitches along each.
            h = Math.pow(rodU, 0.6) * (0.75 + 0.25 * Math.sin(Math.PI * 2 * (b + (ia % 2) * 0.5)));
            t = 1 - rodU;
          } else {
            // Over or under: which thread is on top at this crossing.
            const over = pattern === "plain" ? (ia + ib) % 2 === 0 : pattern === "twill" ? mod(ia - ib, 3) !== 0 : mod(ia * 2 + ib, 5) !== 0;
            const along = over ? rodV * (0.6 + 0.4 * Math.sin(Math.PI * fa)) : rodU * (0.6 + 0.4 * Math.sin(Math.PI * fb));
            h = over ? 0.55 + 0.45 * along : 0.45 * along;
            t = over ? 0 : 1;
            // No two threads are quite alike.
            h *= 0.85 + 0.3 * hash(sd, over ? ia : -1 - ib, 9);
          }
          height[i] += amount * h;
          tone[i] += toneAmount * t;
        }
      }
    } else if (s.kind === "stripes" || s.kind === "planks") {
      const lines = s.lines ?? 8;
      const lw = s.lineWidth ?? 0.08;
      for (let y = 0; y < px; y++) {
        const v = (y + 0.5) / px;
        for (let x = 0; x < px; x++) {
          const u = (x + 0.5) / px;
          const i = y * px + x;
          if (s.kind === "stripes") {
            // Thin lines that run down the picture, each a little uneven in place and strength.
            const wob = (lattice(sd, u, v, lines, 6) - 0.5) * 0.12;
            const a = u * lines + wob;
            const f = Math.abs(a - Math.floor(a) - 0.5) * 2;
            const on = 1 - step01(lw * 0.5, lw, f);
            const k = on * (0.65 + 0.35 * lattice(sd + 3, u, v, lines * 2, 24));
            height[i] += amount * k;
            tone[i] += toneAmount * k;
          } else {
            // Boards that run across the picture: a dark gap between two, and each board its own shade.
            const b = v * lines;
            const ib = Math.floor(b);
            const f = Math.abs(b - ib - 0.5) * 2;
            const gap = step01(1 - lw, 1, f);
            const shade = hash(sd, ib, 0);
            height[i] += amount * gap;
            tone[i] += toneAmount * (gap + (1 - gap) * 0.35 * shade);
          }
        }
      }
    }
  });

  // The slopes, wrapped at the edges, for one whole side of the picture.
  const gu = new Float32Array(n);
  const gv = new Float32Array(n);
  let top = 1e-6;
  let low = Infinity;
  let high = -Infinity;
  for (let y = 0; y < px; y++) {
    for (let x = 0; x < px; x++) {
      const i = y * px + x;
      gu[i] = (height[y * px + mod(x + 1, px)] - height[y * px + mod(x - 1, px)]) * 0.5 * px;
      gv[i] = (height[mod(y + 1, px) * px + x] - height[mod(y - 1, px) * px + x]) * 0.5 * px;
      top = Math.max(top, Math.abs(gu[i]), Math.abs(gv[i]));
      low = Math.min(low, height[i]);
      high = Math.max(high, height[i]);
    }
  }
  // A few very steep points must not flatten all the others: the byte's range is half of the steepest.
  const slope = top * 0.5;
  const span = Math.max(1e-6, high - low);
  const data = new Uint8Array(n * 4);
  const byte = (v: number) => Math.min(255, Math.max(0, Math.round(v * 255)));
  for (let i = 0; i < n; i++) {
    data[i * 4] = byte(0.5 + (0.5 * gu[i]) / slope);
    data[i * 4 + 1] = byte(0.5 + (0.5 * gv[i]) / slope);
    data[i * 4 + 2] = byte((height[i] - low) / span);
    data[i * 4 + 3] = byte(tone[i]);
  }
  return { px, data, slope: slope / span };
};
