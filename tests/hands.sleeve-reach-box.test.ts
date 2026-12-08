// THE SLEEVE'S THINNED END AND THE BOX OF HIS HEAD, ON THE CROWN'S PRESS (the lead's B3666 (2), Dec 8, 2026).
//
// WHY: tests/hands.sleeve-reach.test.ts holds two things in one row: (a1) no point of the sleeve's thinned stretch in
// the box of his head, (a2) none in the seat's picture at all. It stays red by name while (a2) is not met. This file
// holds (a1) alone, on the same night and the same two readings (by node; his head and the wrist as the browser drew
// them), so that a mend of the sleeve's line on that reach has a row of its own to turn.
//
// THE CAUSE, MEASURED (pipeline/look/bench/hands_trial_sleeve/crown_ways_print.txt): on this press the wrist stands
// 0.206 m above the eyes' height. elbowFor holds the elbow SLEEVE.elbowBelowEyesM under the eyes' height (ruling
// B650, 2); with the wrist more than a forearm above that level the one place left is straight down from the wrist,
// and the sleeve hangs down his face.
//
// PRINTED, no bar: the points in the picture, and the points of the cloth that is not thinned in the box.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { qConj, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { SLEEVE, armEnd, type ArmPose } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

type Ball = Extract<Solid, { kind: "ball" }>;
/** Sal's head as drawn and the right wrist held on it, from the record of the still (pressed.headDrawn, pressed.rightWrist). */
const DRAWN = {
  head: { p: [0.0342358967021479, 1.1621259275285574, -0.6435238644821785] as Vec3, q: [0.2567240633934654, 0.12265073587796277, -0.03286416562958305, 0.9581072481099461] as [number, number, number, number], half: [0.1643, 0.2429, 0.1821] as Vec3 },
  wrist: [0.0677944, 1.4084779, -0.5329576] as Vec3,
};
const ASPECT = 16 / 9;
const LEAD = 20;
const HOLD = 400;
const PRESS_M = 0.03;

const headOf = (world: Readonly<World>): Ball => {
  const s = tablePort.solids(world).find((x) => x.name === "Sal.head");
  if (!s || s.kind !== "ball") throw new Error("the port gives no solid named Sal.head");
  return s;
};

/** A room point in the seat's picture: x and y run from -1 to 1 across the frame; `ahead` is metres in front of the eyes. */
const inFrame = (world: Readonly<World>, p: Readonly<Vec3>): { x: number; y: number; ahead: number } => {
  const eye = world.hands.head;
  const d = rot(qConj(eye.q), [p[0] - eye.p[0], p[1] - eye.p[1], p[2] - eye.p[2]]);
  const t = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);
  return { x: d[0] / (-d[2] * t * ASPECT), y: d[1] / (-d[2] * t), ahead: -d[2] };
};
const shows = (f: { x: number; y: number; ahead: number }): boolean => f.ahead > 0.01 && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;

/** The box round the head's solid as the seat sees it, in the frame's own measure. */
const boxOf = (world: Readonly<World>, b: Ball): { x0: number; x1: number; y0: number; y1: number } => {
  const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  for (let i = 0; i <= 24; i++) {
    for (let j = 0; j < 48; j++) {
      const lat = (i / 24 - 0.5) * Math.PI;
      const lon = (j / 48) * 2 * Math.PI;
      const u: Vec3 = [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
      const off = b.q && b.half ? rot(b.q, [u[0] * b.half[0], u[1] * b.half[1], u[2] * b.half[2]]) : ([u[0] * b.r, u[1] * b.r, u[2] * b.r] as Vec3);
      const f = inFrame(world, [b.c[0] + off[0], b.c[1] + off[1], b.c[2] + off[2]]);
      if (!(f.ahead > 0.01)) continue;
      box.x0 = Math.min(box.x0, f.x);
      box.x1 = Math.max(box.x1, f.x);
      box.y0 = Math.min(box.y0, f.y);
      box.y1 = Math.max(box.y1, f.y);
    }
  }
  return box;
};

describe("the sleeve's thinned end and the box of his head, the crown's press (the lead's B3666 (2))", () => {
  it.each([
    ["no head drawn (the night as node has it)", false],
    ["his head and the wrist as the browser drew them", true],
  ] as const)("the open hand pressed 30 mm into Sal's crown and held, seed 1987, held tick 399, %s: no point of the sleeve's thinned stretch is in the seat's picture inside the box of his head", async (_name, drawn) => {
    await readTheList();
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = hands.at(tick, w);
        const b = headOf(w);
        // the crown: up the solid's own axis that stands nearest the room's up, PRESS_M inside its skin
        let to: Vec3 = [b.c[0], b.c[1] + b.r - PRESS_M, b.c[2]];
        if (b.q && b.half) {
          const axes = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(b.q!, e));
          const k = [0, 1, 2].reduce((best, i) => (Math.abs(axes[i]![1]) > Math.abs(axes[best]![1]) ? i : best), 0);
          const sign = Math.sign(axes[k]![1]) || 1;
          const reach = b.half[k]! - PRESS_M;
          to = [b.c[0] + axes[k]![0] * sign * reach, b.c[1] + axes[k]![1] * sign * reach, b.c[2] + axes[k]![2] * sign * reach];
        }
        const u = Math.min(1, (n + 1) / LEAD);
        const hand = inputs.hands.right;
        const from = w.hands.right.wrist.p;
        hand.wrist = { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q: w.hands.right.wrist.q };
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const before: ArmPose[] = [];
    const keep = () => {
      const w0 = world.hands.right.wrist;
      before.unshift({ p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]] });
      before.length = Math.min(before.length, SLEEVE.easeTicks - 1);
    };
    for (let t = 0; t < LEAD + HOLD - 1; t++) {
      night.engine.step(1);
      keep();
    }
    night.engine.step(1); // held tick 399
    const b: Ball = drawn ? { ...headOf(world), c: DRAWN.head.p, r: Math.max(...DRAWN.head.half), q: DRAWN.head.q, half: DRAWN.head.half } : headOf(world);
    const heads = drawn ? [{ c: b.c, r: b.r, q: b.q, half: b.half }] : (tablePort.headsDrawn?.(world) ?? []);
    const at = { p: drawn ? DRAWN.wrist : world.hands.right.wrist.p, q: world.hands.right.wrist.q };
    const wrist: ArmPose = { p: [at.p[0], at.p[1], at.p[2]], q: [at.q[0], at.q[1], at.q[2], at.q[3]], heads };
    const was = before.map((x) => ({ ...x, heads }));
    const box = boxOf(world, b);
    const eye = world.hands.head.p;
    const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
    let points = 0;
    let inPicture = 0;
    let inBox = 0;
    for (let z = SLEEVE.endM - SLEEVE.thinM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
      const ring = armEnd("right", wrist, config, 24, z, was);
      for (const p of ring.rim) {
        points++;
        const f = inFrame(world, p);
        if (!shows(f)) continue;
        inPicture++;
        if (f.x >= box.x0 && f.x <= box.x1 && f.y >= box.y0 && f.y <= box.y1) inBox++;
      }
    }
    let cloth = 0;
    let clothInBox = 0;
    for (let z = 0.02; z < SLEEVE.endM - SLEEVE.thinM - 1e-9; z += 0.01) {
      for (const p of armEnd("right", wrist, config, 24, z, was).rim) {
        cloth++;
        const f = inFrame(world, p);
        if (shows(f) && f.x >= box.x0 && f.x <= box.x1 && f.y >= box.y0 && f.y <= box.y1) clothInBox++;
      }
    }
    // where the band leaves the picture: the first ring up the arm from the cuff with no point in the picture
    let leaves = NaN;
    for (let z = 0.02; z <= SLEEVE.endM + 1e-9 && Number.isNaN(leaves); z += 0.01) {
      if (armEnd("right", wrist, config, 24, z, was).rim.every((p) => !shows(inFrame(world, p)))) leaves = z;
    }
    const cap = armEnd("right", wrist, config, 24, SLEEVE.endM, was);
    const capAt = inFrame(world, cap.middle);
    console.log(
      `[sleeve-reach-box] the crown, seed 1987, held tick 399 (${drawn ? "his head and the wrist as drawn in the browser" : `no head drawn, the solid ${b.q && b.half ? "an ellipsoid" : "a ball"}`}): the wrist ${far(at.p, eye).toFixed(3)} m from the eyes, the sleeve ${SLEEVE.endM} m long; ` +
        `of ${points} points of the thinned stretch ${inPicture} in the seat's picture, ${inBox} of them in the box of his head (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}); ` +
        `of ${cloth} points of the cloth that is not thinned ${clothInBox} in the box; ` +
        `the end cap's middle at x ${capAt.x.toFixed(3)}, y ${capAt.y.toFixed(3)}, ${capAt.ahead.toFixed(3)} m ahead of the eyes, ${far(cap.middle, eye).toFixed(3)} m from them; ` +
        `the first ring from the cuff with no point in the picture: ${Number.isNaN(leaves) ? "none (the band ends inside the picture)" : `${leaves.toFixed(2)} m up the built sleeve`}`,
    );
    expect(inBox, "points of the sleeve's thinned stretch in the seat's picture inside the box of his head").toBe(0);
  });
});
