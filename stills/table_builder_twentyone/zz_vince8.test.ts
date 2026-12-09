// PROBE, never committed (taken out again): the lead's B4843 (2). Vince's corner (and Sal's, ZZ_SEAT=Sal) with the
// keys moved by ZZ_KEYS=<deg>:<mm> (0:0 = not moved): every free place of the man's two piles inside 0.40 of a
// breadth and 20 degrees, from T's own places of the two piles (written here; the tree's layout.ts may hold
// parted places); the place by the first builder's rule (least turn, then least move) and by the rule with
// the lead's clause before it (among the places with 3 mm of room or more, least turn then least move; if
// none, the most room). Room = the second pile's least clear distance from every other thing, his own first
// pile with them, by either outline. What follows down to the candidates is zz_vince7 as it was.
// ZZ_SEAT=Vince ZZ_KEYS=125:15 ZZ_AUD=/home/user/prints/audit.outlines.26d2d379.json NO_COLOR=1 npx vitest run --project unit tests/zz_vince8.test.ts
// PROBE, never committed (taken out again): the lead's B4819 (3), ONE print, no code changed, nothing moved.
// The keys moved in 1 mm steps to 15 mm along the 72 directions of B4796 (6)'s print (5 deg apart; 0 = +x,
// 90 = +z, the player's side); for each move the count of free places of Vince's two piles inside 0.40 of a
// breadth and 20 degrees, and the clear distance of his second pile from all else. Then the nights of seeds
// 2, 1987, 5 and 9 played with the keys moved IN THE WORLD by the probe (no file changed), and the keys' move
// in px from the seat. What follows down to the candidates is B4796 (6)'s probe zz_vince6 as it was.
// ZZ_AUD=/home/user/prints/audit.outlines.26d2d379.json ZZ_TICKS=14000 NO_COLOR=1 npx vitest run --project unit tests/zz_vince7.test.ts
// For Vince's corner on this tree: the least move of the keys ALONE, and of his glass ALONE, that lets his two
// piles part by the first builder's rule: BOTH piles moved along T's own step in EQUAL shares (the first back,
// the second on), each share at most 0.40 of a breadth (25.2 mm), the second turned by 0, +-5 .. +-20 deg, the two
// piles' outlines at the 1.5 mm cap (k 0.1800224407) at least 1 mm apart, each on the felt and at least 1 mm from
// every neighbour BY EITHER OUTLINE (landing.ts's footprint; the audit's box or circle grown 0.5 mm), the other
// men's piles at the same cap, every card place of a row. The choice: the least turn, then the least move.
// The moved thing: both its outlines moved together by one vector (no turn); a move is counted only if the moved
// thing is then on the felt and at least 1 mm from everything else by either outline (and so from Vince's piles
// where they then stand). Directions 5 deg apart (0 = +x, 90 = +z, the player's side); moves in 0.5 mm steps
// to ZZ_MFAR mm (default 120); the least of each direction made finer in 0.05 mm steps.
// ZZ_AUD=/home/user/prints/audit.outlines.26d2d379.json NO_COLOR=1 npx vitest run --project unit tests/zz_vince6.test.ts
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom, valueAt } from "../src/core/random";
import { emptyWorld, type Ctx, type Thing } from "../src/core/world";
import { PLACES, ROWS, SEAT_NAMES, TABLE, rowPlace, type Flat } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table/kinds";
import { setPictureT } from "../src/scenes/table/setup";
import { readFileSync } from "node:fs";
import { system } from "../src/scenes/table";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { startNight } from "../src/capture/worldtake";
import { eyesOf } from "../src/scenes/table/layout";

const S = kindOf("stack").size;
const C = kindOf("card").size;
const L = S[0], W = S[2];
const rect = (at: Flat, yaw: number, lx: number, lz: number): Flat[] => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as Flat[]).map(([a, b]) => {
    const x = (a * lx) / 2, z = (b * lz) / 2;
    return [at[0] + x * c + z * s, at[1] - x * s + z * c] as Flat;
  });
};
const hull = (pts: Flat[]): Flat[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Flat[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  const up: Flat[] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
const inOneAnother = (a: readonly Flat[], b: readonly Flat[]): number => {
  let least = Infinity;
  for (const poly of [a, b]) for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const nx = -(q[1] - p[1]), nz = q[0] - p[0], len = Math.hypot(nx, nz);
    if (len === 0) continue;
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const v of a) { const d = (v[0] * nx + v[1] * nz) / len; if (d < a0) a0 = d; if (d > a1) a1 = d; }
    for (const v of b) { const d = (v[0] * nx + v[1] * nz) / len; if (d < b0) b0 = d; if (d > b1) b1 = d; }
    const over = Math.min(a1, b1) - Math.max(a0, b0);
    if (over <= 0) return 0;
    least = Math.min(least, over);
  }
  return least;
};
const move = (h: Flat[], at: Flat): Flat[] => h.map((p) => [p[0] + at[0], p[1] + at[1]] as Flat);
const mm = (v: number) => (v * 1000).toFixed(2);
/** The outline of a pile about (0, 0) with the scatter at its cap k: every scatter money.ts can give a stack. */
const capHull = (yaw: number, k: number): Flat[] => {
  if (k === 0) return rect([0, 0], yaw, L, W);
  const pts: Flat[] = [];
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) for (let i = 0; i <= 10; i++) pts.push(...rect([dx * 0.004 * k, dz * 0.004 * k], yaw + (i / 10 - 0.5) * 0.08 * k, L, W));
  return hull(pts);
};
/** Stack n of pile i about (0, 0), as money.ts lays it, the scatter scaled by k. */
const stackAbout = (yaw: number, pile: number, n: number, k: number): Flat[] =>
  rect([(valueAt(config.seed, pile, n, 1) - 0.5) * 2 * 0.004 * k, (valueAt(config.seed, pile, n, 2) - 0.5) * 2 * 0.004 * k], yaw + (valueAt(config.seed, pile, n, 3) - 0.5) * 0.08 * k, L, W);
const classOf = (idWhole: string, seat: string): string => classOfBare(idWhole.replace(/^audit:/, ""), seat) + (idWhole.startsWith("audit:") ? " BY THE AUDIT'S BOX" : "");
const ngon = (at: Flat, r: number, n: number): Flat[] => Array.from({ length: n }, (_, i) => [at[0] + (r / Math.cos(Math.PI / n)) * Math.cos((2 * Math.PI * i) / n), at[1] + (r / Math.cos(Math.PI / n)) * Math.sin((2 * Math.PI * i) / n)] as Flat);
/** A convex outline grown by m on every side (each corner moved out along both its sides' normals). */
const grow = (poly: Flat[], m: number): Flat[] => {
  const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  const out = (p: Flat, q: Flat): Flat => { let nx = -(q[1] - p[1]), nz = q[0] - p[0]; const l = Math.hypot(nx, nz); nx /= l; nz /= l; if ((p[0] - cx) * nx + (p[1] - cz) * nz < 0) { nx = -nx; nz = -nz; } return [nx, nz]; };
  return poly.map((v, i) => { const a = out(poly[(i + poly.length - 1) % poly.length], v), b = out(v, poly[(i + 1) % poly.length]); return [v[0] + m * (a[0] + b[0]), v[1] + m * (a[1] + b[1])] as Flat; });
};
const classOfBare = (id: string, seat: string): string =>
  id.startsWith("row.") ? (id.startsWith(`row.${seat}.`) ? "his cards" : "another's cards") : id.startsWith("keys") ? "the keys" : id.startsWith("roll.") ? "a roll" : id.startsWith("glass") ? "a glass" : id.startsWith("card.") ? "a card on the felt" : id.replace(/\(.*$/, "");
const T_PX: Record<string, [Flat, Flat]> = { You: [[608, 977.5], [633, 1012.5]], Sal: [[635.5, 619], [661.5, 654]], Vince: [[568.5, 815], [594, 850]], Donnie: [[983, 804.5], [1008.5, 840]] };
const fromPx = (p: Flat): Flat => [(p[0] - 790.5) / 561.7, (p[1] - 800.5) / 561.7];
const K = 0.1800224407;
const SEAT = (process.env.ZZ_SEAT ?? "Vince") as "Vince" | "Sal" | "You" | "Donnie";
const T_SPOTS: Record<string, [number, number, number][]> = { You: [[-0.32, 0.298, 0], [-0.27, 0.344, 15]], Sal: [[-0.276, -0.323, 0], [-0.23, -0.26, 14]], Vince: [[-0.395, 0.026, 90], [-0.35, 0.088, 105]], Donnie: [[0.343, 0.007, 90], [0.388, 0.07, 104]] };
const LIMIT = 0.4 * W;
const TURNS = [0, 5, -5, 10, -10, 15, -15, 20, -20];

describe("zz vince8", () => {
  it("print", () => {
    const out: string[] = [];
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const w1 = emptyWorld(config, config.seed);
    system.init(w1, ctx);
    const w2 = emptyWorld(config, config.seed);
    setPictureT(w2.things);
    type O = { id: string; bare: string; poly: Flat[] };
    const others: O[] = [];
    const seen = new Set<string>();
    for (const [tag, w] of [["init", w1], ["T", w2]] as const)
      for (const t of w.things.list as Thing[]) {
        if (!t || t.kind === "stack" || t.where !== "table" || t.heldBy !== null) continue;
        const key = `${t.id}@${t.p[0].toFixed(4)},${t.p[2].toFixed(4)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        others.push({ id: `${t.id}(${tag})`, bare: t.id, poly: footprintOf(t) as Flat[] });
      }
    const AUD = JSON.parse(readFileSync(process.env.ZZ_AUD as string, "utf8")) as { sets: Record<string, { id: string; kind: string; p: Flat; isCircle: boolean; radius: number; poly: Flat[] }[]> };
    for (const set of Object.values(AUD.sets)) for (const e of set) {
      const key = `audit:${e.id}@${e.p[0].toFixed(4)},${e.p[1].toFixed(4)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      others.push({ id: `audit:${e.id}`, bare: e.id, poly: e.isCircle ? ngon(e.p, e.radius + 0.0005, 64) : grow(e.poly, 0.0005) });
    }
    for (const seat of SEAT_NAMES) for (let slot = 0; slot < 5; slot++) others.push({ id: `row.${seat}.${slot}`, bare: `row.${seat}.${slot}`, poly: rect(rowPlace(seat, slot), ROWS[seat].yaw, C[0], C[2]) });
    for (const o of SEAT_NAMES) if (o !== SEAT) PLACES.find((p) => p.id === `money.${o}`)!.parts.filter((p) => p.kind === "stack").forEach((p, n) => others.push({ id: `pile.${o}.${n}`, bare: `pile.${o}.${n}`, poly: move(capHull(p.yaw, K), p.at as Flat) }));
    const deg = (r: number) => (r * 180) / Math.PI;
    const place = PLACES.find((p) => p.id === `money.${SEAT}`)!;
    const treeSpots = place.parts.filter((p) => p.kind === "stack").map((p) => ({ at: p.at as Flat, yaw: p.yaw }));
    const spots = T_SPOTS[SEAT].map((s) => ({ at: [s[0], s[1]] as Flat, yaw: (s[2] * Math.PI) / 180 }));
    const t0 = fromPx(T_PX[SEAT][0]), t1 = fromPx(T_PX[SEAT][1]);
    const stepLen = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]);
    const u: Flat = [(t1[0] - t0[0]) / stepLen, (t1[1] - t0[1]) / stepLen];
    const railOf = (h: Flat[]) => Math.min(...h.map((c) => TABLE.feltRadius - Math.hypot(c[0], c[1])));
    const cls = (id: string) => (id.startsWith("pile.") ? "another man's pile" : classOf(id, SEAT));
    const nearOf = (h: Flat[], list: O[]) => {
      const by: Record<string, number> = {};
      for (const o of list) { const kk = cls(o.id); const g = gapBetween(h, o.poly); if (by[kk] === undefined || g < by[kk]) by[kk] = g; }
      return `the rail ${mm(railOf(h))}; ` + Object.entries(by).sort((x, y) => x[1] - y[1]).slice(0, 5).map(([kk, g]) => `${kk} ${mm(g)}`).join(", ");
    };
    const h0 = capHull(spots[0].yaw, K);
    const A = (d: number): Flat => [spots[0].at[0] - u[0] * d, spots[0].at[1] - u[1] * d];
    const B = (d: number): Flat => [spots[1].at[0] + u[0] * d, spots[1].at[1] + u[1] * d];
    out.push(`ZZ7 ${SEAT}: layout.ts first (${spots[0].at}) turned ${deg(spots[0].yaw).toFixed(0)}, second (${spots[1].at}) turned ${deg(spots[1].yaw).toFixed(0)}; T's own step's way (${u.map((v) => v.toFixed(4))}); a pile bare ${mm(L)} x ${mm(W)} mm; the cap k ${K}; the limit ${mm(LIMIT)} mm each (0.40 of ${mm(W)}); the felt's radius ${mm(TABLE.feltRadius)} mm; ${others.length} outlines read`);
    // the candidates: per turn, d from the least that parts the piles by 1 mm, on in 0.25 mm steps to the limit
    type Cand = { turn: number; d: number; ha: Flat[]; hb: Flat[]; gap: number };
    const candsOf = (limit: number): Cand[] => {
      const cs: Cand[] = [];
      for (const turn of TURNS) {
        const h1 = capHull(spots[1].yaw + (turn * Math.PI) / 180, K);
        const gap = (d: number) => gapBetween(move(h0, A(d)), move(h1, B(d)));
        let d = 0;
        while (d <= limit && gap(d) < 0.001) d += 0.0005;
        if (d > limit + 1e-12) { if (gap(limit) < 0.001) continue; d = limit; }
        if (d > 0) { let lo = Math.max(0, d - 0.0005), hi = d; for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (gap(m) >= 0.001) hi = m; else lo = m; } d = hi; }
        for (let e = d; e <= limit + 1e-12; e += 0.00025) cs.push({ turn, d: e, ha: move(h0, A(e)), hb: move(h1, B(e)), gap: gap(e) });
      }
      return cs.sort((x, y) => Math.abs(x.turn) - Math.abs(y.turn) || x.d - y.d);
    };
    const clearOf = (h: Flat[], list: O[]): boolean => { if (railOf(h) < 0) return false; for (const o of list) if (gapBetween(h, o.poly) < 0.001) return false; return true; };
    const short = (c: Cand) => `the second turned ${c.turn >= 0 ? "+" : ""}${c.turn} deg, each pile moved ${mm(c.d)} mm (${(c.d / W).toFixed(3)} of a breadth): the first back to (${A(c.d).map((v) => v.toFixed(4))}), the second on to (${B(c.d).map((v) => v.toFixed(4))}); the piles ${mm(c.gap)} mm apart`;
    const cands = candsOf(LIMIT);
    out.push(`ZZ8 the tree's layout.ts has ${SEAT}'s piles at ${treeSpots.map((s) => `(${s.at}) turned ${deg(s.yaw).toFixed(0)}`).join(" and ")}; T's, used here: ${spots.map((s) => `(${s.at}) turned ${deg(s.yaw).toFixed(0)}`).join(" and ")}`);
    const one = (ka: number, km: number, brief: boolean): void => {
      const v: Flat = [Math.cos((ka * Math.PI) / 180) * km / 1000, Math.sin((ka * Math.PI) / 180) * km / 1000];
      const keysPart = PLACES.find((p) => p.id === "keys")!.parts[0].at as Flat;
      const all: O[] = others.map((o) => (o.bare === "keys" ? { ...o, poly: move(o.poly, v) } : o));
      const keysNow = all.filter((o) => o.bare === "keys");
      const restOf = all.filter((o) => o.bare !== "keys");
      const roomOf = (h: Flat[], list: O[]) => { let g = railOf(h); for (const o of list) g = Math.min(g, gapBetween(h, o.poly)); return g; };
      const keysRoom = Math.min(...keysNow.map((k) => roomOf(k.poly, restOf)));
      if (!brief) out.push(`ZZ8 the keys: layout.ts at (${keysPart}); moved ${km} mm toward ${ka} deg, by (${v.map((x) => x.toFixed(4))}), to (${(keysPart[0] + v[0]).toFixed(4)}, ${(keysPart[1] + v[1]).toFixed(4)}); the keys' own least room there, by either outline, from all but ${SEAT}'s piles: ${mm(Math.min(...keysNow.map((k) => roomOf(k.poly, restOf))))} mm (${keysNow.map((k) => nearOf(k.poly, restOf)).join(" | ")})`);
      type Live = { c: Cand; ra: number; rb: number; room: number };
      const live: Live[] = cands.map((c) => { const ra = roomOf(c.ha, all), rb = roomOf(c.hb, all); return { c, ra, rb, room: Math.min(rb, c.gap) }; }).filter((x) => x.ra >= 0.001 && x.rb >= 0.001);
      if (brief) {
        const roomy = live.filter((x) => x.room >= 0.003);
        const most = [...live].sort((x, y) => y.room - x.room)[0];
        const pick = roomy.length ? roomy[0] : most;
        out.push(`ZZ8 SWEEP keys ${km} mm toward ${ka} deg, to (${(keysPart[0] + v[0]).toFixed(4)}, ${(keysPart[1] + v[1]).toFixed(4)}): the keys' room from all but ${SEAT}'s piles ${mm(keysRoom)} mm (${keysNow.map((k) => nearOf(k.poly, restOf).split("; ")[1].split(", ").slice(0, 2).join(", ")).join(" | ")}); free places ${live.length}; with 3 mm or more ${roomy.length}; ${pick ? `chosen: turn ${pick.c.turn}, move ${mm(pick.c.d)} mm, room ${mm(pick.room)} mm` : "no place"}`);
        return;
      }
      out.push(`ZZ8 candidates inside the limit ${cands.length}; free (both piles on the felt and 1 mm or more from all else by either outline, the two piles 1 mm or more apart): ${live.length}`);
      const say = (x: Live) => `${short(x.c)}; the second pile's room ${mm(x.room)} mm (from all else ${mm(x.rb)}, from his first pile ${mm(x.c.gap)}); the first pile's room from all else ${mm(x.ra)}; the second's neighbours: ${nearOf(x.c.hb, all)}`;
      if (live.length) {
        out.push(`ZZ8 BY THE FIRST BUILDER'S RULE (least turn, then least move): ${say(live[0])}`);
        const roomy = live.filter((x) => x.room >= 0.003);
        out.push(`ZZ8 places with 3 mm of room or more: ${roomy.length}`);
        for (const x of roomy.slice(0, 10)) out.push(`ZZ8   ${say(x)}`);
        if (roomy.length > 10) out.push(`ZZ8   (${roomy.length - 10} more, in the rule's order, not printed)`);
        const most = [...live].sort((x, y) => y.room - x.room)[0];
        out.push(`ZZ8 the place with the most room: ${say(most)}`);
        const pick = roomy.length ? roomy[0] : most;
        out.push(`ZZ8 BY THE RULE WITH THE LEAD'S CLAUSE BEFORE IT (${roomy.length ? "a place has 3 mm: among those, least turn then least move" : "no place has 3 mm: the most room"}): ${say(pick)}`);
        out.push(`ZZ8 FOR layout.ts: first { at: [${A(pick.c.d).map((x) => x.toFixed(4)).join(", ")}], yaw: deg(${deg(spots[0].yaw).toFixed(0)}) }, second { at: [${B(pick.c.d).map((x) => x.toFixed(4)).join(", ")}], yaw: deg(${(deg(spots[1].yaw) + pick.c.turn).toFixed(0)}) }; each pile moved ${mm(pick.c.d)} mm, ${(pick.c.d / W).toFixed(3)} of a breadth`);
        out.push(`ZZ8 THE CLAUSE ${pick === live[0] ? "CHANGES NOTHING for this man: the rule's own place is chosen" : `CHANGES the place: each pile's move ${mm(live[0].c.d)} -> ${mm(pick.c.d)} mm, the second's turn ${live[0].c.turn} -> ${pick.c.turn} deg, the second pile's room ${mm(live[0].room)} -> ${mm(pick.room)} mm`}`);
        const roomyB = live.filter((x) => x.rb >= 0.003);
        const pickB = roomyB.length ? roomyB[0] : [...live].sort((x, y) => y.rb - x.rb)[0];
        out.push(`ZZ8 THE OTHER READING (room counted from all else, his own first pile left out; the piles 1 mm apart as the parting has them): places with 3 mm or more ${roomyB.length}; chosen: ${say(pickB)}; ${pickB === live[0] ? "THE CLAUSE CHANGES NOTHING by this reading" : `the clause changes the place by this reading: move ${mm(live[0].c.d)} -> ${mm(pickB.c.d)} mm, turn ${live[0].c.turn} -> ${pickB.c.turn} deg`}`);
      } else out.push("ZZ8 NO FREE PLACE");
    };
    const K8 = process.env.ZZ_KEYS ?? "0:0";
    if (K8 === "sweep") { for (let ka = 90; ka <= 200; ka += 5) for (const km of [5, 10, 15, 20, 25, 30]) one(ka, km, true); }
    else { const [ka, km] = K8.split(":").map(Number); one(ka, km, false); }
    console.log(out.join("\n"));
  }, 3600000);
});
