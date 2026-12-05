// The going-over's poser (src/scenes/men/mix.ts) on a rig of two bones: the lead's B520 (2) (a blend of 0.2 s
// or more, never a cut) and B843 (2) (no wrist moves more than 60 mm in one tick: the going-over lays the gap
// of the change on the new clip's steps and lets them through whole; it does not hold them back and catch up).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { BLEND_STEPS, drawnAt, type Book, type Drawn } from "../src/scenes/men/drawn";
import { makePoser } from "../src/scenes/men/mix";
import type { ManState } from "../src/core/world";

// An arm of one bone on a root, a wrist at its end, 0.3 m out. "home": still. "go": the wrist goes 50 mm a step
// along x from where home has it. "far": still, 200 mm off home and turned.
const STEP_M = 0.05;
const rig = () => {
  const root = new THREE.Object3D();
  const arm = new THREE.Object3D();
  const wrist = new THREE.Object3D();
  wrist.position.set(0, 0.3, 0);
  root.add(arm);
  arm.add(wrist);
  const pose = (name: string, step: number): void => {
    arm.position.set(0, 0, 0);
    arm.quaternion.identity();
    arm.scale.set(1, 1, 1);
    if (name === "go") arm.position.x = STEP_M * step;
    if (name === "far") {
      arm.position.set(0, 0, 0.2);
      arm.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.5);
    }
  };
  const at = (): THREE.Vector3 => {
    root.updateMatrixWorld(true);
    return wrist.getWorldPosition(new THREE.Vector3());
  };
  return { arm, pose, at, poser: makePoser([arm], pose) };
};
const mixOf = (n: number): number => (n + 1) / (BLEND_STEPS + 1);

describe("the going-over lays the gap of the change on the new clip's steps", () => {
  it("from the pose the clip begins in, every step of the going-over is the clip's own", () => {
    const r = rig();
    for (let n = 0; n < BLEND_STEPS; n++) {
      r.poser({ name: "go", step: n, as: "PLAYS", from: { name: "home", step: 0, as: "HOLD" }, mix: mixOf(n), over: { name: "go", step: 0, as: "PLAYS" } });
      const mixed = r.at();
      r.pose("go", n);
      expect(mixed.distanceTo(r.at()), `step ${n}`).toBeLessThan(1e-12);
    }
  });

  it("on its first step it is the new pose with the old one laid over it by what is left of the mix, as before", () => {
    const r = rig();
    r.pose("far", 0);
    const far = r.at();
    const farQ = r.arm.quaternion.clone();
    r.pose("go", 0);
    const go = r.at();
    r.poser({ name: "go", step: 0, as: "PLAYS", from: { name: "far", step: 0, as: "PLAYS" }, mix: mixOf(0), over: { name: "go", step: 0, as: "PLAYS" } });
    expect(r.at().distanceTo(far.clone().lerp(go, mixOf(0)))).toBeLessThan(1e-12);
    expect(r.arm.quaternion.angleTo(farQ.clone().slerp(new THREE.Quaternion(), mixOf(0)))).toBeLessThan(1e-6);
    // A drawing with no `over` (one made before Dec 5, 9:50 AM MT) is read as beginning on its own step.
    r.poser({ name: "go", step: 0, as: "PLAYS", from: { name: "far", step: 0, as: "PLAYS" }, mix: mixOf(0) });
    expect(r.at().distanceTo(far.clone().lerp(go, mixOf(0)))).toBeLessThan(1e-12);
  });

  it("from a pose 200 mm off: the wrist's step is the clip's own and a fifth of the gap, on every step", () => {
    const r = rig();
    r.pose("far", 0);
    let was = r.at();
    const gap = 0.2;
    const steps: number[] = [];
    for (let n = 0; n <= BLEND_STEPS; n++) {
      const d: Drawn = n < BLEND_STEPS ? { name: "go", step: n, as: "PLAYS", from: { name: "far", step: 0, as: "PLAYS" }, mix: mixOf(n), over: { name: "go", step: 0, as: "PLAYS" } } : { name: "go", step: n, as: "PLAYS" };
      r.poser(d);
      const at = r.at();
      steps.push(at.distanceTo(was));
      was = at;
    }
    console.log(`MEASURED a going-over from 200 mm off into a clip of 50 mm a step: the wrist's steps ${steps.map((x) => (x * 1000).toFixed(1)).join(", ")} mm`);
    // Each step: the clip's own 50 mm along x and a fifth of the 200 mm along z (the first: the fifth alone).
    expect(steps[0]!).toBeCloseTo(gap / (BLEND_STEPS + 1), 9);
    for (let n = 1; n <= BLEND_STEPS; n++) expect(steps[n]!, `step ${n}`).toBeCloseTo(Math.hypot(STEP_M, gap / (BLEND_STEPS + 1)), 9);
    // The end: the clip's own pose.
    r.pose("go", BLEND_STEPS);
    expect(was.distanceTo(r.at())).toBeLessThan(1e-12);
  });

  it("drawnAt names the step the going-over began on", () => {
    const book: Book = {
      home: "home",
      nameOf: (start) => (start.action === "idle" ? null : start.action),
      stepsOf: (name) => (name === "home" ? 1 : 30),
    };
    const names = new Set(["home", "go", "far"]);
    const s = { action: "go", variant: 0, actionSince: 100, actionUntil: 220, lineId: null, lastLineId: null, lineSince: 0, before: { action: "far", variant: 0, since: 40, line: null, lineSince: 0 }, befores: [{ action: "far", variant: 0, since: 40, line: null, lineSince: 0 }] } as unknown as ManState;
    for (let n = 0; n < BLEND_STEPS; n++) {
      const d = drawnAt(book, s, 100 + n * 4 + 1, 4, names);
      expect(d.name).toBe("go");
      expect(d.step).toBe(n);
      expect(d.mix).toBeCloseTo(mixOf(n), 12);
      expect(d.over).toEqual({ name: "go", step: 0, as: "PLAYS" });
      expect(d.from?.name).toBe("far");
    }
    const after = drawnAt(book, s, 100 + BLEND_STEPS * 4, 4, names);
    expect(after.from).toBeUndefined();
    expect(after.over).toBeUndefined();
  });
});
