// world.men.Vince.headDrawn AND world.men.Donnie.headDrawn STAND WHERE EACH MAN'S HEAD IS DRAWN (the lead's
// B2943 (2), B2948, B3017 (4), B3338 (1) and B3369; Dec 7 and 8, 2026).
//
// The hands' head ball, the shop's clippers and aim and the table's fan have to read where a built man's head IS.
// The slice they had, world.men.<man>.head, is the stand-in puppet's head (src/scenes/sal/puppet/system.ts), not
// the pose the built man is drawn with. Sal has the second slice, headDrawn { p, q, halfM, radiusM, next }, from
// Sal's second (src/scenes/sal/puppet/drawnhead.ts; tests/scene.sal.head-slice.test.ts). These are Vince's and
// Donnie's.
//
// THE DRAWN HEAD'S MIDDLE (B2948): the middle of the box of the drawn head's skin (the meshes head and hair; no
// neck's skirt is marked in these two head files), read here from the head file of the tier that is drawn, in the
// head root's own axes, and carried by the head's root as the built man is drawn on the tick.
// THE GAME'S PAGE DRAWS THE FACE SMOOTH (src/scenes/<man>/built/index.ts: `stepped` false), so the men are drawn
// smooth here and the slice is read AS THE WORLD HOLDS IT. The built men here are given the baked faces of their
// lines from disk, as the page's are.
//
// THE BARS, said before anything was measured (the lead's B843 (2): not tuned toward):
//   1. (B2943 (2)) on both tiers, every tick from 1 to 400 of night.later, seed 1987: `p` within 30 mm of the drawn
//      head's middle; the slice's largest move in one tick no more than the drawn head's largest plus 5 mm; `q`
//      within the turn that moves the crown 20 mm (Sal's row's bar for the turn); `next`, read on the tick before,
//      within 30 mm on every tick on which no action of his starts (on a tick his state changes the state of the
//      tick before cannot know it: those ticks are printed, with no bar).
//   2. (B2948) every tick of the whole nights of seeds 2, 1987 and 3 (night.first, rough, the sound's list read,
//      B810): `p` within 15 mm of the drawn head's middle; the slice's largest move in one tick no more than the
//      drawn head's own largest. From one read of each night, two rows (the lead's B3435): the 15 mm row, and the
//      move row.
//   3. the read is Sal's second's (src/scenes/sal/puppet/drawnhead.ts): not listed among his row's fields, so the
//      state's bytes are the same whether it was read or not; asked twice in a tick it says the same; its half sizes
//      are the head's table's and its radius the least of them.
//   4. the head's tables (src/scenes/<man>/built/head.json) are what src/scenes/men/headtable.tool.ts gives from the
//      body's and the head's files, and the sum's own copy of the reach's `lookTickBefore` gives what the reach's gives.
//   5. WHAT THE SUM LEAVES OUT, MEASURED, no bar (ticks 1 to 3,000 of night.first, seed 1987, rough): the file of the
//      line he says (the system holds none). Printed: how far p stands as the world holds it, with the lines' files
//      given to the sum, and with the drawn pose given too; and the same sum asked in steps against the man drawn in
//      steps.
//   6. THE TWO TABLES (the lead's B3408 (1): "the late step's count and the laugh's trunk turns as tables"; said Dec 8,
//      2026, before the nights were read with them): on every tick of the three whole nights the pose the sum lays
//      (src/scenes/men/latestep.ts, from head.json's `late`) is the clip and the step the drawer draws: 0 ticks
//      differ. head.json's `late` is the rough body's reach's own (`Reach.lateTable`), and the count from it gives the
//      reach's own count (`lateOf`) on a grid of tops over the table for every clip of a push. The laugh's size the
//      sum lays against the drawer's is printed with no bar (the drawer lays less where an arm cannot follow the
//      trunk: src/scenes/men/laughover.ts; the sum lays the size whole).
//      KNOWN (the lead's B3435), MEASURED Dec 8, 2026: the late steps' table is the ROUGH body's, the tier the game's
//      page draws. The film body's lengths stand off it by 3.77 mm at the most for Vince and 0.33 mm for Donnie
//      (head.json, `lateM`): on the film tier a push whose way stands that near a whole count of steps is counted a
//      step more or fewer than the film man is drawn. No row here reads the pose on the film tier over a push.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headDrawnAt as donnieHeadAt, headLaidAt as donnieLaidAt } from "../src/scenes/donnie/built/headdrawn";
import donnieTable from "../src/scenes/donnie/built/head.json";
import { lookTickBeforeOf } from "../src/scenes/men/headsum";
import { HEAD_TABLE_MEN, headTableFile, headTableText } from "../src/scenes/men/headtable.tool";
import { LATE_PUSH_KINDS, LATE_TOP, lateOnTop, type LateTable } from "../src/scenes/men/latestep";
import { lookTickBefore, PUSH_KINDS, TOP } from "../src/scenes/men/reach";
import { lineOnDisk, repoPath } from "../src/scenes/sal/built/testing";
import { headDrawnAt as vinceHeadAt, headLaidAt as vinceLaidAt } from "../src/scenes/vince/built/headdrawn";
import vinceTable from "../src/scenes/vince/built/head.json";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man, type Seated, type Tier } from "./men.reach.helpers";

const WITHIN_400_M = 0.03;
const MOVE_OVER_400_M = 0.005;
const CROWN_WITHIN_M = 0.02;
const WITHIN_NIGHT_M = 0.015;
/** The lead's B3525 (2): over the ticks of a line he says, the sum within this of the drawn head's point. 0.05 mm. */
const LINE_WITHIN_M = 0.00005;
const mm = (m: number): string => (m * 1000).toFixed(1);
/** A move, to the thousandth of a millimetre: the two largest moves are held against each other (the lead's B3435: "no number is rounded to pass"). */
const mm2 = (m: number): string => (m * 1000).toFixed(3);
/** To the thousandth of a millimetre: the line bar is 0.05 mm (the lead's B3435: "no number is rounded to pass"). */
const mm3 = (m: number): string => (m * 1000).toFixed(3);

type Read = { p: number[]; q: number[]; halfM: number[]; radiusM: number; next?: { p: number[]; q: number[] } };
type Shown = { now: { name: string; step: number }; drawn: { name: string; step: number; as: string }; laughOver?: number };
type BuiltHead = { root: THREE.Object3D; stepped: boolean; head: { root: THREE.Object3D }; drawAt(world: World, tick: number): Shown };
const LAID = { Vince: vinceLaidAt, Donnie: donnieLaidAt } as const;

/** The file of a man's part with its blob as git names it (the lead's B1774 (3), B1854 (3)). */
const fileOf = (who: Man, part: "body" | "head", tier: Tier): string => {
  const file = `public/assets/men/${who.toLowerCase()}-${part}.${tier}.glb`;
  return `${file} blob ${execFileSync("git", ["hash-object", repoPath(...file.split("/"))], { encoding: "utf8" }).trim()}`;
};

/** The middle and the half height of the box of the head's skin in the head root's own axes, from the head as it was loaded. */
const boxOf = (man: BuiltHead): { middle: THREE.Vector3; halfY: number } => {
  man.root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const p = new THREE.Vector3();
  man.head.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh.name !== "head" && mesh.name !== "hair")) return;
    const skirt = typeof mesh.userData?.skirtBelowY === "number" ? (mesh.userData.skirtBelowY as number) : -Infinity;
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) {
      p.fromBufferAttribute(at as THREE.BufferAttribute, i);
      if (p.y < skirt) continue;
      box.expandByPoint(man.head.root.worldToLocal(mesh.localToWorld(p)));
    }
  });
  return { middle: box.getCenter(new THREE.Vector3()), halfY: box.getSize(new THREE.Vector3()).y / 2 };
};

const seats = new Map<Tier, Promise<{ seated: Seated; box: Record<Man, { middle: THREE.Vector3; halfY: number }> }>>();
/** Both men from the files of a tier, on their seats, drawn smooth as the game's page draws them, and each head's box. */
const seatOf = (tier: Tier) => {
  let made = seats.get(tier);
  if (!made) {
    made = (async () => {
      const seated = await seatMen(tier);
      const box = {} as Record<Man, { middle: THREE.Vector3; halfY: number }>;
      for (const who of MEN) {
        const man = seated.men[who] as unknown as BuiltHead;
        box[who] = boxOf(man);
        man.stepped = false;
      }
      return { seated, box };
    })();
    seats.set(tier, made);
  }
  return made;
};

interface Sum {
  ticks: number;
  /** Ticks on which the world held no headDrawn for him. */
  none: number;
  over: number;
  far: number;
  farAt: number;
  mean: number;
  moveSlice: number;
  moveSliceAt: number;
  moveDrawn: number;
  moveDrawnAt: number;
  crown: number;
  crownAt: number;
  /** `next` read on the tick before: on the ticks no action of his starts, and on the ticks one starts. */
  nextTicks: number;
  nextFar: number;
  nextFarAt: number;
  nextOver: number;
  startTicks: number;
  startFar: number;
  startFarAt: number;
  startOver: number;
  /** The old slice (`head`, the stand-in's): how far it stands from the drawn head's middle. */
  oldMean: number;
  oldFar: number;
  /** Ticks the drawer draws another step than his book's (the reach's later step of a push's clip), and ticks the pose the sum lays is not the clip and step drawn. */
  late: number;
  poseOff: number;
  poseOffAt: number;
  /** Ticks the drawer lays a laugh over his action; ticks the size the sum lays is not the drawer's (by over 1e-9), the most the two differ, and the most p stands off on those ticks. */
  laugh: number;
  laughOff: number;
  laughOffMost: number;
  laughOffFar: number;
  /**
   * p against the POINT of the drawn head where the table's box's middle is (head.json, `middleOwn`: the point the sum
   * sums), by the line he says on the tick (the lead's B3455 (2), B3525 (2)), and on the ticks he says none.
   */
  lines: Record<string, { ticks: number; far: number; farAt: number }>;
  quiet: { ticks: number; far: number; farAt: number };
}

/** A night stepped tick by tick; on every tick each man is drawn and the world's slice of his head read against the drawn head. */
const readNight = async (tier: Tier, preset: string, seed: number, ticks: number | undefined, within: number): Promise<{ over: boolean; endTick: number; of: Record<Man, Sum> }> => {
  const { seated, box } = await seatOf(tier);
  forgetNoSteps();
  seated.enter();
  await readTheList();
  const night = startNight({ preset: preset as never, seed, mode: "capture", ...(ticks === undefined ? { autoplay: true } : {}) });
  const world = (): World => night.engine.world as World;
  const of = {} as Record<Man, Sum>;
  for (const who of MEN) of[who] = { ticks: 0, none: 0, over: 0, far: 0, farAt: -1, mean: 0, moveSlice: 0, moveSliceAt: -1, moveDrawn: 0, moveDrawnAt: -1, crown: 0, crownAt: -1, nextTicks: 0, nextFar: 0, nextFarAt: -1, nextOver: 0, startTicks: 0, startFar: 0, startFarAt: -1, startOver: 0, oldMean: 0, oldFar: 0, late: 0, poseOff: 0, poseOffAt: -1, laugh: 0, laughOff: 0, laughOffMost: 0, laughOffFar: 0, lines: {}, quiet: { ticks: 0, far: 0, farAt: -1 } };
  const sliceWas: Record<Man, number[] | null> = { Vince: null, Donnie: null };
  const drawnWas: Record<Man, THREE.Vector3 | null> = { Vince: null, Donnie: null };
  const nextWas: Record<Man, number[] | null> = { Vince: null, Donnie: null };
  const sinceWas: Record<Man, number> = { Vince: -1, Donnie: -1 };
  const middle = new THREE.Vector3(), point = new THREE.Vector3(), crown = new THREE.Vector3(), up = new THREE.Vector3(), turn = new THREE.Quaternion(), q = new THREE.Quaternion();
  const until = ticks === undefined ? 400000 : ticks;
  for (let n = 0; n < until && !world().game.over; n++) {
    night.engine.step(1);
    const w = world();
    for (const who of MEN) {
      const s = of[who];
      const man = seated.men[who] as unknown as BuiltHead;
      const shown = man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      man.head.root.localToWorld(middle.copy(box[who].middle));
      s.ticks++;
      // The two tables: the pose the sum lays against the one drawn, and the laugh's size.
      const laidBySum = LAID[who](w, w.tick, config);
      if (shown.drawn.name !== shown.now.name || shown.drawn.step !== shown.now.step) s.late++;
      if (laidBySum.name !== shown.drawn.name || laidBySum.step !== shown.drawn.step) {
        s.poseOff++;
        if (s.poseOffAt < 0) s.poseOffAt = w.tick;
      }
      const laughDrawn = shown.laughOver ?? 0;
      if (laughDrawn > 0) s.laugh++;
      const laughApart = Math.abs(laughDrawn - laidBySum.laugh);
      if (laughApart > 1e-9) {
        s.laughOff++;
        s.laughOffMost = Math.max(s.laughOffMost, laughApart);
      }
      const state = w.men[who] as unknown as { head?: number[]; headDrawn?: Read; actionSince: number };
      if (state.head) {
        const d = Math.hypot(state.head[0]! - middle.x, state.head[1]! - middle.y, state.head[2]! - middle.z);
        s.oldMean += d;
        s.oldFar = Math.max(s.oldFar, d);
      }
      if (drawnWas[who]) {
        const d = drawnWas[who]!.distanceTo(middle);
        if (d > s.moveDrawn) { s.moveDrawn = d; s.moveDrawnAt = w.tick; }
      }
      drawnWas[who] = (drawnWas[who] ?? new THREE.Vector3()).copy(middle);
      const read = state.headDrawn;
      if (!read) {
        s.none++;
        sliceWas[who] = null;
        nextWas[who] = null;
        sinceWas[who] = state.actionSince;
        continue;
      }
      const p = read.p;
      const d = Math.hypot(p[0]! - middle.x, p[1]! - middle.y, p[2]! - middle.z);
      // The line he says: p against the drawn head's point where the table's box's middle is.
      man.head.root.localToWorld(point.fromArray(TABLES[who].middleOwn));
      const dp = Math.hypot(p[0]! - point.x, p[1]! - point.y, p[2]! - point.z);
      const lineId = (w.men[who] as unknown as { lineId: string | null }).lineId;
      const said = lineId ? (s.lines[lineId] ??= { ticks: 0, far: 0, farAt: -1 }) : s.quiet;
      said.ticks++;
      if (dp > said.far) { said.far = dp; said.farAt = w.tick; }
      if (laughApart > 1e-9) s.laughOffFar = Math.max(s.laughOffFar, d);
      s.mean += d;
      if (d > within) s.over++;
      if (d > s.far) { s.far = d; s.farAt = w.tick; }
      if (sliceWas[who]) {
        const was = sliceWas[who]!;
        const moved = Math.hypot(p[0]! - was[0]!, p[1]! - was[1]!, p[2]! - was[2]!);
        if (moved > s.moveSlice) { s.moveSlice = moved; s.moveSliceAt = w.tick; }
      }
      sliceWas[who] = [p[0]!, p[1]!, p[2]!];
      // The turn: how far the crown (the top of the box, over its middle) is carried off by the slice's turn against the drawn head's.
      man.head.root.getWorldQuaternion(turn);
      crown.set(0, box[who].halfY, 0).applyQuaternion(turn);
      up.set(0, box[who].halfY, 0).applyQuaternion(q.set(read.q[0]!, read.q[1]!, read.q[2]!, read.q[3]!));
      const c = crown.distanceTo(up);
      if (c > s.crown) { s.crown = c; s.crownAt = w.tick; }
      // `next` as it was read on the tick before, against the head drawn on this tick.
      const nx = nextWas[who];
      if (nx) {
        const dn = Math.hypot(nx[0]! - middle.x, nx[1]! - middle.y, nx[2]! - middle.z);
        if (state.actionSince === w.tick && sinceWas[who] !== state.actionSince) {
          s.startTicks++;
          if (dn > within) s.startOver++;
          if (dn > s.startFar) { s.startFar = dn; s.startFarAt = w.tick; }
        } else {
          s.nextTicks++;
          if (dn > within) s.nextOver++;
          if (dn > s.nextFar) { s.nextFar = dn; s.nextFarAt = w.tick; }
        }
      }
      sinceWas[who] = state.actionSince;
      const next = read.next;
      nextWas[who] = next ? [next.p[0]!, next.p[1]!, next.p[2]!] : null;
    }
  }
  seated.leave();
  for (const who of MEN) {
    of[who].mean /= Math.max(1, of[who].ticks - of[who].none);
    of[who].oldMean /= Math.max(1, of[who].ticks);
  }
  return { over: world().game.over, endTick: world().tick, of };
};

/** No bar: how far p stands from the drawn head's point where the table's box's middle is, on the ticks he says a line and on the ticks he says none. */
const saidLines = (s: Sum): string => {
  const rows = Object.entries(s.lines);
  const ticks = rows.reduce((n, [, l]) => n + l.ticks, 0);
  const worst = rows.reduce<[string, { ticks: number; far: number; farAt: number }] | null>((m, r) => (!m || r[1].far > m[1].far ? r : m), null);
  return (
    `p from the drawn head's point where the table's box's middle is, on the ${ticks} ticks he says one of ${rows.length} lines ${worst ? `${mm3(worst[1].far)} mm at the most (${worst[0]}, tick ${worst[1].farAt})` : "none said"}` +
    `, over 0.05 mm on ${rows.filter(([, l]) => l.far > LINE_WITHIN_M).length} of the ${rows.length} lines; on the ${s.quiet.ticks} ticks he says none ${mm3(s.quiet.far)} mm at the most (tick ${s.quiet.farAt})`
  );
};

const saidOf = (who: Man, tier: Tier, s: Sum, within: number): string =>
  `MEASURED ${who}, ${tier} (${fileOf(who, "head", tier)}; ${fileOf(who, "body", tier)}), ${s.ticks} ticks: world.men.${who}.headDrawn ` +
  (s.none === s.ticks
    ? `IS NOT THERE on ${s.none} of ${s.ticks} ticks`
    : `p a mean ${mm(s.mean)} mm from the drawn head's middle, ${mm(s.far)} mm at the most (tick ${s.farAt}), over ${mm(within)} mm on ${s.over} ticks${s.none > 0 ? `, not there on ${s.none}` : ""}; its largest move in a tick ${mm2(s.moveSlice)} mm (tick ${s.moveSliceAt}), the drawn head's ${mm2(s.moveDrawn)} mm (tick ${s.moveDrawnAt}); ` +
      `q carries the crown ${mm(s.crown)} mm off the drawn head's at the most (tick ${s.crownAt}); next, read the tick before: ${mm(s.nextFar)} mm at the most (tick ${s.nextFarAt}), over ${mm(within)} mm on ${s.nextOver} of ${s.nextTicks} ticks no action of his starts on; on the ${s.startTicks} ticks one starts ${mm(s.startFar)} mm at the most (tick ${s.startFarAt}), over on ${s.startOver}`) +
  `. The old slice (head, the stand-in's): a mean ${mm(s.oldMean)} mm from it, ${mm(s.oldFar)} mm at the most.` +
  ` The tables: the drawer draws a later step of a push's clip on ${s.late} ticks; the pose the sum lays is not the one drawn on ${s.poseOff} ticks${s.poseOff > 0 ? ` (the first: tick ${s.poseOffAt})` : ""}; ` +
  `a laugh is laid over his action on ${s.laugh} ticks, the size the sum lays is not the drawer's on ${s.laughOff}${s.laughOff > 0 ? ` (${s.laughOffMost.toFixed(3)} of the whole at the most; p ${mm(s.laughOffFar)} mm off at the most on them)` : ""}.` +
  ` The line he says: ${saidLines(s)}.`;

describe("world.men.{Vince, Donnie}.headDrawn stands where each man's head is drawn (the lead's B2943 (2), B2948, B3338 (1), B3369)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`ticks 1 to 400 of night.later, seed 1987, ${tier}, drawn smooth as the game's page draws: p within 30 mm, the largest move in a tick no more than the drawn head's plus 5 mm, q within the turn that moves the crown 20 mm, next within 30 mm where no action starts`, async () => {
      const night = await readNight(tier, "night.later", 1987, 400, WITHIN_400_M);
      for (const who of MEN) console.log(saidOf(who, tier, night.of[who], WITHIN_400_M));
      for (const who of MEN) {
        const s = night.of[who];
        expect(s.ticks, `${who}: the ticks read`).toBe(400);
        expect(s.none, `${who}: ticks on which world.men.${who}.headDrawn is not there`).toBe(0);
        expect(s.over, `${who}: ticks p stands over 30 mm from the drawn head's middle (the most ${mm(s.far)} mm, tick ${s.farAt})`).toBe(0);
        expect(s.moveSlice, `${who}: the slice's largest move in a tick (tick ${s.moveSliceAt}) against the drawn head's ${mm(s.moveDrawn)} mm plus 5 mm`).toBeLessThanOrEqual(s.moveDrawn + MOVE_OVER_400_M);
        expect(s.crown, `${who}: the crown carried off by q (tick ${s.crownAt})`).toBeLessThanOrEqual(CROWN_WITHIN_M);
        expect(s.nextOver, `${who}: ticks no action starts on with next over 30 mm (the most ${mm(s.nextFar)} mm, tick ${s.nextFarAt})`).toBe(0);
      }
    }, 240_000);
  }

  // THE 15 mm ROW'S MARK OF B3413 IS STRUCK HERE; THE MOVE ROW IS CARRIED ALONE, NOT MET BY NAME (the lead's B3413,
  // Dec 8, 2026: "the whole-night row carried as a NOT MET mark that names B3413, both causes and their numbers ...
  // strike the mark in a later commit, red first"; B3408 (1): "go on with try 2 (the late step's count and the laugh's
  // trunk turns as tables); the 15 mm bar stands"; B3435: "From one read of each night (seeds 2, 1987, 3) two rows: the
  // 15 mm row's NOT MET mark is struck only if all three seeds read 0 ticks over 15 mm on the commit you push; the move
  // row is carried alone as NOT MET by name with its number ... No bar is moved and no number is rounded to pass").
  // The three nights read whole (night.first, rough, list read; vince-head.rough.glb blob f12b7c71, vince-body.rough.glb
  // blob 7f999dd3, donnie-head.rough.glb blob 87ba5dbd, donnie-body.rough.glb blob 1d932e15), p from the drawn head's
  // middle, BEFORE (MEASURED Dec 8, 2026, 1:46 to 1:59 AM MT) > WITH THE TWO TABLES (MEASURED 2:14 to 2:31 AM MT):
  //   seed 2 (71,632 ticks):     Vince 32.8 mm at the most, over 15 mm on 206 ticks > 4.3 mm (tick 16572), 0 ticks;
  //                              Donnie 53.0 mm, 81 ticks > 7.1 mm (tick 26995), 0 ticks.
  //   seed 1987 (122,309 ticks): Vince 32.8 mm, 199 ticks > 4.3 mm (tick 30578), 0 ticks;
  //                              Donnie 35.6 mm, 246 ticks > 7.3 mm (tick 28683), 0 ticks.
  //   seed 3 (102,170 ticks):    Vince 32.8 mm, 375 ticks > 4.3 mm (tick 90743), 0 ticks;
  //                              Donnie 48.2 mm, 64 ticks > 7.2 mm (tick 1311), 0 ticks.
  // THE TWO CAUSES, each a part the sum left out, and what the sum has for each now:
  //   1. Vince: the reach's later step of a push's clip (src/scenes/men/reach.ts, `drawnOf`). MEASURED seed 2, ticks
  //      32179 to 32181: raise.2 drawn on its step 20 where his book says step 22; the sum 29.5 to 32.8 mm off.
  //      NOW: src/scenes/men/latestep.ts counts the step from head.json's `late` (the reach's own numbers).
  //   2. Donnie: his laugh laid over the action he is in (src/scenes/men/laughover.ts). MEASURED seed 2, ticks 4331 to
  //      4359: a laugh laid whole under the line D1.r02, the sum 41.4 to 53.0 mm off; on tick 4360, the laugh over, 1.4 mm.
  //      NOW: the sum lays the laugh's turns of spine_1, spine_2 and chest (src/scenes/men/headsum.ts, `standOver`).
  // THE MOVE ROW, NOT MET (B3413, B3435, B3455 (1)), the slice's largest move in a tick against the drawn head's own
  // largest, both on the same tick. MEASURED 5:23 to 5:40 AM MT, Dec 8, 2026, with the line's nods, lifts and beats
  // in the sum (the mend of B3525 (2)), on a scratch of that mend before its commit:
  //   seed 2:    Vince 29.724 against 29.694 mm (tick 33592), over; Donnie 41.855 against 41.879 mm (tick 4360).
  //   seed 1987: Vince 50.812 against 50.745 mm (tick 35200), over; Donnie 31.725 against 31.732 mm (tick 38952).
  //   seed 3:    Vince 50.805 against 50.737 mm (tick 50784), over; Donnie 27.344 against 27.359 mm (tick 27864).
  // Vince is over on all three, Donnie on none. BEFORE that mend (2:14 to 2:36 AM MT): Vince 29.72 against 29.69,
  // 50.81 against 50.74, 50.80 against 50.74; Donnie 41.82 against 41.88, 31.72 against 31.73, and on seed 3
  // 27.364 against 27.359 mm, 0.005 mm over.
  // Its cause, MEASURED on seed 2's tick 33592 (2:28 AM MT): head.json holds the FILM head's box, whose middle stands
  // 1.14 mm from the rough head's that this row reads; the point of the drawn rough head where the film box's middle
  // is moves 29.729 mm on that tick, the slice 29.724 mm, the rough head's own middle 29.694 mm.
  // The bars are the lead's (B2948) and stand: 15 mm on every tick, and no larger move than the drawn head's own.
  // ONE READ OF EACH NIGHT, TWO ROWS: the second row reads what the first read (run alone it reads the night itself).
  const nights = new Map<number, ReturnType<typeof readNight>>();
  const nightOf = (seed: number): ReturnType<typeof readNight> => {
    let read = nights.get(seed);
    if (!read) {
      const t0 = performance.now();
      read = readNight("rough", "night.first", seed, undefined, WITHIN_NIGHT_M).then((night) => {
        console.log(`MEASURED night.first seed ${seed}, rough, list read: ${night.over ? "over" : "NOT over"} at tick ${night.endTick}, ${((performance.now() - t0) / 1000).toFixed(1)} s`);
        for (const who of MEN) console.log(saidOf(who, "rough", night.of[who], WITHIN_NIGHT_M));
        return night;
      });
      nights.set(seed, read);
    }
    return read;
  };
  /** The move row's numbers in its own text (the lead's B3455 (1)), as MEASURED above with the mend of B3525 (2). */
  const MOVE_OVER: Record<number, string> = { 2: "Vince 29.724 against 29.694 mm", 1987: "Vince 50.812 against 50.745 mm", 3: "Vince 50.805 against 50.737 mm" };
  for (const seed of [2, 1987, 3]) {
    it(`every tick of the whole night of seed ${seed} (night.first, rough, list read), drawn smooth: p within 15 mm of the drawn head's middle, and the pose the sum lays the clip and step drawn`, async () => {
      const night = await nightOf(seed);
      expect(night.over, "the night is over").toBe(true);
      for (const who of MEN) {
        const s = night.of[who];
        expect(s.none, `${who}: ticks on which world.men.${who}.headDrawn is not there`).toBe(0);
        expect(s.over, `${who}: ticks p stands over 15 mm from the drawn head's middle (the most ${mm(s.far)} mm, tick ${s.farAt})`).toBe(0);
        expect(s.poseOff, `${who}: ticks the pose the sum lays is not the clip and step drawn (the first: tick ${s.poseOffAt})`).toBe(0);
      }
    }, 900_000);

    it.fails(`NOT MET (B3413, B3435, B3455 (1); read on the line: ${MOVE_OVER[seed]}): the whole night of seed ${seed} (night.first, rough, list read), drawn smooth: the slice's largest move in a tick no more than the drawn head's own`, async () => {
      const night = await nightOf(seed);
      for (const who of MEN) {
        const s = night.of[who];
        expect(s.moveSlice, `${who}: the slice's largest move in a tick, ${mm2(s.moveSlice)} mm (tick ${s.moveSliceAt}), against the drawn head's own ${mm2(s.moveDrawn)} mm (tick ${s.moveDrawnAt})`).toBeLessThanOrEqual(s.moveDrawn);
      }
    }, 900_000);
  }

  // THE LINE HE SAYS (the lead's B3455 (2), B3525 (2): "a row red first (the sum from the drawn head's point within
  // 0.05 mm over F1.33's ticks on seed 3), then the mend that gives the sum the line's file"). The row was red first,
  // marked expected-fail by name: MEASURED before the mend, 5:15 AM MT, Dec 8, 2026, seed 3 (102,170 ticks), the 472
  // ticks Donnie says F1.33 (a laugh of 27 beats): the sum 2.867 mm at the most from the drawn head's point where
  // the table's box's middle is (tick 27588), against 0.05 mm. The sum held no line's file, so the face player laid
  // none of its nods and lifts on his head's pitch and none of its beats on his breath.
  // THE MEND (src/scenes/men/headsum.ts, `lineFileOf`): what the face player reads of a line's file for the head's
  // turn and the breath is numbers in the head's table (head.json, `lines`, made by headtable.tool.ts from
  // public/faces), given to it as a file of that line that holds nothing else; the sum opens no file. MEASURED with
  // it, 5:23 to 5:40 AM MT, on a scratch of the mend before its commit: 0.013 mm at the most on the 472 ticks (tick
  // 27532). The row reads the night the rows above read (run alone it reads the night itself); the point is the one
  // the sum sums (head.json, `middleOwn`, the film head's box's middle) on the head as drawn, so the rough head's own
  // middle is not in it. PRINTED BESIDE IT, NO BAR, in each man's line of every whole night above: the same distance
  // over every line he says and over the ticks he says none.
  it("Donnie's line F1.33 on the whole night of seed 3 (night.first, rough, list read), drawn smooth: on every tick he says it p stands within 0.05 mm of the drawn head's point where the table's box's middle is (B3525 (2); it was NOT MET until the sum was given the line's nods, lifts and beats: 2.867 mm at the most on the 472 ticks, tick 27588)", async () => {
    const night = await nightOf(3);
    const said = night.of.Donnie.lines["F1.33"];
    expect(said?.ticks ?? 0, "ticks Donnie says F1.33 on the night of seed 3").toBeGreaterThan(0);
    console.log(`MEASURED Donnie, rough (${fileOf("Donnie", "head", "rough")}; ${fileOf("Donnie", "body", "rough")}), night.first seed 3, the ${said!.ticks} ticks he says F1.33: p ${mm3(said!.far)} mm at the most from the drawn head's point (tick ${said!.farAt})`);
    expect(said!.far, `p ${mm3(said!.far)} mm from the drawn head's point at the most on the ${said!.ticks} ticks he says F1.33 (tick ${said!.farAt})`).toBeLessThanOrEqual(LINE_WITHIN_M);
  }, 900_000);
});

const TABLES = { Vince: vinceTable, Donnie: donnieTable } as const;
const SUMS = { Vince: vinceHeadAt, Donnie: donnieHeadAt } as const;

describe("the read of world.men.{Vince, Donnie}.headDrawn and the tables it is summed from", () => {
  it("the read is not listed among his row's fields, the state's bytes are the same before and after it is read, asked twice in a tick it says the same, and its sizes are the head's table's", () => {
    const night = startNight({ preset: "night.later", seed: 1987, mode: "capture" });
    for (let i = 0; i < 120; i++) night.engine.step(1);
    const w = night.engine.world as World;
    for (const who of MEN) {
      const row = w.men[who] as unknown as { headDrawn?: Read };
      expect(Object.keys(row).includes("headDrawn"), `${who}: headDrawn among the listed fields of his row`).toBe(false);
      const before = JSON.stringify(w.men[who]);
      const read = row.headDrawn!;
      expect(read, `${who}: world.men.${who}.headDrawn`).toBeTruthy();
      const first = { p: [...read.p], q: [...read.q], next: [...read.next!.p] };
      const again = { p: [...row.headDrawn!.p], q: [...row.headDrawn!.q], next: [...row.headDrawn!.next!.p] };
      expect(again, `${who}: asked twice in a tick`).toEqual(first);
      expect(JSON.stringify(w.men[who]), `${who}: the bytes of his row after the read`).toBe(before);
      expect([...first.p, ...first.q, ...first.next].every(Number.isFinite), `${who}: its numbers`).toBe(true);
      expect(Math.abs(Math.hypot(...first.q) - 1), `${who}: q's length off 1`).toBeLessThan(1e-9);
      const table = TABLES[who];
      expect([...read.halfM], `${who}: halfM against ${headTableFile(who.toLowerCase())}`).toEqual(table.halfM);
      expect(read.radiusM, `${who}: radiusM`).toBe(Math.min(...table.halfM));
      console.log(`MEASURED ${who} at tick ${w.tick} of night.later, seed 1987: p (${first.p.map((v) => v.toFixed(4)).join(", ")}), q (${first.q.map((v) => v.toFixed(4)).join(", ")}), halfM ${read.halfM.join(", ")}, radiusM ${read.radiusM}; the bytes of his row ${before.length} letters, the same after the read`);
    }
  });

  it("each man's head.json is what the tool gives from his body's and his head's files (both tiers read; the film head's box, the rough head's stand-off written in it)", async () => {
    for (const man of HEAD_TABLE_MEN) {
      const file = headTableFile(man);
      const text = await headTableText(man);
      expect(readFileSync(file, "utf8") === text, `${file} is not what the files give: run npx tsx src/scenes/men/headtable.tool.ts`).toBe(true);
      const t = JSON.parse(text) as { from: Record<string, string>; roughApart: { middleM: number; halfM: number } };
      console.log(`MEASURED ${file}: equal to the tool's text (${text.length} letters); from ${Object.values(t.from).join("; ")}; the rough head's box stands ${mm(t.roughApart.middleM)} mm (middle) and ${mm(t.roughApart.halfM)} mm (half sizes) off the film head's`);
    }
  }, 120_000);

  it("head.json's late steps' table is the rough body's reach's own, and the count from it gives the reach's count on a grid of tops for every clip of a push", async () => {
    const { seated } = await seatOf("rough");
    expect([...LATE_PUSH_KINDS].sort(), "the kinds of a push").toEqual([...PUSH_KINDS].sort());
    expect([...LATE_TOP], "the stamps of the top").toEqual([...TOP]);
    for (const who of MEN) {
      const reach = seated.reach[who];
      const table = TABLES[who].late as unknown as LateTable;
      expect(JSON.stringify(reach.lateTable()) === JSON.stringify(table), `${who}: head.json's late against the rough body's reach's lateTable()`).toBe(true);
      let tops = 0, late = 0, most = 0, differ = 0;
      for (const [name, clip] of Object.entries(table.clips)) {
        expect(reach.lateOf(name, null)!.late, `${who}, ${name}: no top`).toBe(lateOnTop(table, clip, null));
        for (let x = -0.6; x <= 0.6001; x += 0.04) for (let z = -0.6; z <= 0.6001; z += 0.04) for (const y of [0.74, 0.76, 0.78, 0.82, 0.9]) {
          const top = [x, y, z] as const;
          const own = reach.lateOf(name, top)!.late;
          const counted = lateOnTop(table, clip, top);
          tops++;
          if (own > 0) late++;
          most = Math.max(most, own);
          if (own !== counted) differ++;
        }
      }
      console.log(`MEASURED ${who}, rough (${fileOf(who, "body", "rough")}): head.json's late equal to the reach's lateTable(); ${Object.keys(table.clips).length} clips of a push, ${tops} tops on the grid (x, z from -0.6 to 0.6 m by 0.04; y 0.74 to 0.9 m), late on ${late} of them (${most} steps at the most): the count from the table differs from the reach's lateOf on ${differ}`);
      expect(differ, `${who}: tops on which the count from the table is not the reach's`).toBe(0);
    }
  }, 120_000);

  it("the sum's copy of the reach's lookTickBefore gives what the reach's gives", () => {
    let n = 0;
    for (const actionSince of [0, 1, 2, 77, 4000]) for (const lookSince of [undefined, 0, 1, 76, 77, 78, 3999, 4000, 5000]) {
      expect(lookTickBeforeOf({ actionSince, lookSince }), `actionSince ${actionSince}, lookSince ${lookSince}`).toBe(lookTickBefore({ actionSince, lookSince }));
      n++;
    }
    console.log(`MEASURED lookTickBeforeOf (src/scenes/men/headsum.ts) against lookTickBefore (src/scenes/men/reach.ts): the same on ${n} of ${n} states`);
  });

  it("MEASURED, no bar: what the sum leaves out (ticks 1 to 3,000 of night.first, seed 1987, rough)", async () => {
    const { seated, box } = await seatOf("rough");
    const held = new Map<string, unknown>();
    const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
    forgetNoSteps();
    seated.enter();
    await readTheList();
    const night = startNight({ preset: "night.first" as never, seed: 1987, mode: "capture", autoplay: true });
    const middle = new THREE.Vector3();
    const KINDS = ["as the world holds it", "with the lines' files", "with the lines' files and the drawn pose", "in steps, against the man drawn in steps"] as const;
    const of = {} as Record<Man, { mean: number[]; far: number[]; farAt: number[]; laid: number; laidFar: number; pushLate: number }>;
    for (const who of MEN) of[who] = { mean: [0, 0, 0, 0], far: [0, 0, 0, 0], farAt: [-1, -1, -1, -1], laid: 0, laidFar: 0, pushLate: 0 };
    const TICKS = 3000;
    for (let n = 0; n < TICKS; n++) {
      night.engine.step(1);
      const w = night.engine.world as World;
      for (const who of MEN) {
        const man = seated.men[who] as unknown as BuiltHead;
        const s = of[who];
        const far = (i: number, p: readonly number[]): number => {
          const d = Math.hypot(p[0]! - middle.x, p[1]! - middle.y, p[2]! - middle.z);
          s.mean[i]! += d;
          if (d > s.far[i]!) { s.far[i] = d; s.farAt[i] = w.tick; }
          return d;
        };
        man.stepped = true;
        man.drawAt(w, w.tick);
        man.root.updateMatrixWorld(true);
        man.head.root.localToWorld(middle.copy(box[who].middle));
        far(3, SUMS[who](w, w.tick, config, { stepped: true, lines }).p);
        man.stepped = false;
        const shown = man.drawAt(w, w.tick);
        man.root.updateMatrixWorld(true);
        man.head.root.localToWorld(middle.copy(box[who].middle));
        const d0 = far(0, (w.men[who] as unknown as { headDrawn: Read }).headDrawn.p);
        far(1, SUMS[who](w, w.tick, config, { lines }).p);
        far(2, SUMS[who](w, w.tick, config, { lines, drawn: shown.drawn as never }).p);
        if (shown.laughOver) { s.laid++; s.laidFar = Math.max(s.laidFar, d0); }
        if (shown.drawn.name !== shown.now.name || shown.drawn.step !== shown.now.step) s.pushLate++;
      }
    }
    seated.leave();
    for (const who of MEN) {
      const s = of[who];
      console.log(`MEASURED ${who}, rough (${fileOf(who, "head", "rough")}; ${fileOf(who, "body", "rough")}), ticks 1 to ${TICKS} of night.first, seed 1987, list read, p from the drawn head's middle: ${KINDS.map((kind, i) => `${kind} a mean ${mm(s.mean[i]! / TICKS)} mm, ${mm(s.far[i]!)} mm at the most (tick ${s.farAt[i]})`).join("; ")}. Ticks the reach draws a later step of a push's clip: ${s.pushLate}. Ticks a laugh is laid over his action: ${s.laid}${s.laid > 0 ? ` (as the world holds it ${mm(s.laidFar)} mm at the most on them)` : ""}.`);
    }
    expect(true).toBe(true);
  }, 240_000);
});
