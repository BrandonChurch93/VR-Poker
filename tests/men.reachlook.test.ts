// The lead's B1586 (1): the reach takes the way's start with the look's yaw as it stood before the action's first
// step. A man who looks far to a side has his shoulders turned with the look (src/faces/live.ts, the shoulders'
// share past 30 degrees); when a push begins on the tick his look goes to the pot, the shoulders ease back over
// the way in. The way's start is the wrist of the step before the action's first: drawn with THIS drawing's yaw it
// moved with every step of the ease, and the wrist's steps were not the way's even step (MEASURED at seed 1987
// tick 61600 on e099d8e3: Vince's ante, 2.03 degrees of yaw at the first step, the step 72.8 mm against the even
// step 70.5 mm + 2 mm).
//
// A unit row, no night walked past its first antes: the first ante of each man on seed 2 (list read), drawn from
// the tick before it to the clip's first touch with his look set here: before the ante he has looked for 10
// seconds at a point 50 degrees to his side (his shoulders stand 7 degrees round with it; at 75 degrees and 16 the arm falls short of the touch on the far side, which is the arm's length and not this rule); on the ante's first tick the look goes to where the night has it,
// from that point. The bar is tests/men.reach.test.ts's own and is not moved: every wrist step of the way in at
// most the larger of 60 mm and the way's even step + 2 mm. And the rule itself, read from what the reach returns
// (`Reached.from`): on every paced drawing the way's start stands within 2 mm of the wrist drawn on the tick
// before the action, the breath's rise since that tick taken off (the start takes each drawing's own rise).
//
// THE ACTION'S FIRST TICK (MEASURED Dec 6 after the yaw's mend left tests/men.reach.test.ts failing by the same
// 0.33 mm): his stacks are stamped by the table on the tick after the action begins, so on the first tick the
// reach found no stack and the arm was the clip's own going-over: Vince's wrist went 38.8 mm toward it and on the
// next tick 72.8 mm from there to the way's first share (even step 70.5 mm). The reach now holds the wrist where
// it was on that one tick; asserted here: the wrist's step on the action's first tick at most 2 mm.
//
// THE SEAT'S SIDE AND THE OTHER (the lead's B2037 (2), Dec 6, 2026). From the faces' merge 31 (in next19 ac150967)
// a man's head and shoulders together turn no further than 55 degrees from the seat's eye point
// (src/faces/live.ts, `seatHeadYawBounds`, `MAX_SEAT_HEAD_YAW_DEG`). MEASURED on 9a8240ed (the merge of next19
// into agent/rough-bodies and its pins), the shoulders' yaw the tick before the ante at this row's 50 degree
// look: Vince 1.79 degrees to his left (8.43 before the merge) and -6.24 to his right (the same); Donnie 7.13 to
// his left (the same) and -1.44 to his right (-7.12 before). HALVED by one trial on a scratch copy, the cap out
// (`seatHeadYawBounds` answering null) and nothing else: 8.43 / -6.24 / 7.13 / -7.12 again, so the cap is the
// cause. So the premise "the shoulders stand turned over 5 degrees" is held on the seat's side alone; on the
// side away from the seat the row reads the same bars at the look the cap lets through and prints the
// shoulders' yaw there. No bar's number is moved.
//
// THE FIRST TICK WITH THE TABLE'S STAMP ON IT (the lead's B3228, road A, Dec 7, 2026). From the first-tick hunk of
// src/scenes/men/reach.ts `onMove` (the lead's B3063 (3), B3137 (2); tests/men.reach.test.ts holds its bar) his
// stacks that carry the table's stamp of the move and no `mvSince` on the action's first tick are taken as this
// action's, and the way's first share is drawn on that tick: the hand is no longer held there. MEASURED with the
// hunk and this row as it was: the wrist's step on the first tick Vince 46.92 and 55.84 mm, Donnie 25.76 and
// 30.78 mm, each the way's even step (46.9, 55.8, 25.7, 30.8 mm); the line "at most 2 mm" failed. The lead's
// ruling: "where your stacks carry the table's stamp on the action's first tick, the wrist's step on that tick is
// held by the same bar as every other step of the way; where no stamp lies, the 2 mm hold stays as it is." So
// the ante's first-tick line reads the stamp and takes the bar that goes with it, and a second row reads each
// man's first push on seed 2 whose stacks carry NO stamp on its first tick (the game says the move on that very
// tick) and holds the 2 mm there: Vince's "call" since tick 11888, Donnie's "ante" since tick 23000 (found by the
// row, asserted to exist). No bar's number is moved.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { MAX_SEAT_HEAD_YAW_DEG, SEAT_EYE_POINT } from "../src/faces/live";
import { PUSH_KINDS, PUSH_STEPS } from "../src/scenes/men/reach";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { readTheList } from "../src/sound/testing/listread";
import { MEN, seatMen, type Man } from "./men.reach.helpers";

const DEG = 180 / Math.PI;
const BAR_M = 0.06;
const SIDE_DEGREES = 50;
/** The way's start against the wrist drawn on the tick before: the 2 mm of tests/men.reach.test.ts's bar. */
const START_M = 0.002;

interface Way {
  side: number;
  /** The wrist on the tick before the action, then on every tick to the clip's first touch. */
  wrists: THREE.Vector3[];
  /** The clip's drawn step of each tick after the first wrist. */
  on: number[];
  /** How far the way's start (the reach's `from`) stands from the first wrist, on every paced drawing, metres. */
  startOff: number[];
  /** The breath's rise of the tick before, metres (the way's start takes this drawing's rise: the chest lifts both). */
  breathBefore: number;
  /** The wrist's step on the action's first tick, the breath's rise since the tick before taken off, metres. */
  firstTickM: number;
  /** On the action's first tick his stacks carry the table's stamp of the move (`mvFirst`) and no `mvSince`: the reach draws the way's first share on it (B3228). */
  stamped: boolean;
  /** The look's shoulders' yaw on the tick before, and on the action's first tick, radians. */
  yawBefore: number;
  yawFirst: number;
  clip: string;
  since: number;
}

type Slice = Record<string, unknown> & { action: string; actionSince: number; lookPoint: number[] };
/** His stacks of a push on this tick carry the table's stamp of the move and no `mvSince` (as src/scenes/men/reach.ts `onMove` reads them on an action's first tick). */
const stampedOn = (w: World, who: Man): boolean =>
  w.things.list.some((t) => t && t.data && t.data.mvSeat === who && PUSH_KINDS.has(t.data.mvKind as never) && typeof t.data.mvSince !== "number" && typeof t.data.mvFirst === "number");
/** The actions whose clip pushes his own stacks (tests/men.reach.helpers.ts). */
const PUSH_ACTIONS: ReadonlySet<string> = new Set(["ante", "call", "raise", "push a bet"]);

type Shown = { now: { name: string; step: number; as: string }; drawn: { name: string; step: number }; face: { shoulders: { yaw: number } } | null; reached: { from?: readonly [number, number, number] } | null; breathM: number };

const sidePoint = (who: Man, side: number): number[] => {
  const fr = frameOf(who, config);
  const eyes = plainSeatedHead(who, config);
  const a = (side * SIDE_DEGREES) / DEG;
  const out = 2;
  return [eyes[0] + (fr.f[0] * Math.cos(a) + fr.r[0] * Math.sin(a)) * out, eyes[1], eyes[2] + (fr.f[2] * Math.cos(a) + fr.r[2] * Math.sin(a)) * out];
};

/** On which of his sides the seat's eye point stands: -1 his left, 1 his right, as `sidePoint` counts them. */
const seatSide = (who: Man): number => {
  const fr = frameOf(who, config);
  const eyes = plainSeatedHead(who, config);
  return Math.sign((SEAT_EYE_POINT[0] - eyes[0]) * fr.r[0] + (SEAT_EYE_POINT[2] - eyes[2]) * fr.r[2]);
};

describe("the reach's way in begins where the hand was, with the look's yaw of the step before (B1586 (1))", () => {
  it("each man's first ante on seed 2, come into from a look 50 degrees to either side (on his side away from the seat the faces' cap of 55 degrees from the seat bounds the look, and the bars are read at the look it lets through): the way's start stands, the first tick holds where no stamp lies on it and is a step of the way where the table's stamp lies (B3228), every wrist step at most the larger of 60 mm and the even step + 2 mm", { timeout: 120_000 }, async () => {
    const seated = await seatMen("rough");
    seated.enter();
    await readTheList();
    const night = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true });
    const world = (): World => night.engine.world as World;
    const wristOf = Object.fromEntries(MEN.map((m) => [m, seated.men[m].bones.find((o) => o.name === "hand_R")!])) as Record<Man, THREE.Object3D>;
    const sliceWas: Record<Man, Slice | null> = { Vince: null, Donnie: null };
    const open: Record<Man, Way[] | null> = { Vince: null, Donnie: null };
    const done: Record<Man, Way[] | null> = { Vince: null, Donnie: null };
    const v = new THREE.Vector3();
    for (let n = 0; n < 6000 && !(done.Vince && done.Donnie); n++) {
      night.engine.step(1);
      const w = world();
      for (const who of MEN) {
        const before = sliceWas[who];
        const s = structuredClone((w.men as unknown as Record<string, Slice>)[who]!);
        sliceWas[who] = s;
        if (done[who]) continue;
        const man = seated.men[who];
        if (!open[who]) {
          if (s.action !== "ante" || s.actionSince !== w.tick || !before) continue;
          open[who] = [-1, 1].map((side) => {
            const p = sidePoint(who, side);
            const then = { ...before, lookAt: "wander", lookPoint: p, lookFromPoint: p, lookFromEyes: p, lookFromShoulders: p, lookFromStand: null, lookSince: w.tick - 600 };
            const shown = man.drawAt({ ...w, tick: w.tick - 1, men: { ...w.men, [who]: then } } as World, w.tick - 1) as unknown as Shown;
            man.root.updateMatrixWorld(true);
            return { side, wrists: [wristOf[who].getWorldPosition(new THREE.Vector3())], on: [], startOff: [], breathBefore: shown.breathM, firstTickM: -1, stamped: false, yawBefore: shown.face?.shoulders.yaw ?? 0, yawFirst: 0, clip: "", since: w.tick };
          });
        }
        let going = false;
        for (const way of open[who]!) {
          const p = sidePoint(who, way.side);
          const mine = { ...s, lookFromPoint: p, lookFromEyes: p, lookFromShoulders: p, lookFromStand: null, lookSince: way.since };
          const shown = man.drawAt({ ...w, men: { ...w.men, [who]: mine } } as World, w.tick) as unknown as Shown;
          const first = shown.now.as === "PLAYS" ? PUSH_STEPS[shown.now.name]?.[0]?.[0] : undefined;
          if (s.actionSince !== way.since || first === undefined || shown.drawn.step > first) continue;
          going = true;
          man.root.updateMatrixWorld(true);
          way.wrists.push(wristOf[who].getWorldPosition(v).clone());
          way.on.push(shown.now.step);
          way.clip = shown.now.name;
          const from = shown.reached?.from;
          // The breath's rise is this drawing's (it lifts the chest and both arms along the man's upright): taken off.
          if (from) way.startOff.push(v.set(from[0], from[1] - (shown.breathM - way.breathBefore), from[2]).distanceTo(way.wrists[0]!));
          if (w.tick === way.since) {
            way.yawFirst = shown.face?.shoulders.yaw ?? 0;
            way.stamped = stampedOn(w, who);
            way.firstTickM = v.set(0, -(shown.breathM - way.breathBefore), 0).add(way.wrists[way.wrists.length - 1]!).distanceTo(way.wrists[0]!);
          }
        }
        if (!going) {
          done[who] = open[who];
          open[who] = null;
        }
      }
    }
    seated.leave();
    const lines: string[] = [];
    const rows: { who: Man; way: Way; most: number; even: number }[] = [];
    for (const who of MEN) {
      expect(done[who], `${who}: an ante seen on seed 2`).not.toBeNull();
      for (const way of done[who]!) {
        const each = way.wrists.slice(1).map((p, i) => p.distanceTo(way.wrists[i]!));
        const moved = each.filter((d) => d > 1e-6);
        const length = moved.reduce((a, d) => a + d, 0);
        const even = length / Math.max(1, new Set(way.on.filter((_, i) => each[i]! > 1e-6)).size);
        const most = Math.max(0, ...moved);
        rows.push({ who, way, most, even });
        lines.push(
          `${who} ${way.clip} since tick ${way.since}, look from ${way.side < 0 ? "his left" : "his right"} ${SIDE_DEGREES} degrees (${way.side === seatSide(who) ? "the seat's side" : `away from the seat, bounded by the faces' cap of ${MAX_SEAT_HEAD_YAW_DEG} degrees from the seat`}): shoulders' yaw the tick before ${(way.yawBefore * DEG).toFixed(2)} degrees, on the first tick ${(way.yawFirst * DEG).toFixed(2)}; ` +
            `wrist steps ${moved.length}, the way ${(length * 1000).toFixed(1)} mm, even step ${(even * 1000).toFixed(1)} mm, longest ${(most * 1000).toFixed(1)} mm, first ${((each[0] ?? 0) * 1000).toFixed(1)} mm; ` +
            `paced drawings ${way.startOff.length}, the way's start from the wrist of the tick before: at most ${(Math.max(0, ...way.startOff) * 1000).toFixed(2)} mm, on the last ${((way.startOff[way.startOff.length - 1] ?? 0) * 1000).toFixed(2)} mm; the wrist's step on the action's first tick ${(way.firstTickM * 1000).toFixed(2)} mm (the table's stamp on that tick: ${way.stamped ? "yes, a step of the way" : "no, the hand is held"})`,
        );
      }
    }
    console.log(lines.join("\n"));
    for (const { who, way, most, even } of rows) {
      // The row tests a turned start: the shoulders stand turned with the look before the ante. Held on the seat's
      // side alone (B2037 (2)): on the other the faces' cap bounds the look, and the yaw there is printed above.
      expect(Math.abs(seatSide(who)), `${who}: the seat stands to one of his sides`).toBe(1);
      if (way.side === seatSide(who)) expect(Math.abs(way.yawBefore) * DEG, `${who} side ${way.side} (the seat's): the shoulders' yaw before the ante, degrees`).toBeGreaterThan(5);
      expect(way.wrists.length, `${who} side ${way.side}: steps of the way seen`).toBeGreaterThan(2);
      // The rule itself: the way begins at the wrist of the tick before the action, on every paced drawing.
      expect(way.startOff.length, `${who} side ${way.side}: paced drawings of the way seen`).toBeGreaterThan(2);
      expect(Math.max(...way.startOff), `${who} side ${way.side}: how far the way's start stands from the wrist drawn on the tick before the action, metres`).toBeLessThanOrEqual(START_M);
      // The action's first tick (B3228). With the table's stamp on his stacks on that tick the way's first share
      // is drawn on it: a step of the way, held by the way's own bar. With no stamp the way's end is not known yet
      // and the hand is held where it was (before the mend of Dec 6 it went 39 mm toward the clip's own pose on
      // Vince, and the step from there to the way's first share was the way's longest: seed 1987 tick 61601, 72.8 mm).
      if (way.stamped) expect(way.firstTickM, `${who} side ${way.side}: the wrist's step on the action's first tick, the table's stamp on it (a step of the way, its even step ${(even * 1000).toFixed(1)} mm), the breath's rise taken off, metres`).toBeLessThanOrEqual(Math.max(BAR_M, even + 0.002));
      else expect(way.firstTickM, `${who} side ${way.side}: the wrist's step on the action's first tick, no stamp on it, the breath's rise taken off, metres`).toBeLessThanOrEqual(START_M);
      expect(most, `${who} side ${way.side}: the longest wrist step of the way in, its even step ${(even * 1000).toFixed(1)} mm`).toBeLessThanOrEqual(Math.max(BAR_M, even + 0.002));
    }
  });

  // THE HOLD OF B3228 (1), ON A MADE TICK. Until the table's ec77ab23 ("a man's push is shown on the game's own
  // tick", under agent/blender-table 1c03c4dd) 1 push in 4 of a night had no stamp of the table on its stacks on the
  // action's first tick, and this row read each man's first such push on seed 2 (Vince "call" since tick 11888,
  // Donnie "ante" since tick 23000: the wrist's step 0.00 mm). With it no push of the three nights is without the
  // stamp on its first tick (tests/men.reach.test.ts prints that count, 0, 0, 0 by seed, and pins at 0 the pushes
  // whose first share is drawn a tick later), so no night holds the tick this row read. The hold stands in src/scenes/men/reach.ts and is read here on a made tick: each man's first PUSHES_READ
  // pushes on seed 2, the world of the action's first tick copied in the test with the stamp taken off his stacks
  // (`mvFirst` left out, so the reach finds no stamp, as it found none then), drawn after the tick before it.
  const PUSHES_READ = 10;
  const unstamped = (w: World, who: Man): World =>
    ({ ...w, things: { ...w.things, list: w.things.list.map((t) => (t && t.data && t.data.mvSeat === who && PUSH_KINDS.has(t.data.mvKind as never) && typeof t.data.mvSince !== "number" && typeof t.data.mvFirst === "number" ? { ...t, data: { ...t.data, mvFirst: undefined } } : t)) } }) as World;
  it(`each man's first ${PUSHES_READ} pushes on seed 2, the table's stamp taken off his stacks on the action's first tick in the test's own copy of the world (no night holds such a tick since the table's ec77ab23): the hand is held on that tick, the wrist's step at most 2 mm (B3228 (1))`, { timeout: 120_000 }, async () => {
    const seated = await seatMen("rough");
    seated.enter();
    await readTheList();
    const night = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true });
    const wristOf = Object.fromEntries(MEN.map((m) => [m, seated.men[m].bones.find((o) => o.name === "hand_R")!])) as Record<Man, THREE.Object3D>;
    const sliceWas: Record<Man, Slice | null> = { Vince: null, Donnie: null };
    type Held = { since: number; action: string; firstTickM: number; reached: boolean };
    const read: Record<Man, Held[]> = { Vince: [], Donnie: [] };
    const notStamped: Record<Man, number> = { Vince: 0, Donnie: 0 };
    for (let n = 0; n < 400000 && !(read.Vince.length >= PUSHES_READ && read.Donnie.length >= PUSHES_READ) && !(night.engine.world as World).game.over; n++) {
      night.engine.step(1);
      const w = night.engine.world as World;
      for (const who of MEN) {
        const before = sliceWas[who];
        const s = structuredClone((w.men as unknown as Record<string, Slice>)[who]!);
        sliceWas[who] = s;
        if (read[who].length >= PUSHES_READ) continue;
        if (!PUSH_ACTIONS.has(s.action) || s.actionSince !== w.tick || !before) continue;
        // The night's own tick: the stamp lies on it (a push with no stacks of its own has none and is not read).
        if (!stampedOn(w, who)) { notStamped[who]++; continue; }
        const made = unstamped(w, who);
        expect(stampedOn(made, who), `${who}: the made tick ${w.tick} carries no stamp on his stacks`).toBe(false);
        const man = seated.men[who];
        const then = man.drawAt({ ...w, tick: w.tick - 1, men: { ...w.men, [who]: before } } as World, w.tick - 1) as unknown as Shown;
        man.root.updateMatrixWorld(true);
        const was = wristOf[who].getWorldPosition(new THREE.Vector3());
        const shown = man.drawAt(made, w.tick) as unknown as Shown;
        man.root.updateMatrixWorld(true);
        const at = wristOf[who].getWorldPosition(new THREE.Vector3());
        read[who].push({ since: w.tick, action: s.action, firstTickM: at.add(new THREE.Vector3(0, -(shown.breathM - then.breathM), 0)).distanceTo(was), reached: !!shown.reached });
      }
    }
    seated.leave();
    for (const who of MEN) {
      const most = read[who].reduce<Held | null>((m, h) => (!m || h.firstTickM > m.firstTickM ? h : m), null);
      console.log(`${who}, seed 2: ${read[who].length} pushes read with the stamp taken off on their first tick (since ticks ${read[who].map((h) => h.since).join(", ")}; first ticks of a push action with no stamp on his stacks in the night itself before the last of them: ${notStamped[who]}); the wrist's step on that tick ${most ? `${(most.firstTickM * 1000).toFixed(2)} mm at the most ("${most.action}" since tick ${most.since})` : "not read"}, the breath's rise taken off; the reach drawn on it in ${read[who].filter((h) => h.reached).length} of them`);
      expect(read[who].length, `${who}: pushes on seed 2 read`).toBe(PUSHES_READ);
      expect(notStamped[who], `${who}: first ticks of a push action with no stamp on his stacks in the night itself, up to the last push read`).toBe(0);
      for (const h of read[who]) expect(h.firstTickM, `${who}: the wrist's step on the first tick of "${h.action}" since tick ${h.since}, the stamp taken off, metres`).toBeLessThanOrEqual(START_M);
    }
  });
});
