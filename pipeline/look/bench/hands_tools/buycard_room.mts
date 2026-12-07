// WHERE THE HOUSE CARD CAN LIE WITH NO POINT OF ITS FACE HIDDEN BY A RESTING HAND (the lead's B2128, 2).
//
// The row tests/hands.buycard.test.ts reads the card where the table lays it. This tool reads, with the row's own
// rule and arithmetic, every standing of a resting hand on hand.whole seeds 1987, 2, 5 and 9, and then asks the
// row's question of the card at other places: how many of its face's points are hidden from his eyes by a resting
// hand, and how many lie under one. It prints the reading at the place the table lays the card, the least move
// from there that reads 0 and 0, and the room of such places. It moves nothing: a place it names is laid by the
// table's builder and read by the row itself.
//
//   npx tsx pipeline/look/bench/hands_tools/buycard_room.mts [--try x,z ...] [--step mm]
//
// The card's face is cut to the shop's corner as the row cuts it; the shop's file cannot be loaded outside the
// page's builder (it loads a font), so the corner's number is read from its text and the outline is written out
// here as it stands there (onHouseCardPlate).
import { readFileSync } from "node:fs";
import { startNight } from "../../../../src/capture/worldtake";
import { HAND, jointPlace, jointsOf } from "../../../../src/hands/skeleton";
import { tablePort } from "../../../../src/hands/table-port";
import { readTheList } from "../../../../src/sound/testing/listread";

const arg = (name: string): string[] => process.argv.flatMap((a, i) => (a === name ? [process.argv[i + 1] ?? ""] : []));
const STEP = Number(arg("--step")[0] ?? 0.25);
const TRY = arg("--try").map((s) => s.split(",").map(Number) as [number, number]);
const shopText = readFileSync(new URL("../../../../src/shop/draw3d.ts", import.meta.url), "utf8");
const cornerRead = /export const HOUSE_CARD_CORNER_M = ([0-9.]+);/.exec(shopText);
const CORNER: number | null = cornerRead ? Number(cornerRead[1]) : null;
const list = await readTheList();
console.log(`list read: ${list.said}`);
const SEEDS = [1987, 2, 5, 9], TICKS = 9300, STILL_MM = 0.01, REST_TICKS = 30;
const solidOf = (joints: number[]) => {
  const j = (i: number) => jointPlace(joints, i);
  const rods: any[] = [{ a: j(0), b: j(0), r: HAND.wristRadius }];
  rods.push({ a: j(0), b: j(1), r: HAND.knuckleRadius });
  for (let i = 1; i < 4; i++) rods.push({ a: j(i), b: j(i + 1), r: HAND.tipRadius });
  for (let f = 0; f < 4; f++) {
    const at = 5 + f * 5;
    rods.push({ a: j(0), b: j(at), r: HAND.knuckleRadius });
    rods.push({ a: j(at), b: j(at + 1), r: HAND.knuckleRadius });
    for (let i = 1; i < 4; i++) rods.push({ a: j(at + i), b: j(at + i + 1), r: HAND.tipRadius });
  }
  return rods;
};
const D: any = { corner: CORNER, standings: [], cards: {} };
const seen = new Map<string, any>();
for (const seed of SEEDS) {
  const night = startNight({ preset: "hand.whole", seed });
  const w = night.engine.world;
  const was: any = { left: null, right: null }, still: any = { left: 0, right: 0 };
  for (let t = 1; t <= TICKS; t++) {
    night.engine.step(1);
    const card = tablePort.all(w).find((o: any) => o.kind === "house_card" && o.where === "table");
    for (const side of ["left", "right"] as const) {
      const hand = w.hands[side];
      const p = hand.wrist.p;
      const moved = was[side] ? Math.hypot(p[0] - was[side][0], p[1] - was[side][1], p[2] - was[side][2]) * 1000 : Infinity;
      was[side] = [p[0], p[1], p[2]];
      still[side] = hand.holds === null && moved < STILL_MM ? still[side] + 1 : 0;
      if (!card || !card.flatHalf || still[side] < REST_TICKS) continue;
      const eye = w.hands.head.p;
      const ck = JSON.stringify([card.p, card.q, card.flatHalf, card.halfHeight]);
      D.cards[ck] = (D.cards[ck] ?? 0) + 1;
      const key = JSON.stringify([side, hand.wrist.p, hand.wrist.q, hand.pinch, hand.curl, eye]);
      let s = seen.get(key);
      if (!s) {
        s = { side, eye: [...eye], rods: solidOf(jointsOf(side, hand.wrist, hand.pinch, hand.curl)), ticks: 0, seeds: {}, first: `seed ${seed} tick ${t}` };
        seen.set(key, s);
        D.standings.push(s);
      }
      s.ticks++;
      s.seeds[seed] = (s.seeds[seed] ?? 0) + 1;
    }
  }
  console.log(`seed ${seed}: standings so far ${D.standings.length}`);
}
type V = [number, number, number];
const sub3 = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const segSeg = (p1: V, q1: V, p2: V, q2: V): number => {
  const d1 = sub3(q1, p1), d2 = sub3(q2, p2), r = sub3(p1, p2);
  const a = dot3(d1, d1), e = dot3(d2, d2), f = dot3(d2, r);
  let s = 0, t = 0;
  if (a > 1e-12 && e > 1e-12) {
    const b = dot3(d1, d2), c = dot3(d1, r), den = a * e - b * b;
    s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
    t = (b * s + f) / e;
    if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); }
    else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); }
  } else if (a > 1e-12) s = Math.min(1, Math.max(0, -dot3(d1, r) / a));
  else if (e > 1e-12) t = Math.min(1, Math.max(0, f / e));
  return Math.hypot(p1[0] + d1[0] * s - p2[0] - d2[0] * t, p1[1] + d1[1] * s - p2[1] - d2[1] * t, p1[2] + d1[2] * s - p2[2] - d2[2] * t);
};
const [cp, , fh, hh] = JSON.parse(Object.keys(D.cards)[0]);
const top = cp[1] + hh, r6 = D.corner;
const onPlate = (x: number, z: number, r: number) => { const ax = Math.abs(x), az = Math.abs(z), hw = fh[0], h2 = fh[1]; if (!(ax <= hw) || !(az <= h2)) return false; const dx = ax - (hw - r), dz = az - (h2 - r); return dx <= 0 || dz <= 0 || dx * dx + dz * dz <= r * r; };
const nu = Math.round((2 * fh[0]) / 0.005), nv = Math.round((2 * fh[1]) / 0.005);
const pts: [number, number][] = [];
for (let iu = 0; iu <= nu; iu++) for (let iv = 0; iv <= nv; iv++) {
  const u = -fh[0] + (2 * fh[0] * iu) / nu, v = -fh[1] + (2 * fh[1] * iv) / nv;
  if (onPlate(u * (1 - 1e-9), v * (1 - 1e-9), r6)) pts.push([u, v]);
}
/** The row's reading of the card laid at (cx, cz): for each hand, the points hidden from his eyes and the points under it. */
const read = (cx: number, cz: number) => {
  const out: any = { left: [0, 0], right: [0, 0] };
  for (const s of D.standings) for (const [u, v] of pts) {
    const at: V = [cx + u, top, cz + v], up: V = [at[0], at[1] + 1, at[2]];
    if (s.rods.some((r: any) => segSeg(s.eye, at, r.a, r.b) < r.r)) out[s.side][0]++;
    if (s.rods.some((r: any) => segSeg(up, at, r.a, r.b) < r.r)) out[s.side][1]++;
  }
  return out;
};
const sum = (o: any) => o.left[0] + o.left[1] + o.right[0] + o.right[1];
/** Whether the card laid at (cx, cz) reads 0 and 0 (the same arithmetic, left at the first point that is hidden or under). */
const zero = (cx: number, cz: number): boolean => {
  for (const s of D.standings) for (const [u, v] of pts) {
    const at: V = [cx + u, top, cz + v], up: V = [at[0], at[1] + 1, at[2]];
    for (const r of s.rods) if (segSeg(s.eye, at, r.a, r.b) < r.r || segSeg(up, at, r.a, r.b) < r.r) return false;
  }
  return true;
};
/** The places of the lattice within `reach` mm, the nearest first. */
const ring = (reach: number): { dx: number; dz: number; d: number }[] => {
  const all: { dx: number; dz: number; d: number }[] = [];
  for (let dx = -reach; dx <= reach; dx += STEP) for (let dz = -reach; dz <= reach; dz += STEP) all.push({ dx, dz, d: Math.hypot(dx, dz) });
  return all.sort((a, b) => a.d - b.d);
};
const said = (o: any) => `left hand ${o.left[0]} hidden and ${o.left[1]} under, right hand ${o.right[0]} hidden and ${o.right[1]} under, of ${pts.length} points`;
for (const s of D.standings) console.log(`a standing of the ${s.side} hand: the wrist at (${s.rods[0].a.map((v: number) => v.toFixed(4)).join(", ")}), the eye at (${s.eye.map((v: number) => v.toFixed(4)).join(", ")}), ${s.ticks} resting ticks (${JSON.stringify(s.seeds)}), first on ${s.first}`);
if (Object.keys(D.cards).length !== 1) console.log(`THE CARD LAY AT ${Object.keys(D.cards).length} PLACES while a hand rested; the first is read: ${JSON.stringify(D.cards)}`);
console.log(`the corner ${CORNER === null ? "not named by the shop: nothing cut" : (CORNER * 1000).toFixed(1) + " mm"}; the card's top at y ${top.toFixed(4)}`);
console.log(`where the table lays it, (${cp[0].toFixed(4)}, ${cp[2].toFixed(4)}): ${said(read(cp[0], cp[2]))}`);
for (const [x, z] of TRY) {
  // the margin about a place that reads 0: the nearest place that reads more than 0
  const here = read(x, z);
  const near = sum(here) === 0 ? ring(10).find((c) => !zero(x + c.dx / 1000, z + c.dz / 1000)) : undefined;
  console.log(`asked, (${x.toFixed(4)}, ${z.toFixed(4)}): ${said(here)}${near ? `; the nearest place that reads more than 0 is ${near.d.toFixed(2)} mm off (${near.dx}, ${near.dz}) mm` : sum(here) === 0 ? "; no place within 10 mm reads more than 0" : ""}`);
}
const best = sum(read(cp[0], cp[2])) > 0 ? ring(40).find((c) => zero(cp[0] + c.dx / 1000, cp[2] + c.dz / 1000)) : undefined;
console.log(best ? `the least move from the table's place that reads 0 and 0, on a lattice of ${STEP} mm: ${best.d.toFixed(2)} mm, (${best.dx}, ${best.dz}) mm in x and z, to (${(cp[0] + best.dx / 1000).toFixed(4)}, ${(cp[2] + best.dz / 1000).toFixed(4)})` : sum(read(cp[0], cp[2])) === 0 ? "the table's place reads 0 and 0: no move" : "no place within 40 mm reads 0 and 0");
for (let zmm = Math.round(cp[2] * 1000) + 5; zmm >= Math.round(cp[2] * 1000) - 50; zmm -= 5) {
  const xs: number[] = [];
  for (let x = -40; x <= 40; x += STEP) if (zero(x / 1000, zmm / 1000)) xs.push(x);
  console.log(`z ${(zmm / 1000).toFixed(3)}: x that reads 0 and 0: ${xs.length ? `${xs[0].toFixed(2)} to ${xs[xs.length - 1].toFixed(2)} mm (${xs.length} of the lattice's places between -40 and 40)` : "none between -40 and 40 mm"}`);
}
