// The ranking card's box and rest place, by search (the lead's B457, 4; B464; B476, 2).
//
//   npx tsx pipeline/table/find_ranking_card.ts [--only old:105] [--all] [--out out/work/ranking_card_search.json]
//
// Two shapes are tried, the words' (0.12 by 0.1259 m) and the old card's (0.065 by 0.09 m), each from 0.12 m
// of width down to 0.065 m in steps of 5 mm, largest area first. A box has a place when, on a 10 mm grid of
// the player's side and at yaw 0 or 90 degrees: it is whole on the felt and off the pot's disc by 5 mm; it is
// REST_CLEAR_M (layout.ts) or more from every thing of picture T, each as it lies; none of it is hidden by the
// rail from the seat's eye; and all 30 landing searches the table's tests rest on come out as they do with the
// old card on [0.335, 0.305]. The first box with such a place is the card, and the search stops there (--all goes on). Nothing is written into the source:
// the box goes into kinds.ts and the place into layout.ts by hand, and tests/table.layout.test.ts holds the
// laid card to the same REST_CLEAR_M.
//
// rail_profile.film.json beside this file is the rail's top by radius ([radius, height] in metres, 5 mm bins,
// the tape included), read from public/models/table/table.film.glb.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { setPictureT, BOUGHT, KINDS, LINE, REST_CLEAR_M, TABLE, orderKind, serveCarry, landingFor, footprintOf, gapBetween, shapeAt, kindOf, serveStart, type Kind } from "../../src/scenes/table";
import { holdPointOf } from "../../src/scenes/table/cards";
import { LANDING } from "../../src/scenes/table/landing";
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name: string): string | undefined => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg("--only");
const outFile = arg("--out") ?? "out/work/ranking_card_search.json";
const w = emptyWorld(config, config.seed);
setPictureT(w.things);
const onT = w.things.list;
const rc = onT.find((t) => t.kind === "ranking_card")!;
const without = onT.filter((t) => t !== rc);
const others = without.filter((t) => t.where !== "away" && Math.hypot(t.p[0], t.p[2]) < 0.62 && t.p[1] < 1.1).map((t) => ({ id: t.id, poly: footprintOf(t) }));
const items = Object.keys(BOUGHT);
const kindRow = KINDS.ranking_card as unknown as { size: [number, number, number] };
const T = kindRow.size[1];
const sal = holdPointOf("Sal");
const made = (shape: Kind["shape"], w0: number, h: number, d: number): Kind => ({ ...kindOf("lighter"), shape, size: [w0, h, d] });
const str = (l: ReturnType<typeof landingFor>) => (l.on === "felt" ? `${l.at[0].toFixed(3)},${l.at[1].toFixed(3)},${l.yaw.toFixed(2)},${l.room.toFixed(5)},${l.arc.toFixed(4)}` : "floor");
const onGrid = (v: number, g: number) => Math.abs(v / g - Math.round(v / g)) < 1e-6;
/** Every search the three files' fixed expectations rest on, as text; and whether the fixed expectations hold. */
const land = (list: typeof onT): { all: string[]; holds: string[] } => {
  const all: string[] = []; const fails: string[] = [];
  const floor: string[] = [];
  for (const item of items) { const k = orderKind(item)!; const l = landingFor(list, k, serveCarry(k)); all.push(`${item}:${str(l)}`); if (l.on !== "felt") floor.push(item); }
  if (floor.join() !== "boombox") fails.push(`by the floor: ${floor.join(" ")}`);
  for (const name of ["lighter", "glass", "whiskey_bottle", "beer_bottle", "die", "peanut_bowl", "dart"]) {
    const l = landingFor(list, kindOf(name), sal); all.push(`sal.${name}:${str(l)}`);
    if (l.on !== "felt" || l.room < LANDING.clearM) fails.push(`${name} from Sal's hand`);
  }
  { const l = landingFor(list, made("box", 0.12, 0.095, 0.134), sal); all.push(`sal.camera:${str(l)}`); if (!(l.on === "felt" && l.room >= LANDING.clearLeastM && l.room < LANDING.clearM)) fails.push("tighter place"); }
  { const c = kindOf("camera"); const l = landingFor(list, c, serveStart(c)); all.push(`serve.camera:${str(l)}`);
    if (!(l.on === "felt" && l.arc < 0.2 && l.room > 0.007 && onGrid(l.at[0], LANDING.fineGridM) && onGrid(l.at[1], LANDING.fineGridM) && !(onGrid(l.at[0], LANDING.gridM) && onGrid(l.at[1], LANDING.gridM)))) fails.push("finer grid"); }
  { const from = serveStart(made("box", 0.28, 0.04, 0.04)); const r = [0.28, 0.32, 0.33].map((len) => landingFor(list, made("box", len, 0.04, 0.04), from)); r.forEach((l, i) => all.push(`stick${i}:${str(l)}`));
    if (!(r[0].on === "felt" && r[1].on === "felt" && r[2].on === "floor")) fails.push("stick"); }
  return { all, holds: fails };
};
const t0 = Date.now();
const none = land(without);
console.log("no ranking card on T's table (", Date.now() - t0, "ms ): fixed expectations that fail:", JSON.stringify(none.holds));
kindRow.size = [0.065, T, 0.09]; rc.p = [0.335, rc.p[1], 0.305]; rc.q = [0, 0, 0, 1];
const base = land(onT);
console.log("the old box on [0.335, 0.305]: fixed expectations that fail:", JSON.stringify(base.holds), "; searches that differ from no card:", base.all.filter((x, i) => x !== none.all[i]).length, "of", base.all.length);
// The rail's top by radius, from the film model (5 mm bins, tape included), read by pipeline beforehand.
const prof: [number, number][] = JSON.parse(fs.readFileSync(path.join(here, "rail_profile.film.json"), "utf8"));
const railTop = (r: number): number => { let y = 0; for (const [rr, yy] of prof) if (Math.abs(rr - r) <= 0.005) y = Math.max(y, yy); return y; };
const EYE = [0, 1.15, 0.82];
const hiddenShare = (x: number, z: number, yaw: number, wd: number, dp: number): number => {
  const c = Math.cos(yaw), s = Math.sin(yaw); let hid = 0, n = 0;
  for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) {
    const a = (i / 12 - 0.5) * wd, b = (j / 12 - 0.5) * dp;
    const P = [x + a * c + b * s, TABLE.feltY + T, z - a * s + b * c];
    n++;
    let hidden = false;
    for (let r = 0.516; r <= 0.6021 && !hidden; r += 0.002) {
      // The crossing of the sight line with the circle of radius r, between the eye and the point.
      const d = [P[0] - EYE[0], P[1] - EYE[1], P[2] - EYE[2]];
      const A = d[0] * d[0] + d[2] * d[2], B = 2 * (EYE[0] * d[0] + EYE[2] * d[2]), C = EYE[0] * EYE[0] + EYE[2] * EYE[2] - r * r;
      const disc = B * B - 4 * A * C; if (disc < 0) continue;
      const t = (-B - Math.sqrt(disc)) / (2 * A); if (t <= 0 || t >= 1) continue;
      if (EYE[1] + t * d[1] < railTop(r)) hidden = true;
    }
    if (hidden) hid++;
  }
  return hid / n;
};
const shapes = [{ name: "words", aspect: 0.1259 / 0.12 }, { name: "old", aspect: 0.09 / 0.065 }];
const boxes: { name: string; wd: number; dp: number; area: number }[] = [];
for (const sh of shapes) for (let mm = 120; mm >= 65; mm -= 5) { const wd = mm / 1000; const dp = +(wd * sh.aspect).toFixed(4); boxes.push({ name: sh.name, wd, dp, area: wd * dp }); }
boxes.sort((a, b) => b.area - a.area || (a.name === "words" ? -1 : 1));
if (only) { const [name, mm] = only.split(":"); const one = boxes.filter((b) => b.name === name && Math.round(b.wd * 1000) === Number(mm)); boxes.length = 0; boxes.push(...one); }
fs.mkdirSync(path.dirname(outFile), { recursive: true });
const report: any[] = [];
for (const bx of boxes) {
  kindRow.size = [bx.wd, T, bx.dp];
  const kind = KINDS.ranking_card;
  const cands: any[] = [];
  for (const yaw of [0, Math.PI / 2]) for (let xi = -44; xi <= 44; xi++) for (let zi = 6; zi <= 46; zi++) {
    const x = xi / 100, z = zi / 100;
    const poly = shapeAt(kind, x, z, yaw);
    if (poly.some((p) => Math.hypot(p[0], p[1]) > TABLE.feltRadius - 0.005)) continue;
    if (poly.some((p) => Math.hypot(p[0], p[1]) < LINE.potDiscRadius + 0.005)) continue;
    let gap = Infinity; let near = "";
    for (const o of others) { const g = gapBetween(poly, o.poly); if (g < gap) { gap = g; near = o.id; } if (gap < REST_CLEAR_M) break; }
    if (gap < REST_CLEAR_M) continue;
    cands.push({ x, z, yaw: Math.round((yaw * 180) / Math.PI), gapMm: +(gap * 1000).toFixed(1), near });
  }
  let same = 0; const good: any[] = [];
  for (const c of cands) {
    rc.p = [c.x, rc.p[1], c.z]; const y = (c.yaw * Math.PI) / 180; rc.q = [0, Math.sin(y / 2), 0, Math.cos(y / 2)];
    const got = land(onT);
    const differ = got.all.filter((x, i) => x !== base.all[i]).length;
    c.differ = differ; c.fails = got.holds;
    if (got.holds.length === 0) { same++; good.push({ ...c, hidden: +hiddenShare(c.x, c.z, y, bx.wd, bx.dp).toFixed(3) }); }
  }
  const row = { shape: bx.name, box: [bx.wd, bx.dp], areaCm2: +(bx.area * 1e4).toFixed(1), fit: cands.length, expectationsHold: same, searchesSameAsOldCard: cands.filter((c) => c.differ === 0).length, hiddenNone: good.filter((g) => g.hidden === 0).length, leastDiffer: cands.length ? Math.min(...cands.map((c) => c.differ ?? 0)) : null };
  console.log(JSON.stringify(row));
  report.push({ ...row, good, cands: good.length ? undefined : cands.slice(0, 80) });
  fs.writeFileSync(outFile, JSON.stringify(report, null, 1));
  const clear = good.filter((g) => g.hidden === 0);
  if (clear.length) { console.log("the card:", JSON.stringify({ box: [bx.wd, bx.dp], places: clear })); if (!process.argv.includes("--all")) break; }
}
