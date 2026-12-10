// A reading tool of table_builder_twenty's, no bar, no build (the lead's B5650, Dec 9, 2026: what could move so
// that the bought camera, back to the player, has a place within 0.56 m of the hand). Step 1: at each of the
// hands' builder's places (his third-ranked hold, STATED by him: columns x every 25 mm, z every 5 mm, where the
// hold's reach is 0.56 m or less), on the table AS SET, WHICH things stand against the camera's box at the half
// turn, each by name: R Sal's reach (the palm's and the fingertips' bars), GL the player's glass, K the player's
// five card places, H the resting hands' boxes, HC the house card where it lies, RC the ranking card, O any other
// thing or fixed place (by name), F the felt's edge and the reach line; and beside the list's rules OC the shop's
// card open on the felt. A thing stands against a place when the box at rest, or what it sweeps on its last
// stretch (the hands at rest alone), is less than LANDING.clearLeastM from it: roomAt's own sum, taken apart.
import { it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Thing } from "../src/core/world";
import { LANDING, SAL_REACH, TABLE, blockersOf, comeDownOf, gapBetween, insideReach, kindOf, servePalm, serveSide, serveStart, setTable, shapeAt, type Flat } from "../src/scenes/table";

const HIS: Record<number, [number, number]> = { 0: [285, 600], 25: [280, 600], 50: [275, 600], 75: [270, 600], 100: [265, 600], 125: [265, 600], 150: [260, 600], 175: [260, 600], 200: [260, 600], 225: [265, 600], 250: [270, 600], 275: [275, 600], 300: [280, 600], 325: [285, 600], 350: [295, 600], 375: [305, 600], 400: [315, 600], 425: [330, 600], 450: [345, 600] };
const hull = (pts: Flat[]): Flat[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Flat, a: Flat, b: Flat) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Flat[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2]!, lo[lo.length - 1]!, q) <= 0) lo.pop(); lo.push(q); }
  const up: Flat[] = [];
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2]!, up[up.length - 1]!, q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const classOf = (what: string): string => (what === "glass.You" ? "GL" : /^You's card place/.test(what) ? "K" : what.endsWith("hand at rest") ? "H" : what === "house_card" ? "HC" : what === "ranking_card" ? "RC" : `O:${what}`);

it("camroom4", { timeout: 600_000 }, () => {
  const world = emptyWorld(config, config.seed);
  setTable(world.things);
  const list = world.things.list as Thing[];
  const kind = kindOf("camera");
  const least = LANDING.clearLeastM;
  const blockers = blockersOf(list, true).map((b) => ({ what: b.what, poly: b.poly.map((p) => [p[0], p[1]] as Flat) }));
  const open: Flat[] = [[-0.0817, 0.1897], [0.0817, 0.1897], [0.0817, 0.2903], [-0.0817, 0.2903]];
  console.log(`CAMROOM4 blockers ${blockers.length}: ${blockers.filter((b) => !/^(Sal|Vince|Donnie)'s card place/.test(b.what)).map((b) => b.what).join("; ")}`);
  const turns = process.env.ZZ_TURNS ? process.env.ZZ_TURNS.split(",").map(Number) : [180];
  for (const deg of turns) {
    const a = (deg * Math.PI) / 180;
    const sets = new Map<string, { n: number; palm: number; tips: number; at: Flat }>();
    const lone: Record<string, number> = {};
    let n = 0;
    const cls = new Map<string, number>();
    for (const [xs, [z0, z1]] of Object.entries(HIS)) for (let z = z0; z <= z1; z += 5) {
      n++;
      const at: Flat = [Number(xs) / 1000, z / 1000];
      const side = serveSide(at[0]);
      const from = serveStart(kind, side);
      const down = comeDownOf(from, at);
      const rest = shapeAt(kind, at[0], at[1], a) as Flat[];
      const swept = hull([...(shapeAt(kind, down[0], down[1], a) as Flat[]), ...rest]);
      const palm = servePalm(kind, side, down, a);
      const fail = new Set<string>();
      if (!(palm.far <= SAL_REACH.palmM && palm.middle <= SAL_REACH.fingertipM)) fail.add("R");
      let felt = Infinity;
      for (const p of rest) felt = Math.min(felt, insideReach(p) ? TABLE.feltRadius - Math.hypot(p[0], p[1]) : 0);
      if (felt < least) fail.add("F");
      for (const b of blockers) {
        const hand = b.what.endsWith("hand at rest");
        const g = Math.min(gapBetween(rest, b.poly), hand ? Infinity : gapBetween(swept, b.poly));
        // The hands at rest bar the come-down place too (the list's rule E).
        const g2 = hand ? gapBetween(shapeAt(kind, down[0], down[1], a), b.poly) : Infinity;
        if (g < least || g2 < least - 1e-9) fail.add(classOf(b.what));
      }
      if (gapBetween(rest, open) < 0.003) fail.add("OC");
      for (const c of fail) cls.set(c, (cls.get(c) ?? 0) + 1);
      const key = [...fail].sort().join(" + ") || "NONE";
      const was = sets.get(key);
      if (!was) sets.set(key, { n: 1, palm: palm.far, tips: palm.middle, at });
      else { was.n++; if (palm.far < was.palm) { was.palm = palm.far; was.tips = palm.middle; was.at = at; } }
      if (fail.size === 1) lone[key] = (lone[key] ?? 0) + 1;
    }
    console.log(`CAMROOM4 turn ${deg}: places ${n}; a class standing against a place, counted at every place: ${[...cls.entries()].sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    console.log(`CAMROOM4 turn ${deg}: places with ONE class alone against them: ${JSON.stringify(lone)}`);
    const rows = [...sets.entries()].sort((x, y) => x[0].split(" + ").length - y[0].split(" + ").length || y[1].n - x[1].n);
    console.log(`CAMROOM4 turn ${deg}: the sets of classes against a place, fewest first (${rows.length} sets):`);
    for (const [k, v] of rows.slice(0, 40)) console.log(`  ${k}: ${v.n} places; the least palm there ${v.palm.toFixed(4)} m (fingertips ${v.tips.toFixed(4)} m) at (${(v.at[0] * 1000).toFixed(0)}, ${(v.at[1] * 1000).toFixed(0)})`);
  }
});
