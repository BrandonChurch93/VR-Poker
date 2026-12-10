// A reading tool of table_builder_twenty's, no bar, no build (the lead's B5650, Dec 9, 2026). Step 2 of
// zz_camroom4: (a) at each of the hands' builder's 1,222 column places where nothing stands against the bought
// camera's box at the half turn but the lead's named things (R Sal's reach, GL the player's glass, H the resting
// hands' boxes, K the player's five card places), the LEAST move of each that the place needs: the palm's and the
// fingertips' bars; the glass moved the least way to where it is LANDING.clearLeastM clear of the box at rest,
// of what the box sweeps on its last stretch, of every other blocker but the hands, and on the felt; the right
// hand's box's far end z0 moved toward the player, or its inner side x0 moved outward; the card places moved
// toward the player. (b) with moves named by hand (ZZ_PALM, ZZ_TIPS in m; ZZ_GLASS "x,z" in mm; ZZ_HANDZ0,
// ZZ_HANDX0, ZZ_CARDSDZ in mm; ZZ_LEAST in mm; ZZ_TURN degrees), the count of his places the camera then has
// by the list's rules (roomAt's own sum taken apart, as zz_camroom4), every other thing as set.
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
const box = (x0: number, x1: number, z0: number, z1: number): Flat[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const moved = (poly: Flat[], dx: number, dz: number): Flat[] => poly.map((p) => [p[0] + dx, p[1] + dz] as Flat);
const mm = (v: number) => (v * 1000).toFixed(1);

it("camroom5", { timeout: 600_000 }, () => {
  const world = emptyWorld(config, config.seed);
  setTable(world.things);
  const list = world.things.list as Thing[];
  const kind = kindOf("camera");
  const env = process.env;
  const least = env.ZZ_LEAST ? Number(env.ZZ_LEAST) / 1000 : LANDING.clearLeastM;
  const a = ((env.ZZ_TURN ? Number(env.ZZ_TURN) : 180) * Math.PI) / 180;
  const all = blockersOf(list, false).map((b) => ({ what: b.what, poly: b.poly.map((p) => [p[0], p[1]] as Flat) }));
  const glass = all.find((b) => b.what === "glass.You")!;
  const cards = all.filter((b) => /^You's card place/.test(b.what));
  const others = all.filter((b) => b !== glass && !cards.includes(b));
  const h = LANDING.handBox;
  const geo = (at: Flat) => {
    const side = serveSide(at[0]);
    const from = serveStart(kind, side);
    const down = comeDownOf(from, at);
    const rest = shapeAt(kind, at[0], at[1], a) as Flat[];
    const downShape = shapeAt(kind, down[0], down[1], a) as Flat[];
    const swept = hull([...downShape, ...rest]);
    const palm = servePalm(kind, side, down, a);
    let felt = Infinity;
    for (const p of rest) felt = Math.min(felt, insideReach(p) ? TABLE.feltRadius - Math.hypot(p[0], p[1]) : 0);
    return { rest, downShape, swept, palm, felt };
  };
  const clearOf = (g: ReturnType<typeof geo>, poly: Flat[]) => gapBetween(g.rest, poly) >= least && gapBetween(g.swept, poly) >= least;
  const handOk = (g: ReturnType<typeof geo>, x0: number, z0: number) => [1, -1].every((s) => { const b = hull(box(s * x0, s * h.x1, z0, h.z1)); return gapBetween(g.rest, b) >= least - 1e-9 && gapBetween(g.downShape, b) >= least - 1e-9; });
  const glassOkAt = (g: ReturnType<typeof geo> | null, poly: Flat[]) => {
    if (g && !clearOf(g, poly)) return false;
    for (const p of poly) if (!insideReach(p) || TABLE.feltRadius - Math.hypot(p[0], p[1]) < least) return false;
    for (const b of [...others, ...cards]) if (gapBetween(poly, b.poly) < least) return false;
    return true;
  };
  const places: Flat[] = [];
  for (const [xs, [z0, z1]] of Object.entries(HIS)) for (let z = z0; z <= z1; z += 5) places.push([Number(xs) / 1000, z / 1000]);

  if (env.ZZ_SHORT) {
    // (c) NOT one of the lead's five: the last stretch made longer (config.table.serve.comeDownShortM, 0.07 m
    // today), Sal's two bars as they are: the least length at which his palm and fingertips reach the box at
    // its come-down, and what then stands against the box at rest or against what it sweeps on that stretch.
    const sets = new Map<string, { n: number; s: number; at: Flat }>();
    for (const at of places) {
      const side = serveSide(at[0]);
      const from = serveStart(kind, side);
      const far = Math.hypot(at[0] - from[0], at[1] - from[2]);
      const rest = shapeAt(kind, at[0], at[1], a) as Flat[];
      let felt = Infinity;
      for (const p of rest) felt = Math.min(felt, insideReach(p) ? TABLE.feltRadius - Math.hypot(p[0], p[1]) : 0);
      let need = Infinity;
      let g: ReturnType<typeof geo> | null = null;
      for (let sl = 70; sl <= 600; sl++) {
        const k = sl / 1000 / far;
        if (k >= 1) break;
        const down: Flat = [at[0] - (at[0] - from[0]) * k, at[1] - (at[1] - from[2]) * k];
        const palm = servePalm(kind, side, down, a);
        if (palm.far <= SAL_REACH.palmM && palm.middle <= SAL_REACH.fingertipM) {
          need = sl;
          const downShape = shapeAt(kind, down[0], down[1], a) as Flat[];
          g = { rest, downShape, swept: hull([...downShape, ...rest]), palm, felt };
          break;
        }
      }
      const set: string[] = [];
      if (!g) set.push("no length");
      else {
        if (felt < least) set.push("F");
        if (!clearOf(g, glass.poly)) set.push("GL");
        if (!handOk(g, h.x0, h.z0)) set.push("H");
        if (cards.some((b) => !clearOf(g, b.poly))) set.push("K");
        for (const b of others) if (!clearOf(g, b.poly)) set.push(b.what === "house_card" ? "HC" : b.what === "ranking_card" ? "RC" : `O:${b.what}`);
      }
      const key = set.sort().join(" + ") || "NONE";
      const was = sets.get(key);
      if (!was) sets.set(key, { n: 1, s: need, at });
      else { was.n++; if (need < was.s) { was.s = need; was.at = at; } }
    }
    const rows = [...sets.entries()].sort((x, y) => x[0].split(" + ").length - y[0].split(" + ").length || x[1].s - y[1].s);
    console.log(`CAMROOM5 the last stretch made longer, Sal's bars as they are, turn ${env.ZZ_TURN ?? 180}: the sets of things then against a place, fewest first (${rows.length} sets):`);
    for (const [k, v] of rows.slice(0, 14)) console.log(`  ${k}: ${v.n} places; the least length ${v.s} mm at (${mm(v.at[0])}, ${mm(v.at[1])})`);
    return;
  }
  if (!env.ZZ_PALM) {
    const rows: { at: Flat; set: string; dPalm: number; dTips: number; glass: number; glassTo: string; z0: number; x0: number; cardsDz: number }[] = [];
    for (const at of places) {
      const g = geo(at);
      if (g.felt < least) continue;
      if (others.some((b) => !clearOf(g, b.poly))) continue;
      const set = ["R"];
      let gl = 0, glTo = "";
      if (!clearOf(g, glass.poly)) {
        set.push("GL");
        gl = Infinity;
        for (let d = 1; d <= 400 && gl === Infinity; d++) for (let deg = 0; deg < 360; deg += 5) {
          const dx = (d / 1000) * Math.cos((deg * Math.PI) / 180), dz = (d / 1000) * Math.sin((deg * Math.PI) / 180);
          if (glassOkAt(g, moved(glass.poly, dx, dz))) { gl = d; glTo = `(${mm(0.238 + dx)}, ${mm(0.328 + dz)})`; break; }
        }
      }
      let z0 = 0, x0 = 0;
      if (!handOk(g, h.x0, h.z0)) {
        set.push("H");
        z0 = Infinity; x0 = Infinity;
        for (let z = 301; z <= 620; z++) if (handOk(g, h.x0, z / 1000)) { z0 = z - 300; break; }
        for (let x = 71; x <= 210; x++) if (handOk(g, x / 1000, h.z0)) { x0 = x - 70; break; }
      }
      let cdz = 0;
      if (cards.some((b) => !clearOf(g, b.poly))) {
        set.push("K");
        cdz = Infinity;
        for (let d = 1; d <= 300; d++) if (cards.every((b) => clearOf(g, moved(b.poly, 0, d / 1000)))) { cdz = d; break; }
      }
      rows.push({ at, set: set.join(" + "), dPalm: g.palm.far - SAL_REACH.palmM, dTips: g.palm.middle - SAL_REACH.fingertipM, glass: gl, glassTo: glTo, z0, x0, cardsDz: cdz });
    }
    const bySet = new Map<string, number>();
    for (const r of rows) bySet.set(r.set, (bySet.get(r.set) ?? 0) + 1);
    console.log(`CAMROOM5 the half turn, least ${mm(least)} mm: places with none but the named things against them ${rows.length}: ${[...bySet.entries()].map(([k, v]) => `${k} ${v}`).join("; ")}`);
    rows.sort((x, y) => x.dPalm - y.dPalm);
    for (const r of rows) console.log(`  (${mm(r.at[0])}, ${mm(r.at[1])}) ${r.set}: palm +${mm(r.dPalm)} mm, fingertips +${mm(r.dTips)} mm; glass ${r.glass ? `${r.glass} mm to ${r.glassTo}` : "as set"}; hand's box ${r.z0 || r.x0 ? `z0 +${r.z0} mm or x0 +${r.x0} mm` : "as set"}; card places ${r.cardsDz ? `+${r.cardsDz} mm toward the player` : "as set"}`);
    console.log(`CAMROOM5 the glass as set is itself ${glassOkAt(null, glass.poly) ? "clear" : "NOT clear"} by the rule used for its moved places`);
    return;
  }
  const palmM = Number(env.ZZ_PALM), tipsM = Number(env.ZZ_TIPS ?? SAL_REACH.fingertipM);
  const gAt = env.ZZ_GLASS ? env.ZZ_GLASS.split(",").map((v) => Number(v) / 1000) : [0.238, 0.328];
  const gPoly = moved(glass.poly, gAt[0]! - 0.238, gAt[1]! - 0.328);
  const z0 = env.ZZ_HANDZ0 ? Number(env.ZZ_HANDZ0) / 1000 : h.z0, x0 = env.ZZ_HANDX0 ? Number(env.ZZ_HANDX0) / 1000 : h.x0;
  const cdz = env.ZZ_CARDSDZ ? Number(env.ZZ_CARDSDZ) / 1000 : 0;
  const open: string[] = [];
  for (const at of places) {
    const g = geo(at);
    if (g.felt < least) continue;
    if (!(g.palm.far <= palmM && g.palm.middle <= tipsM)) continue;
    if (others.some((b) => !clearOf(g, b.poly))) continue;
    if (!clearOf(g, gPoly)) continue;
    if (!cards.every((b) => clearOf(g, moved(b.poly, 0, cdz)))) continue;
    if (!handOk(g, x0, z0)) continue;
    open.push(`(${mm(at[0])}, ${mm(at[1])})`);
  }
  console.log(`CAMROOM5 the glass to the right hand's box: as set ${mm(gapBetween(glass.poly, hull(box(h.x0, h.x1, h.z0, h.z1))))} mm, as moved ${mm(gapBetween(gPoly, hull(box(x0, h.x1, z0, h.z1))))} mm; the glass's middle from its set place ${mm(Math.hypot(gAt[0]! - 0.238, gAt[1]! - 0.328))} mm`);
  console.log(`CAMROOM5 with palm ${palmM} m, fingertips ${tipsM} m, glass at (${mm(gAt[0]!)}, ${mm(gAt[1]!)})${glassOkAt(null, gPoly) ? "" : " (NOT clear there)"}, hand's box z0 ${mm(z0)} x0 ${mm(x0)}, card places +${mm(cdz)} mm, least ${mm(least)} mm, turn ${env.ZZ_TURN ?? 180}: his places the camera then has ${open.length} of ${places.length}: ${open.join(" ")}`);
});
