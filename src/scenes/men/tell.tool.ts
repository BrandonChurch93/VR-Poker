// SAL'S TELL, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// The kit (kit/02-SUBJECT.md): "He puffs faster when he is bluffing". The game puts the word sal_puffs_faster
// on his slice while he bluffs; a puff he begins while it shows plays the tell's own performance (three quick
// puffs: src/scenes/sal/built/played.ts, rule 3b). This tool plays a whole autoplayed night and, for every puff
// of his begun while the word showed, draws the built man of the rough tier on every tick of it, twice: with
// the rule, and with the word's ticks taken off the slice he is drawn from (the puff's own performance, as it
// was before the rule). It prints for each: the ticks the tell's performance was drawn, the rises of his
// upper arms' roots over the puff, the longest way a wrist goes in one tick, and his hands against the table's top.
//
// Run: npx tsx src/scenes/men/tell.tool.ts [--seed 1987] [--preset night.first]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { TELL_ACTION, TELL_PERFORMANCE, TELL_WORD, tellShowedAt } from "../sal/built/played";
import { plainName } from "../sal/built/wear";
import { handPointsOf, handsOverTop, type HandPoint } from "./answers.tool";
import { UNDER_MM } from "./handsunder.tool";
import { seatThree, type SeatedMen } from "./nightwrists.tool";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};

export interface PuffDrawn {
  /** Ticks drawn and those on which the tell's own performance was what his body drew. */
  ticks: number; tell: number;
  /** Times his shoulders went up and came down again by 2 mm or more (the mean height of his two upper arms' roots). */
  rises: number;
  /** Ticks on which each rise came down. Ordinary breathing can continue after the last puff. */
  riseTicks: number[];
  /** The most that height went over where it stood on the puff's first tick, mm. */
  riseMm: number;
  /** The longest way a wrist went in one tick, mm, and the tick. */
  wristMm: number; wristAt: number;
  /** Ticks with a hand under the table's top, and the lowest point of a hand over it, mm. */
  under: number; lowestMm: number;
}
export interface TellPuff { since: number; until: number; variant: number; cutAt: number | null; cutBy: string | null; rule: PuffDrawn; bare: PuffDrawn; ember: number[] }
export interface TellRead { preset: string; seed: number; ticks: number; shows: number; onTicks: number; puffs: number; puffsTold: TellPuff[] }

const RISE_MM = 2;
const fresh = (): PuffDrawn => ({ ticks: 0, tell: 0, rises: 0, riseTicks: [], riseMm: 0, wristMm: 0, wristAt: -1, under: 0, lowestMm: Infinity });

/** One draw of him into `into`; `state` carries what the tick before left. */
interface Carry { y0: number | null; up: boolean; low: number; wrist: Record<"L" | "R", THREE.Vector3 | null> }
const carry = (): Carry => ({ y0: null, up: false, low: 0, wrist: { L: null, R: null } });
const drawInto = (seated: SeatedMen, points: readonly HandPoint[], shoulders: readonly THREE.Object3D[], world: World, tick: number, into: PuffDrawn, c: Carry, count: boolean): void => {
  const sal = seated.men.Sal;
  const shown = sal.drawAt(world, tick);
  sal.root.updateMatrixWorld(true);
  const v = new THREE.Vector3();
  for (const side of ["L", "R"] as const) {
    seated.bones.Sal[side].getWorldPosition(v);
    const was = c.wrist[side];
    if (was && count) { const mm = was.distanceTo(v) * 1000; if (mm > into.wristMm) { into.wristMm = mm; into.wristAt = tick; } }
    c.wrist[side] = v.clone();
  }
  if (!count) return;
  into.ticks++;
  if (shown.now?.name === TELL_PERFORMANCE && shown.now?.as === "PLAYS") into.tell++;
  let y = 0;
  for (const b of shoulders) y += b.getWorldPosition(v).y * 1000;
  y /= shoulders.length;
  if (c.y0 === null) { c.y0 = y; c.low = y; }
  into.riseMm = Math.max(into.riseMm, y - c.y0);
  // A rise: up by RISE_MM over the lowest since the last one, then down again by RISE_MM under its top.
  if (!c.up) { c.low = Math.min(c.low, y); if (y - c.low >= RISE_MM) { c.up = true; c.low = y; } }
  else { c.low = Math.max(c.low, y); if (c.low - y >= RISE_MM) { c.up = false; c.low = y; into.rises++; into.riseTicks.push(tick); } }
  const over = handsOverTop(sal.root, points);
  if (over.L < -UNDER_MM || over.R < -UNDER_MM) into.under++;
  into.lowestMm = Math.min(into.lowestMm, over.L, over.R);
};

/** A whole autoplayed night; each puff begun while the word showed is drawn with the rule and bare. */
export const readTell = (seated: SeatedMen, preset: string, seed: number, mostTicks = 400_000): TellRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const sal = seated.men.Sal;
  const points = handPointsOf(sal.root);
  const shoulders: THREE.Object3D[] = [];
  const embers = new Set<THREE.MeshStandardMaterial>();
  sal.root.traverse((o) => {
    if ((o as THREE.Bone).isBone && (o.name === "upper_arm_L" || o.name === "upper_arm_R")) shoulders.push(o);
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (plainName(m.name) === "clay_ember") embers.add(m as THREE.MeshStandardMaterial);
    }
  });
  const ember = Array.from(embers)[0];
  if (!ember) throw new Error("Sal: no cigar ember");
  if (shoulders.length !== 2) throw new Error("Sal: no bones upper_arm_L and upper_arm_R");
  const out: TellRead = { preset, seed, ticks: 0, shows: 0, onTicks: 0, puffs: 0, puffsTold: [] };
  // The slice he is drawn from with the word's ticks taken off: the puff's own performance, as before the rule.
  const bareOf = (w: World): World => ({ ...w, men: { ...w.men, Sal: { ...w.men.Sal, tellSince: {}, tellUntil: {} } } }) as World;
  let last = -1, wasOn = false;
  let cur: TellPuff | null = null, cr = carry(), cb = carry();
  for (let n = 0; n < mostTicks && !world.game.over; n++) {
    night.engine.step(1);
    const s = world.men.Sal;
    const on = s.tells.includes(TELL_WORD);
    if (on) out.onTicks++;
    if (on && !wasOn) out.shows++;
    wasOn = on;
    if (cur && (s.actionSince !== cur.since || world.tick >= cur.until)) {
      if (world.tick < cur.until) { cur.cutAt = world.tick; cur.cutBy = s.action; }
      // The step he leaves it on is read too: where a cut jumps, it jumps here.
      drawInto(seated, points, shoulders, world, world.tick, cur.rule, cr, false);
      drawInto(seated, points, shoulders, bareOf(world), world.tick, cur.bare, cb, false);
      cur = null;
    }
    if (s.action === TELL_ACTION && s.actionSince !== last && world.tick < s.actionUntil) {
      last = s.actionSince;
      out.puffs++;
      if (tellShowedAt(s, s.actionSince)) {
        cur = { since: s.actionSince, until: s.actionUntil, variant: s.variant, cutAt: null, cutBy: null, rule: fresh(), bare: fresh(), ember: [] };
        cr = carry(); cb = carry();
        out.puffsTold.push(cur);
      }
    }
    if (cur) {
      drawInto(seated, points, shoulders, world, world.tick, cur.rule, cr, true);
      // Sample the material before the comparison draw replaces it, including the tail under speech.
      cur.ember.push(ember.emissiveIntensity);
      drawInto(seated, points, shoulders, bareOf(world), world.tick, cur.bare, cb, true);
    }
  }
  out.ticks = world.tick;
  return out;
};

const sayDrawn = (d: Readonly<PuffDrawn>): string =>
  `the tell's own on ${d.tell} of ${d.ticks} ticks, ${d.rises} rises of his shoulders (most ${d.riseMm.toFixed(1)} mm), a wrist ${d.wristMm.toFixed(1)} mm in a tick at most, a hand under the top on ${d.under} ticks (lowest ${Number.isFinite(d.lowestMm) ? d.lowestMm.toFixed(1) : "none over the table"} mm over it)`;
export const sayTell = (r: Readonly<TellRead>): string[] => [
  `${r.preset}, seed ${r.seed}, ${r.ticks} ticks: the word showed ${r.shows} times, on ${r.onTicks} ticks; ${r.puffs} puffs, ${r.puffsTold.length} begun while it showed`,
  ...r.puffsTold.flatMap((p) => [
    `puff from tick ${p.since} (variant ${p.variant}, ${p.until - p.since} ticks${p.cutAt === null ? "" : `, cut at ${p.cutAt} by "${p.cutBy}"`})`,
    `\twith the rule: ${sayDrawn(p.rule)}`,
    `\twithout it:    ${sayDrawn(p.bare)}`,
  ]),
];

const main = async (): Promise<void> => {
  await readTheList();
  const seated = await seatThree("rough");
  for (const line of sayTell(readTell(seated, arg("preset") ?? "night.first", Number(arg("seed") ?? 1987)))) console.log(line);
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("tell.tool.ts")) void main();
