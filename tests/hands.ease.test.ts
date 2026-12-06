// The drawn sleeve does not jump, and a still does not depend on how its tick was reached (ruling B866, 1).
//
// The solved elbow can swing far in one tick as a hand turns over (the right sleeve's line 31.0 degrees at seed 9,
// tick 7168: a look after a show). The right sleeve is therefore DRAWN on the mean of the solved lines of its tick and
// the seven before it (src/hands/sleeve.ts, SLEEVE.easeTicks; tests/hands.arm.test.ts holds 15 degrees a tick over the
// four nights). The seven earlier ticks' wrists come to the drawing in the frame (src/core/world.ts,
// FrameInfo.wristsBefore): a capture reads them from the take (src/capture/worldtake.ts, wristsBeforeAt), and in live
// play the night keeps them as it steps (keepWrists). Nothing of it is in the world's state.
//
// Held here:
//   - a still at T is the same arm whether T was reached by the whole night, read from the take alone, or stepped
//     from T - 8 with nothing kept before (the frame is told the same seven ticks, and the arm reckoned from them is
//     the same, number for number);
//   - the frame is told as many earlier ticks as the sleeve's mean reads, and no more;
//   - after a jump the keeper names only the ticks stepped since, never a tick from before the jump;
//   - the left sleeve is drawn on its own tick's line whatever the frame tells (the watch's seat is reckoned on it).
import { describe, expect, it } from "vitest";
import { makeWorldTake, startNight, worldAt, wristsBeforeAt } from "../src/capture/worldtake";
import { WRISTS_BEFORE, keepWrists, type HandSide, type Pose, type Quat, type Vec3, type World, type WristsAt } from "../src/core/world";
import { dot, rot } from "../src/hands/math";
import { SLEEVE, armAim, armAimDrawn, sleeveAim, sleeveAimDrawn } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 9;
/** The take's length: past the night's worst jump of the right sleeve (a look after a show, past tick 7000). */
const TICKS = 7500;
/** How many ticks before T the stepping starts (the ruling's T - 8). */
const STEP_FROM = 8;
const SIDES: HandSide[] = ["left", "right"];
const deg = (r: number) => (r * 180) / Math.PI;
const copy = (p: Pose): Pose => ({ p: [...p.p] as Vec3, q: [...p.q] as Quat });
const rows = (before: readonly WristsAt[]): WristsAt[] => before.map((r) => ({ left: copy(r.left), right: copy(r.right) }));

describe("the drawn sleeve's ease: the mean line of eight ticks, told to the drawing by the frame (B866, 1)", () => {
  it("the frame is told as many earlier ticks as the sleeve's mean reads", () => {
    expect(SLEEVE.easeTicks).toBe(WRISTS_BEFORE + 1);
    expect(STEP_FROM).toBeGreaterThanOrEqual(SLEEVE.easeTicks);
    expect(SLEEVE.easedSides).toEqual(["right"]);
  });

  it("a still at T is the same arm reached by the whole night, read from the take, or stepped from T - 8", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[ease] list read: ${read.said.split("\n")[0]}`);
    // the whole night, stepped tick by tick: what the page's own night tells a frame at every tick
    const night = startNight({ preset: "hand.whole", seed: SEED });
    const whole: WristsAt[][] = [rows(night.wristsBefore())];
    const wrists: WristsAt[] = [{ left: copy(night.engine.world.hands.left.wrist), right: copy(night.engine.world.hands.right.wrist) }];
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      whole.push(rows(night.wristsBefore()));
      wrists.push({ left: copy(night.engine.world.hands.left.wrist), right: copy(night.engine.world.hands.right.wrist) });
    }
    const take = makeWorldTake({ preset: "hand.whole", seed: SEED, ticks: TICKS });
    expect(take.startTick, "the take starts where the night does").toBe(night.startTick);
    let stills = 0, eased = 0, mostOff = 0, mostAt = 0;
    for (let t = 0; t <= TICKS; t++) {
      const fromTake = wristsBeforeAt(take, t);
      // a capture's frame: told the same ticks as the stepped night's
      expect(fromTake, `tick ${t}: the take tells other wrists than the stepped night`).toEqual(whole[t]);
      expect(fromTake.length, `tick ${t}: how many earlier ticks the frame is told`).toBe(Math.min(t, WRISTS_BEFORE));
      for (let k = 0; k < fromTake.length; k++) expect(fromTake[k], `tick ${t}: row ${k} is the wrists of tick ${t - 1 - k}`).toEqual(wrists[t - 1 - k]);
      // stepped from T - 8 with nothing kept before, at every tick
      if (t < STEP_FROM) continue;
      const fresh = keepWrists();
      for (let s = t - STEP_FROM; s <= t; s++) fresh.note(worldAt(take, s));
      const stepped = fresh.before(worldAt(take, t));
      expect(stepped, `tick ${t}: stepped from T - ${STEP_FROM}`).toEqual(whole[t]);
      for (const side of SIDES) {
        const wrist = wrists[t][side];
        const a = armAimDrawn(side, wrist, whole[t].map((r) => r[side]));
        const b = armAimDrawn(side, wrist, fromTake.map((r) => r[side]));
        const c = armAimDrawn(side, wrist, stepped.map((r) => r[side]));
        expect(b, `tick ${t} ${side}: the arm from the take`).toEqual(a);
        expect(c, `tick ${t} ${side}: the arm stepped from T - ${STEP_FROM}`).toEqual(a);
        if (side === "left") expect(a, `tick ${t}: the left arm is drawn on its own tick's line`).toEqual(armAim(side, wrist));
        else {
          const off = deg(Math.acos(Math.max(-1, Math.min(1, dot(rot(a.forearm.q, [0, 0, 1]), rot(sleeveAim(side, wrist).q, [0, 0, 1]))))));
          if (off > 0.01) eased++;
          if (off > mostOff) { mostOff = off; mostAt = t; }
        }
      }
      stills++;
    }
    // told fewer ticks, the arm is another one where the hand is turning: the seven are all read
    const fewer = armAimDrawn("right", wrists[mostAt].right, whole[mostAt].slice(0, 4).map((r) => r.right));
    expect(fewer, `tick ${mostAt}: told four ticks, the same arm as told seven`).not.toEqual(armAimDrawn("right", wrists[mostAt].right, whole[mostAt].map((r) => r.right)));
    console.log(`[ease] seed ${SEED}, ${TICKS} ticks: the frame's wrists from the take equal the stepped night's at every tick; ${stills} stills (every tick from ${STEP_FROM} on) reckoned three ways (the whole night, the take alone, stepped from T - ${STEP_FROM}), both arms: the same arm number for number; the right sleeve drawn off its own tick's line on ${eased} of them, the most ${mostOff.toFixed(1)} degrees (tick ${mostAt}); told only four ticks, the arm at that tick is another`);
    expect(stills).toBe(TICKS - STEP_FROM + 1);
    expect(eased).toBeGreaterThan(0);
  });

  it("after a jump the keeper names only ticks stepped since; a night's start has none", () => {
    const at = (tick: number, x: number): Readonly<World> => ({ tick, hands: { left: { wrist: { p: [x, 1, 0.5], q: [0, 0, 0, 1] } }, right: { wrist: { p: [-x, 1, 0.5], q: [0, 0, 0, 1] } } } }) as unknown as Readonly<World>;
    const k = keepWrists();
    expect(k.before(at(0, 0))).toEqual([]);
    for (let t = 0; t <= 20; t++) k.note(at(t, t));
    expect(k.before(at(20, 20)).map((r) => r.left.p[0])).toEqual([19, 18, 17, 16, 15, 14, 13]);
    // a jump ahead: ticks 21 to 99 were never stepped
    k.note(at(100, 100));
    expect(k.before(at(100, 100))).toEqual([]);
    k.note(at(101, 101));
    k.note(at(102, 102));
    expect(k.before(at(102, 102)).map((r) => r.left.p[0])).toEqual([101, 100]);
    // a jump back (the night started again): what was kept of later ticks is dropped
    k.note(at(5, 5));
    k.note(at(6, 6));
    expect(k.before(at(6, 6)).map((r) => r.left.p[0])).toEqual([5]);
    // what is kept is a copy: a wrist changed afterward does not change it
    const w = at(7, 7);
    k.note(w);
    (w.hands.left.wrist.p as number[])[0] = 999;
    expect(k.before(at(8, 8)).map((r) => r.left.p[0])).toEqual([7, 6, 5]);
  });

  it("with no earlier ticks told, or for the left arm, the sleeve is drawn on its own tick's line", () => {
    const wrist: Pose = { p: [0.2, 0.95, 0.5], q: [0.1, 0.3, 0.2, 0.927] };
    const was: Pose = { p: [0.25, 0.93, 0.52], q: [0.5, -0.3, 0.2, 0.787] };
    for (const side of SIDES) {
      expect(sleeveAimDrawn(side, wrist, undefined)).toEqual(sleeveAim(side, wrist));
      expect(sleeveAimDrawn(side, wrist, [])).toEqual(sleeveAim(side, wrist));
      // a wrist that stood still is drawn where the solve puts it
      const still = sleeveAimDrawn(side, wrist, [wrist, wrist, wrist, wrist, wrist, wrist, wrist]);
      expect(deg(Math.acos(Math.max(-1, Math.min(1, dot(rot(still.q, [0, 0, 1]), rot(sleeveAim(side, wrist).q, [0, 0, 1])))))), `${side}: a still wrist`).toBeLessThanOrEqual(0.01);
    }
    expect(sleeveAimDrawn("left", wrist, [was, was, was])).toEqual(sleeveAim("left", wrist));
    expect(sleeveAimDrawn("right", wrist, [was, was, was])).not.toEqual(sleeveAim("right", wrist));
    // more ticks than the mean reads change nothing
    const seven = [was, was, was, was, was, was, was];
    expect(sleeveAimDrawn("right", wrist, [...seven, wrist, wrist, wrist])).toEqual(sleeveAimDrawn("right", wrist, seven));
  });
});
