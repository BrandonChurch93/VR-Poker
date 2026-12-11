// The dark through the twin rows' own line, read on the page (rulings B6038, 3 and 4).
//
// The approved pictures show, through each of the cuff's twin stitch rows, a dark run of cloth under and beside the
// thread. MEASURED Dec 10, 2026 on /tmp copies of H3 (two cuffs), H4 and H5 by one tool
// (pipeline/look/bench/hands_tools/thread_read/cloth_rows.py, with the thread left out of the cloth): the lowest line
// of cloth by a row reads 0.59 to 0.81 of the cloth of the box about the rows, within 2 px of the row's own line; the
// run of lines through it under 0.95 is 0.017 to 0.038 of the sleeve's width long; the cloth of the span about the
// two rows reads 0.903 to 0.952 of the box's. Each bar is the least and the greatest the tool reads on those four
// cuffs. The page as it stood (ad2d9f1e): lowest 0.90 to 0.95, 1 to 5 px off the row, the run 0 to 0.013, the span
// 0.992 to 1.004, on both tiers.
//
// What is drawn: the scripted hands of seed 1987, the take of preset hand.whole, frame 400 from the eyes, at 2720 by
// 1530, once a tier. The hem's lines below are pinned for that frame and size (a sleeve's width W is 225 px there).
//
// What is read on each cuff, as cloth_rows.py reads it:
//   1. Of the hem's pinned line, the part PART of its length. Every px within 0.30 W of it takes its distance square
//      off the line, counted in whole px lines. The seen edge is the line where the three lines above stand most over
//      the three below in luma.
//   2. The twin rows are the two highest peaks of red less blue by line between 0.02 and 0.24 W in from the seen
//      edge, no nearer each other than 0.04 W.
//   3. The box runs from 0.031 W before the first row to 0.070 W past the second; the span 0.020 W either side.
//   4. A px is thread when its red less blue lies over the half way between the box's cloth (the median of all its
//      px) and the box's thread (the median of its 3 in 100 px highest in red less blue). The cloth is the rest.
//   5. Every number is a mean luma of cloth over the mean luma of the box's cloth.
//
// This file opens a page and draws, so it is named in the `browser` list of vite.config.ts. Its limits are its own:
// film's still alone takes near 3 minutes at this size.
import { describe, expect, it } from "vitest";
import { inflateSync } from "node:zlib";
import { openPage, pngOf } from "../tools/lib/page.mjs";

type Picture = { width: number; height: number; rgb: Uint8Array };

const decodePng = (buf: Buffer): Picture => {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8, width = 0, height = 0, colourType = 6, depth = 8;
  const idat: Buffer[] = [];
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.subarray(off + 4, off + 8).toString("ascii");
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8]!;
      colourType = data[9]!;
      if (data[12] !== 0) throw new Error("an interlaced PNG is not read");
    } else if (type === "IDAT") idat.push(data);
    else if (type === "IEND") break;
    off += 12 + len;
  }
  const bpp = colourType === 6 ? 4 : colourType === 2 ? 3 : 0;
  if (bpp === 0 || depth !== 8) throw new Error(`PNG colour type ${colourType}, depth ${depth} is not read`);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const rows = new Uint8Array(height * stride);
  const paeth = (a: number, b: number, c: number) => {
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const at = y * stride;
    const from = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const v = raw[from + x]!;
      const a = x >= bpp ? rows[at + x - bpp]! : 0;
      const b = y > 0 ? rows[at - stride + x]! : 0;
      const c = x >= bpp && y > 0 ? rows[at - stride + x - bpp]! : 0;
      rows[at + x] = filter === 1 ? (v + a) & 255 : filter === 2 ? (v + b) & 255 : filter === 3 ? (v + ((a + b) >> 1)) & 255 : filter === 4 ? (v + paeth(a, b, c)) & 255 : v;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) for (let k = 0; k < 3; k++) rgb[i * 3 + k] = rows[i * bpp + k]!;
  return { width, height, rgb };
};

const W = 225;
const HEM: Record<"right" | "left", { line: [number, number][]; part: [number, number] }> = {
  right: {
    line: [[1603, 1228.0], [1630, 1207.0], [1657, 1195.0], [1684, 1181.0], [1712, 1177.0], [1739, 1178.0], [1766, 1178.0], [1793, 1186.5]],
    part: [0.61, 0.86],
  },
  left: {
    line: [[923, 1188.0], [950, 1173.5], [978, 1167.0], [1005, 1169.0], [1033, 1179.5], [1060, 1188.0], [1088, 1204.0], [1115, 1229.5]],
    part: [0.60, 0.85],
  },
};
// The copies' least and greatest (see the head of this file).
const LOWEST = { least: 0.59, most: 0.81 };
const OFF_ROW_PX = 2;
const RUN_UNDER = 0.95;
const RUN_W = { least: 0.017, most: 0.038 };
const SPAN_OVER_BOX = { least: 0.903, most: 0.952 };
const NEAR_ROW_W = 0.03;

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b), n = s.length;
  return n % 2 === 1 ? s[(n - 1) / 2]! : (s[n / 2 - 1]! + s[n / 2]!) / 2;
};
const quantile = (v: number[], q: number) => {
  const s = [...v].sort((a, b) => a - b), at = (s.length - 1) * q, lo = Math.floor(at), hi = Math.min(lo + 1, s.length - 1);
  return s[lo]! + (s[hi]! - s[lo]!) * (at - lo);
};

type RowRead = { at: number; lowest: number; off: number; runW: number };
type CuffRead = { edge: number; rows: [RowRead, RowRead]; spanOverBox: number; boxPx: number };

const readCuff = (pic: Picture, side: "right" | "left"): CuffRead => {
  const { line: P, part } = HEM[side];
  const seg = P.slice(1).map((p, i) => [p[0] - P[i]![0], p[1] - P[i]![1]] as [number, number]);
  const len = seg.map((s) => Math.hypot(s[0], s[1]));
  const cum = [0];
  for (const l of len) cum.push(cum[cum.length - 1]! + l);
  const whole = cum[cum.length - 1]!;
  const reach = Math.floor(0.3 * W) + 20;
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  const x0 = Math.max(Math.floor(Math.min(...xs)) - reach, 0), x1 = Math.min(Math.floor(Math.max(...xs)) + reach, pic.width);
  const y0 = Math.max(Math.floor(Math.min(...ys)) - reach, 0), y1 = Math.min(Math.floor(Math.max(...ys)) + reach, pic.height);
  // the px of the part: its signed distance off the line, its luma, its red less blue, its colour
  const dist: number[] = [], luma: number[] = [], rb: number[] = [], col: [number, number, number][] = [];
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      let best = 1e9, d = 0, along = 0;
      for (let i = 0; i < seg.length; i++) {
        const [ax, ay] = P[i]!, [dx, dy] = seg[i]!;
        const t = Math.min(Math.max(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0), 1);
        const far = Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
        if (far < best) {
          best = far;
          d = far * Math.sign((x - ax) * dy - (y - ay) * dx);
          along = cum[i]! + t * len[i]!;
        }
      }
      if (Math.abs(d) > 0.3 * W + 21) continue;
      const al = along / whole;
      if (!(al > part[0] && al < part[1])) continue;
      const at = (y * pic.width + x) * 3, r = pic.rgb[at]!, g = pic.rgb[at + 1]!, b = pic.rgb[at + 2]!;
      dist.push(d);
      luma.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
      rb.push(r - b);
      col.push([r, g, b]);
    }
  }
  const lineOf = (d: number) => Math.floor(d + 0.5);
  const byLine = (v: number[], from: number, to: number, off = 0) => {
    const sum = new Array<number>(to - from).fill(0), n = new Array<number>(to - from).fill(0);
    for (let i = 0; i < dist.length; i++) {
      const k = lineOf(dist[i]! - off) - from;
      if (k >= 0 && k < sum.length) { sum[k]! += v[i]!; n[k]!++; }
    }
    return sum.map((s, k) => (n[k]! > 0 ? s / n[k]! : NaN));
  };
  // the seen edge
  const pl = byLine(luma, -20, 21);
  let edge = 0, step = -Infinity;
  for (let k = 3; k < pl.length - 4; k++) {
    const s = mean(pl.slice(k + 1, k + 4)) - mean(pl.slice(k - 3, k));
    if (s >= step) { step = s; edge = k - 20; }
  }
  // the twin rows
  const base = edge + Math.floor(0.02 * W);
  const pr = byLine(rb, base, edge + Math.floor(0.24 * W) + 1);
  const peaks: number[] = [];
  for (let k = 1; k < pr.length - 1; k++) if (pr[k]! >= pr[k - 1]! && pr[k]! > pr[k + 1]!) peaks.push(k);
  peaks.sort((a, b) => pr[b]! - pr[a]! || a - b);
  const first = peaks[0]!;
  const second = peaks.slice(1).find((k) => Math.abs(k - first) >= 0.04 * W);
  if (first === undefined || second === undefined) throw new Error(`${side}: two rows are not found`);
  const [r1, r2] = [first, second].sort((a, b) => a - b).map((k) => k + base - edge) as [number, number];
  // the box, the span, the thread
  const d = dist.map((v) => v - edge);
  const inBox = d.map((v) => v >= r1 - 0.031 * W && v <= r2 + 0.07 * W);
  const inSpan = d.map((v) => v >= r1 - 0.02 * W && v <= r2 + 0.02 * W);
  const boxAt = d.map((_, i) => i).filter((i) => inBox[i]);
  const medianColour = (at: number[]) => [0, 1, 2].map((c) => median(at.map((i) => col[i]![c]!)));
  const cloth = medianColour(boxAt);
  const top = quantile(boxAt.map((i) => rb[i]!), 0.97);
  const thread = medianColour(boxAt.filter((i) => rb[i]! >= top));
  const cut = (cloth[0]! - cloth[2]! + (thread[0]! - thread[2]!)) / 2;
  const isThread = rb.map((v) => v >= cut);
  const ref = mean(boxAt.filter((i) => !isThread[i]).map((i) => luma[i]!));
  const spanOverBox = mean(d.map((_, i) => i).filter((i) => inSpan[i] && !isThread[i]).map((i) => luma[i]!)) / ref;
  // line by line from the seen edge inward: the cloth over the box's cloth
  const last = Math.floor(r2 + 0.07 * W);
  const sum = new Array<number>(last + 1).fill(0), n = new Array<number>(last + 1).fill(0), all = new Array<number>(last + 1).fill(0);
  for (let i = 0; i < d.length; i++) {
    const k = lineOf(d[i]!);
    if (k < 0 || k > last) continue;
    all[k]!++;
    if (!isThread[i]) { sum[k]! += luma[i]!; n[k]!++; }
  }
  // to three places, as the tool prints them and as the copies' bars were read
  const v = sum.map((s, k) => (n[k]! > 0 && n[k]! >= 0.1 * all[k]! ? Math.round((s / n[k]! / ref) * 1000) / 1000 : NaN));
  const rowRead = (rk: number): RowRead => {
    let lo = -1;
    for (let k = 0; k <= last; k++) if (Math.abs(k - rk) <= NEAR_ROW_W * W && !Number.isNaN(v[k]!) && (lo < 0 || v[k]! < v[lo]!)) lo = k;
    let a = lo, b = lo;
    while (a - 1 >= 0 && v[a - 1]! < RUN_UNDER) a--;
    while (b + 1 <= last && v[b + 1]! < RUN_UNDER) b++;
    return { at: rk, lowest: v[lo]!, off: lo - rk, runW: v[lo]! < RUN_UNDER ? (b - a + 1) / W : 0 };
  };
  return { edge, rows: [rowRead(r1), rowRead(r2)], spanOverBox, boxPx: boxAt.length };
};

type Tier = "rough" | "film";
const drawn = new Map<Tier, Promise<Record<"right" | "left", CuffRead>>>();
const readOf = (tier: Tier) => {
  let p = drawn.get(tier);
  if (!p) {
    p = (async () => {
      const { page, close } = await openPage({ width: 2720, height: 1530, tier, seed: 1987, query: { preset: "hand.whole" } });
      try {
        const url = (await page.evaluate(async () => {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const api = (window as any).vrPoker;
          const take = await api.makeTake({ preset: "hand.whole", seed: 1987, ticks: 1700 });
          await api.loadTake(take.text);
          return api.still("eyes", 400);
        })) as string;
        const pic = decodePng(pngOf(url));
        const read = { right: readCuff(pic, "right"), left: readCuff(pic, "left") };
        for (const side of ["right", "left"] as const) {
          const c = read[side];
          console.log(
            `[the dark through the rows' line] ${tier}, ${side}: edge ${c.edge}, box ${c.boxPx} px, span over box ${c.spanOverBox.toFixed(3)}; ` +
              c.rows.map((r) => `row at ${r.at} px: lowest ${r.lowest.toFixed(3)} at ${r.off >= 0 ? "+" : ""}${r.off} px, under ${RUN_UNDER} over ${r.runW.toFixed(3)} W`).join("; "),
          );
        }
        return read;
      } finally {
        await close();
      }
    })();
    drawn.set(tier, p);
  }
  return p;
};

describe("the dark through the twin rows' own line lies as the approved pictures have it (rulings B6038, 3 and 4)", () => {
  for (const tier of ["rough", "film"] as const) {
    // Ruling B6060 (4): the film row's own limit is 360 s, not 240 s. MEASURED on the builder's machine (4 cores, no GPU): one
    // film still at 2720 by 1530 draws in 2 min 52 s by itself, and this row's one draw with its load and 1,700 ticks took
    // 200.7 s. The row holds one draw already, so it cannot be split; a row lost to time would read red for no cause in the
    // picture. Rough stays at 180 s. No standing row's limit is touched by this.
    const limit = tier === "film" ? 360_000 : 180_000;
    const each = async () => {
      const read = await readOf(tier);
      return (["right", "left"] as const).flatMap((side) => read[side].rows.map((row, i) => ({ name: `${tier}, ${side}, row ${i + 1}`, row })));
    };
    it(`(RF1) ${tier}: by each twin row the lowest line of cloth reads ${LOWEST.least} to ${LOWEST.most} of the box's cloth`, async () => {
      for (const { name, row } of await each()) {
        expect(row.lowest, `${name}: lowest ${row.lowest.toFixed(3)}`).toBeGreaterThanOrEqual(LOWEST.least);
        expect(row.lowest, `${name}: lowest ${row.lowest.toFixed(3)}`).toBeLessThanOrEqual(LOWEST.most);
      }
    }, limit);
    it(`(RF2) ${tier}: that lowest line lies within ${OFF_ROW_PX} px of the row's own line`, async () => {
      for (const { name, row } of await each()) expect(Math.abs(row.off), `${name}: ${row.off} px off the row`).toBeLessThanOrEqual(OFF_ROW_PX);
    }, limit);
    it(`(RF3) ${tier}: the run of lines through it under ${RUN_UNDER} is ${RUN_W.least} to ${RUN_W.most} of the sleeve's width long`, async () => {
      for (const { name, row } of await each()) {
        expect(row.runW, `${name}: the run ${row.runW.toFixed(3)} W`).toBeGreaterThanOrEqual(RUN_W.least);
        expect(row.runW, `${name}: the run ${row.runW.toFixed(3)} W`).toBeLessThanOrEqual(RUN_W.most);
      }
    }, limit);
    it(`(RF4) ${tier}: the cloth of the span about the two rows reads ${SPAN_OVER_BOX.least} to ${SPAN_OVER_BOX.most} of the box's`, async () => {
      const read = await readOf(tier);
      for (const side of ["right", "left"] as const) {
        const v = read[side].spanOverBox;
        expect(v, `${tier}, ${side}: span over box ${v.toFixed(3)}`).toBeGreaterThanOrEqual(SPAN_OVER_BOX.least);
        expect(v, `${tier}, ${side}: span over box ${v.toFixed(3)}`).toBeLessThanOrEqual(SPAN_OVER_BOX.most);
      }
    }, limit);
  }
});
