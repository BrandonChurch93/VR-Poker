// B2105 (3) + B2108 (3), (4): the walk home of a cut sip, from the cut to idle.
// A sip of Sal's is cut at every step it can be cut at (193 cut points over sal.action.sip.1, .2 and .3) by
// an action the body's file holds no performance for ("call for the cards", 13 puppet steps: the case of
// seed 3 tick 59,144, tests/scene.sal.wristjump), and idle follows it. The state is written as the puppet
// writes it (src/scenes/sal/puppet/system.ts): `cut`, `cutOf`, `before`, `befores` (the sip is gone from
// `befores` at idle's start, 13 steps being 9 or more), and `homing`, the cut sip named until its walk home
// is over (B2108 (1): the state names it, the drawer keeps no memory). Drawn on the rough tier at every
// puppet step from the last step of the sip to WALK_STEPS after the cut.
//   Row 1. No wrist (`hand_R`, `hand_L`, in the room) moves more than 60 mm in one drawn step.
//   Row 2. Neither held thing is dropped in the air. The glass (in the hand at the steps the drawer plays
//          between `grab` and `back` of the sip's row, stiff in `holds.L` as the table carries it): at the
//          step it is let go it stands within 5 mm and 1 degree of its place (b707's bar of the hold at a
//          set-down), and it moves in no drawn step further or through a larger turn than the glass's
//          fastest step in a sip that runs whole, measured here on the same drawer over the three sips
//          (b707's bar of a cut glass, B772; a whole sal.action.sip.2 moves it 78.7 mm in one step). The
//          cigar: its mouth end moves no more than 5 mm in the step it goes back to the mouth, and is within
//          5 mm of its seat at every step the drawer says it is in the mouth (b1000's bars).
//   Row 3. The rule of the field (B2108 (4)): written at a start that cuts a sip, kept at every start less
//          than HOMING_STEPS puppet steps after that cut, gone at the first start HOMING_STEPS or more after
//          it; a second sip cut while the first walk home still runs takes the field (one glass, one cigar:
//          they are in the second sip's hands), with its own cut tick.
//   Row 4. The count is long enough (B2111 (3)): at every cut point both wrists are where a state with no
//          cut sip in it draws them (within 0.1 mm) before HOMING_STEPS puppet steps after the cut, the
//          number the puppet writes the field by. The longest walk home is printed.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { config, clockNumbers } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { cigarTipOf } from "../src/scenes/sal/built/measure";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import * as puppet from "../src/scenes/sal/puppet/system";
import { kindOf } from "../src/scenes/table/kinds";
import { placeOf, TABLE } from "../src/scenes/table/layout";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);

const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
const WRIST_MOST_MM = 60;
/** Room for the arithmetic of two readings of the same step (mm, degrees). */
const SAME_STEP = 0.05;
const SET_DOWN_MOST_MM = 5;
const SET_DOWN_MOST_DEG = 1;
const CIGAR_MOST_MM = 5;
/** The action that cuts the sip: one without a performance, and its length in puppet steps (seed 3 tick 59,092). */
const CUTTER = "call for the cards";
const CUTTER_STEPS = 13;
/** How long the state names a cut sip, in puppet steps (B2108 (4)). */
const HOMING_STEPS = 40;
/** Drawn steps after the cut: the field's whole life and the ease after it. */
const WALK_STEPS = HOMING_STEPS + 24;
const CUT_POINTS = 193;

interface Before {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
}
interface Homing extends Before {
  cutAt: number;
}

interface PointRead {
  label: string;
  wristR: number;
  wristRAt: number;
  wristL: number;
  wristLAt: number;
  glassMm: number;
  glassDeg: number;
  glassAt: number;
  setDownMm: number;
  setDownDeg: number;
  setDownAt: number;
  cigarReturnMm: number;
  cigarReturnAt: number;
  cigarSeatMm: number;
  /** Drawn steps from the cut to the last one a wrist is off where a state without the cut sip draws it. */
  walkSteps: number;
}

/** The cigar's mouth end in its own node's frame (as tests/scene.sal.b1000-cigar-return reads it). */
const mouthEndLocalOf = (head: BuiltSal["head"]): THREE.Vector3 => {
  const own = head.own!;
  const tip = cigarTipOf(head)!;
  own.node.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(own.node.matrixWorld).invert();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  own.node.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.attributes.position as THREE.BufferAttribute | undefined;
    if (!pos) return;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      box.expandByPoint(v);
    }
  });
  const c = box.getCenter(new THREE.Vector3());
  const s = box.getSize(new THREE.Vector3());
  const ax = s.x >= s.y && s.x >= s.z ? 0 : s.y >= s.z ? 1 : 2;
  const a = c.clone();
  const b = c.clone();
  a.setComponent(ax, box.min.getComponent(ax));
  b.setComponent(ax, box.max.getComponent(ax));
  return a.distanceTo(tip) > b.distanceTo(tip) ? a : b;
};

describe("B2105 (3) + B2108: the walk home of Sal's cut sip, every drawn step from the cut to idle", () => {
  let man: BuiltSal | null = null;
  let grabMan: BuiltSal | null = null;
  let reads: PointRead[] | null = null;
  /** The glass's fastest step in a sip that runs whole: the bar of a cut glass. */
  const whole = { mm: 0, deg: 0, at: "" };

  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("rough");
    grabMan = await joinFromDisk("rough");
    seatSal(man, config);
    seatSal(grabMan, config);
  });

  afterAll(() => {
    man?.dispose();
    grabMan?.dispose();
  });

  /** Every cut point drawn once, for the two rows that read it. */
  const sweep = (): PointRead[] => {
    if (reads) return reads;
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const sal = man!;
    const handR = sal.root.getObjectByName("hand_R")!;
    const handL = sal.root.getObjectByName("hand_L")!;
    const own = sal.head.own!;
    const mouthLocal = mouthEndLocalOf(sal.head);
    const seatedMouthInHome = mouthLocal
      .clone()
      .applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(own.rest[0], own.rest[1], own.rest[2]), own.restTurn, own.restSize));
    const gAt = placeOf("glass.Sal").at;
    const restP = new THREE.Vector3(gAt[0], TABLE.feltY + kindOf("glass").size[1] / 2, gAt[1]);
    const restQ = new THREE.Quaternion();
    const grabCache = new Map<string, { p: THREE.Vector3; qInv: THREE.Quaternion }>();
    const grabOf = (name: string, grab: number) => {
      let gc = grabCache.get(name);
      if (!gc) {
        grabMan!.pose(name, grab);
        grabMan!.root.updateMatrixWorld(true);
        const gp = new THREE.Vector3();
        const gq = new THREE.Quaternion();
        grabMan!.body.holds.L.getWorldPosition(gp);
        grabMan!.body.holds.L.getWorldQuaternion(gq);
        gc = { p: gp, qInv: gq.clone().invert() };
        grabCache.set(name, gc);
      }
      return gc;
    };
    const world = emptyWorld(config, 2);
    // The same ticks with no cut sip in the state, drawn on the second body: where the walk home ends.
    const plainWorld = emptyWorld(config, 2);
    const plainR = grabMan!.root.getObjectByName("hand_R")!;
    const plainL = grabMan!.root.getObjectByName("hand_L")!;
    const offR = new THREE.Vector3();
    const offL = new THREE.Vector3();
    const curR = new THREE.Vector3();
    const curL = new THREE.Vector3();
    const prevR = new THREE.Vector3();
    const prevL = new THREE.Vector3();
    const holdP = new THREE.Vector3();
    const holdQ = new THREE.Quaternion();
    const stiffP = new THREE.Vector3();
    const stiffQ = new THREE.Quaternion();
    const glassP = new THREE.Vector3();
    const glassQ = new THREE.Quaternion();
    const prevGlassP = new THREE.Vector3();
    const prevGlassQ = new THREE.Quaternion();
    const rel = new THREE.Vector3();
    const curMouth = new THREE.Vector3();
    const prevMouth = new THREE.Vector3();
    const seatMouth = new THREE.Vector3();
    const out: PointRead[] = [];

    // The sips run whole, first: the glass's fastest step in them.
    for (const variant of [0, 1, 2]) {
      const name = `sal.action.sip.${variant + 1}`;
      const row = GLASS_ROWS[name]!;
      const gc = grabOf(name, row.grab);
      let hasPrev = false;
      for (let step = 0; step < row.steps; step++) {
        const tick = 1000 + step * k;
        world.tick = tick;
        Object.assign(world.men.Sal as unknown as Record<string, unknown>, { action: "sip", variant, actionSince: 1000, actionUntil: 1000 + row.steps * k, cut: false, cutOf: null, before: null, befores: [], homing: null });
        const shown = sal.drawAt(world, tick);
        sal.root.updateMatrixWorld(true);
        if (shown.now.step > row.grab && shown.now.step < row.back) {
          sal.body.holds.L.getWorldPosition(holdP);
          sal.body.holds.L.getWorldQuaternion(holdQ);
          glassQ.copy(holdQ).multiply(gc.qInv);
          glassP.copy(holdP).add(rel.copy(restP).sub(gc.p).applyQuaternion(glassQ));
        } else {
          glassP.copy(restP);
          glassQ.copy(restQ);
        }
        if (hasPrev) {
          const mm = glassP.distanceTo(prevGlassP) * 1000;
          if (mm > whole.mm) {
            whole.mm = mm;
            whole.at = `${name} step ${step}`;
          }
          whole.deg = Math.max(whole.deg, (prevGlassQ.angleTo(glassQ) * 180) / Math.PI);
        }
        prevGlassP.copy(glassP);
        prevGlassQ.copy(glassQ);
        hasPrev = true;
      }
    }

    for (const variant of [0, 1, 2]) {
      const name = `sal.action.sip.${variant + 1}`;
      const row = GLASS_ROWS[name]!;
      for (let c = 1; c < row.steps; c++) {
        const sipSince = 1000;
        const cutAt = sipSince + c * k;
        const idleAt = cutAt + CUTTER_STEPS * k;
        const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
        const cutterB: Before = { action: CUTTER, variant: 0, since: cutAt, line: null, lineSince: -1 };
        const homing: Homing = { ...sipB, cutAt };
        const read: PointRead = {
          label: `${name} cut at step ${c}`,
          wristR: 0,
          wristRAt: -1,
          wristL: 0,
          wristLAt: -1,
          glassMm: 0,
          glassDeg: 0,
          glassAt: -1,
          setDownMm: 0,
          setDownDeg: 0,
          setDownAt: -1,
          cigarReturnMm: 0,
          cigarReturnAt: -1,
          cigarSeatMm: 0,
          walkSteps: 0,
        };
        let hasPrev = false;
        let wasHeld = false;
        let heldName = name;
        let prevCigar = "head";
        for (let tick = cutAt - k; tick <= cutAt + WALK_STEPS * k; tick += k) {
          world.tick = tick;
          const s = world.men.Sal as unknown as Record<string, unknown>;
          if (tick < cutAt) {
            Object.assign(s, { action: "sip", variant, actionSince: sipSince, actionUntil: sipSince + row.steps * k, cut: false, cutOf: null, before: null, befores: [], homing: null });
          } else if (tick < idleAt) {
            Object.assign(s, { action: CUTTER, variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: [sipB], homing });
          } else {
            Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing });
          }
          const shown = sal.drawAt(world, tick);
          sal.root.updateMatrixWorld(true);
          const stepsAfterCut = (tick - cutAt) / k;

          // The wrists.
          handR.getWorldPosition(curR);
          handL.getWorldPosition(curL);
          if (hasPrev) {
            const mmR = curR.distanceTo(prevR) * 1000;
            const mmL = curL.distanceTo(prevL) * 1000;
            if (mmR > read.wristR) {
              read.wristR = mmR;
              read.wristRAt = stepsAfterCut;
            }
            if (mmL > read.wristL) {
              read.wristL = mmL;
              read.wristLAt = stepsAfterCut;
            }
          }
          prevR.copy(curR);
          prevL.copy(curL);
          if (tick >= cutAt) {
            plainWorld.tick = tick;
            const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
            if (tick < idleAt) Object.assign(ps, { action: CUTTER, variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: false, cutOf: null, before: null, befores: [], homing: null });
            else Object.assign(ps, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: cutterB, befores: [cutterB], homing: null });
            grabMan!.drawAt(plainWorld, tick);
            grabMan!.root.updateMatrixWorld(true);
            plainR.getWorldPosition(offR);
            plainL.getWorldPosition(offL);
            if (Math.max(offR.distanceTo(curR), offL.distanceTo(curL)) * 1000 > 0.1) read.walkSteps = stepsAfterCut + 1;
          }

          // The glass: in the hand between `grab` and `back` of the row the drawer plays, else at its place.
          const gRow = shown.now.as === "PLAYS" && sal.clips.get(shown.now.name)?.steps === GLASS_ROWS[shown.now.name]?.steps ? GLASS_ROWS[shown.now.name] : undefined;
          const held = Boolean(gRow && shown.now.step > gRow.grab && shown.now.step < gRow.back);
          if (held) heldName = shown.now.name;
          const gc = grabOf(heldName, GLASS_ROWS[heldName]!.grab);
          sal.body.holds.L.getWorldPosition(holdP);
          sal.body.holds.L.getWorldQuaternion(holdQ);
          stiffQ.copy(holdQ).multiply(gc.qInv);
          rel.copy(restP).sub(gc.p).applyQuaternion(stiffQ);
          stiffP.copy(holdP).add(rel);
          if (held) {
            glassP.copy(stiffP);
            glassQ.copy(stiffQ);
          } else {
            glassP.copy(restP);
            glassQ.copy(restQ);
          }
          if (hasPrev) {
            const mm = glassP.distanceTo(prevGlassP) * 1000;
            const deg = (prevGlassQ.angleTo(glassQ) * 180) / Math.PI;
            if (mm > read.glassMm) {
              read.glassMm = mm;
              read.glassAt = stepsAfterCut;
            }
            if (deg > read.glassDeg) read.glassDeg = deg;
            if (wasHeld && !held) {
              // Let go on this step: where it would be had it gone on stiff in the hand, against its place.
              const mmDown = stiffP.distanceTo(restP) * 1000;
              const degDown = (stiffQ.angleTo(restQ) * 180) / Math.PI;
              if (mmDown > read.setDownMm) {
                read.setDownMm = mmDown;
                read.setDownAt = stepsAfterCut;
              }
              if (degDown > read.setDownDeg) read.setDownDeg = degDown;
            }
          }
          prevGlassP.copy(glassP);
          prevGlassQ.copy(glassQ);
          wasHeld = held;

          // The cigar.
          curMouth.copy(mouthLocal).applyMatrix4(own.node.matrixWorld);
          seatMouth.copy(seatedMouthInHome).applyMatrix4(own.home.matrixWorld);
          if (shown.cigar === "head") read.cigarSeatMm = Math.max(read.cigarSeatMm, curMouth.distanceTo(seatMouth) * 1000);
          if (hasPrev && prevCigar !== "head" && shown.cigar === "head") {
            const mm = curMouth.distanceTo(prevMouth) * 1000;
            if (mm > read.cigarReturnMm) {
              read.cigarReturnMm = mm;
              read.cigarReturnAt = stepsAfterCut;
            }
          }
          prevMouth.copy(curMouth);
          prevCigar = shown.cigar;
          hasPrev = true;
        }
        out.push(read);
      }
    }
    reads = out;
    return out;
  };

  built(
    `row 1: no wrist moves over ${WRIST_MOST_MM} mm in one drawn step, from the cut to idle, at every cut point of the three sips`,
    () => {
      const all = sweep();
      expect(all.length, "cut points drawn").toBe(CUT_POINTS);
      const over = all.filter((r) => Math.max(r.wristR, r.wristL) > WRIST_MOST_MM);
      const worstR = all.reduce((a, b) => (b.wristR > a.wristR ? b : a));
      const worstL = all.reduce((a, b) => (b.wristL > a.wristL ? b : a));
      console.log(
        `MEASURED walk home, wrists: ${over.length} of ${all.length} cut points over ${WRIST_MOST_MM} mm; worst hand_R ${worstR.wristR.toFixed(1)} mm (${worstR.label}, ${worstR.wristRAt} steps after the cut); worst hand_L ${worstL.wristL.toFixed(1)} mm (${worstL.label}, ${worstL.wristLAt} steps after the cut)`,
      );
      const lines = over
        .slice()
        .sort((a, b) => Math.max(b.wristR, b.wristL) - Math.max(a.wristR, a.wristL))
        .slice(0, 12)
        .map((r) => `${r.label}: hand_R ${r.wristR.toFixed(1)} mm at ${r.wristRAt} steps after the cut, hand_L ${r.wristL.toFixed(1)} mm at ${r.wristLAt}`);
      expect(over.length, `cut points with a wrist step over ${WRIST_MOST_MM} mm (${over.length} of ${all.length}); the worst:\n${lines.join("\n")}`).toBe(0);
    },
    60_000,
  );

  built(
    "row 2: the glass and the cigar are never dropped in the air on the walk home, at every cut point of the three sips",
    () => {
      const all = sweep();
      expect(all.length, "cut points drawn").toBe(CUT_POINTS);
      const dropped = all.filter((r) => r.setDownMm > SET_DOWN_MOST_MM || r.setDownDeg > SET_DOWN_MOST_DEG);
      expect(whole.mm, "the glass moves in a sip that runs whole").toBeGreaterThan(0);
      const fast = all.filter((r) => r.glassMm > whole.mm + SAME_STEP || r.glassDeg > whole.deg + SAME_STEP);
      const cigar = all.filter((r) => r.cigarReturnMm > CIGAR_MOST_MM || r.cigarSeatMm > CIGAR_MOST_MM);
      const worstDown = all.reduce((a, b) => (b.setDownMm > a.setDownMm ? b : a));
      const worstGlass = all.reduce((a, b) => (b.glassMm > a.glassMm ? b : a));
      const worstCigar = all.reduce((a, b) => (b.cigarReturnMm > a.cigarReturnMm ? b : a));
      console.log(
        `MEASURED walk home, held things: glass let go off its place at ${dropped.length} of ${all.length} cut points (worst ${worstDown.setDownMm.toFixed(1)} mm, ${worstDown.label}, ${worstDown.setDownAt} steps after the cut); glass step over a whole sip's fastest (${whole.mm.toFixed(1)} mm at ${whole.at}, ${whole.deg.toFixed(1)} deg) at ${fast.length} (worst ${worstGlass.glassMm.toFixed(1)} mm, ${worstGlass.label}, at ${worstGlass.glassAt}); cigar over ${CIGAR_MOST_MM} mm at ${cigar.length} (worst return ${worstCigar.cigarReturnMm.toFixed(1)} mm, ${worstCigar.label}, at ${worstCigar.cigarReturnAt})`,
      );
      const bad = all.filter((r) => dropped.includes(r) || fast.includes(r) || cigar.includes(r));
      const lines = bad
        .slice()
        .sort((a, b) => Math.max(b.setDownMm, b.cigarReturnMm, b.glassMm) - Math.max(a.setDownMm, a.cigarReturnMm, a.glassMm))
        .slice(0, 12)
        .map(
          (r) =>
            `${r.label}: glass let go ${r.setDownMm.toFixed(1)} mm / ${r.setDownDeg.toFixed(1)} deg off its place (${r.setDownAt} steps after the cut), glass step ${r.glassMm.toFixed(1)} mm / ${r.glassDeg.toFixed(1)} deg, cigar return ${r.cigarReturnMm.toFixed(1)} mm (at ${r.cigarReturnAt}), cigar off its seat in the mouth ${r.cigarSeatMm.toFixed(1)} mm`,
        );
      expect(bad.length, `cut points where a held thing is dropped in the air (${bad.length} of ${all.length}); the worst:\n${lines.join("\n")}`).toBe(0);
    },
    60_000,
  );

  it("row 3: the state's field for a cut sip: written at the cut, kept under 40 steps, gone at the first start 40 or more steps after; a second cut sip takes it", () => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const rule = (puppet as unknown as Record<string, unknown>).homingAfterStart as
      | ((standing: Homing | null, start: { tick: number; cut: boolean; cutOf: Before | null }, k: number, actions: readonly string[], steps: number) => Homing | null)
      | undefined;
    expect(typeof rule, "src/scenes/sal/puppet/system.ts exports homingAfterStart, the rule of the field").toBe("function");
    const after = (standing: Homing | null, tick: number, cutOf: Before | null) => rule!(standing, { tick, cut: cutOf !== null, cutOf }, k, ["sip"], HOMING_STEPS);
    const sip1: Before = { action: "sip", variant: 1, since: 1000, line: null, lineSince: -1 };
    const sip2: Before = { action: "sip", variant: 0, since: 1000 + 30 * k, line: "a line", lineSince: 1100 };
    const cut1 = 1000 + 20 * k;
    // Written at the start that cuts a sip.
    const one = after(null, cut1, sip1);
    expect(one).toEqual({ ...sip1, cutAt: cut1 });
    // No field where no sip was cut: a start over nothing, and a start that cuts another action.
    expect(after(null, cut1, null)).toBeNull();
    expect(after(null, cut1, { action: "fold", variant: 0, since: 900, line: null, lineSince: -1 })).toBeNull();
    // Kept at every start less than 40 steps after the cut, cut or not, whatever was cut.
    expect(after(one, cut1 + 13 * k, null)).toEqual(one);
    expect(after(one, cut1 + (HOMING_STEPS - 1) * k, null)).toEqual(one);
    expect(after(one, cut1 + 13 * k, { action: CUTTER, variant: 0, since: cut1, line: null, lineSince: -1 })).toEqual(one);
    // Gone at the first start 40 or more steps after the cut.
    expect(after(one, cut1 + HOMING_STEPS * k, null)).toBeNull();
    expect(after(one, cut1 + 90 * k, { action: "fold", variant: 0, since: cut1 + 50 * k, line: null, lineSince: -1 })).toBeNull();
    // A second sip cut while the first walk home still runs: the field names the second, from its own cut.
    const cut2 = sip2.since + 25 * k; // 35 steps after the first cut
    expect((cut2 - cut1) / k).toBeLessThan(HOMING_STEPS);
    const two = after(one, cut2, sip2);
    expect(two).toEqual({ ...sip2, cutAt: cut2 });
    // And it lasts from the second cut: still there 40 steps after the first, gone 40 steps after the second.
    expect(after(two, cut1 + HOMING_STEPS * k, null)).toEqual(two);
    expect(after(two, cut2 + HOMING_STEPS * k, null)).toBeNull();
    // A second cut sip after the first field's time is over is written the same way.
    expect(after(one, cut1 + 200 * k, { ...sip2, since: cut1 + 150 * k })).toEqual({ ...sip2, since: cut1 + 150 * k, cutAt: cut1 + 200 * k });
  });

  built(
    "row 4: every walk home is over before the puppet's count of steps for the field",
    () => {
      const all = sweep();
      const longest = all.reduce((a, b) => (b.walkSteps > a.walkSteps ? b : a));
      const count = (puppet as unknown as Record<string, unknown>).HOMING_STEPS;
      console.log(`MEASURED walk home, its length: the longest ${longest.walkSteps} puppet steps (${longest.label}); the puppet's count ${String(count)}; drawn ${WALK_STEPS} steps after each cut`);
      expect(typeof count, "src/scenes/sal/puppet/system.ts exports HOMING_STEPS, the count the field is written by").toBe("number");
      expect(count, "this file's count is the puppet's").toBe(HOMING_STEPS);
      expect(longest.walkSteps, "a walk home is drawn at all").toBeGreaterThan(0);
      const late = all.filter((r) => r.walkSteps >= (count as number));
      expect(late.length, `walks home not over ${String(count)} steps after the cut; the longest: ${longest.label}, ${longest.walkSteps} steps`).toBe(0);
    },
    60_000,
  );
});
