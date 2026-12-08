// THE SLEEVE ON THE CROWN'S PRESS (the lead's B3710 (2 a), Dec 8, 2026).
//
// The open right hand pressed 30 mm into Sal's crown from the seat and held, the head not leaned, seed 1987, held
// tick 399; read twice: as node has the night, and with his head and the wrist as the browser drew them. The
// points are the built sleeve's own rings, the same on the rough and the film hand.
//
// HELD:
//   (1) no point of the sleeve that is drawn stands in the seat's picture inside the box of his head;
//   (2) none stands in the seat's picture above his brow line;
//   (3) the elbow is 0.20 m or more below the height of the eyes (ruling B650, 2).
// The sleeve is counted from the cuff's rim (SLEEVE.cuffM) to where its cloth is drawn to (sleeveDrawnM): the hand
// and the cuff are not the sleeve's.
//
// HIS BROW LINE (my own reckoning, said here so it can be judged): 0.199 m under the crown of the solid held for
// his head, along the solid's own up. From a reader's px on sheet m242 (STATED: the head from y 158 to 343, the
// brows' top row at y 240, so 0.443 of the way from the crown to the chin) and the men's builder's print of
// 7:35 AM (STATED: the chin 0.206 m under the solid's middle, the crown 0.243 m over it: 0.449 m in all).
//
// MEASURED when written, on 904b1869 and on the tree of 1727ac1d: see the rows' own prints.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { qConj, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { SLEEVE, armEnd, elbowFor, reachOf, sleeveDrawnM, type ArmPose } from "../src/hands/sleeve";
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
const BROW_UNDER_CROWN_M = 0.199;
const ELBOW_BELOW_EYES_M = 0.2;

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


/** The solid's own up (the axis that stands nearest the room's up) and its half length that way. */
const upOf = (b: Ball): { up: Vec3; half: number } => {
  if (!(b.q && b.half)) return { up: [0, 1, 0], half: b.r };
  const axes = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => rot(b.q!, e));
  const k = [0, 1, 2].reduce((best, i) => (Math.abs(axes[i]![1]) > Math.abs(axes[best]![1]) ? i : best), 0);
  const sign = Math.sign(axes[k]![1]) || 1;
  return { up: [axes[k]![0] * sign, axes[k]![1] * sign, axes[k]![2] * sign], half: b.half[k]! };
};

type Read = { points: number; inPicture: number; inBox: number; aboveBrow: number; elbowBelow: number; say: string };
const made = new Map<boolean, Promise<Read>>();
const read = (drawn: boolean): Promise<Read> => {
  let r = made.get(drawn);
  if (!r) made.set(drawn, (r = readNow(drawn)));
  return r;
};
const readNow = async (drawn: boolean): Promise<Read> => {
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
      const u0 = upOf(b);
      // the crown: up the solid's own up, PRESS_M inside its skin
      const reach = u0.half - PRESS_M;
      const to: Vec3 = [b.c[0] + u0.up[0] * reach, b.c[1] + u0.up[1] * reach, b.c[2] + u0.up[2] * reach];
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
  const u0 = upOf(b);
  const brow = inFrame(world, [b.c[0] + u0.up[0] * (u0.half - BROW_UNDER_CROWN_M), b.c[1] + u0.up[1] * (u0.half - BROW_UNDER_CROWN_M), b.c[2] + u0.up[2] * (u0.half - BROW_UNDER_CROWN_M)]);
  const eye = world.hands.head.p;
  const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
  const drawnTo = sleeveDrawnM("right", wrist, config);
  let points = 0;
  let inPicture = 0;
  let inBox = 0;
  let aboveBrow = 0;
  let built = 0;
  for (let z = SLEEVE.cuffM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
    built += 24;
    if (!(z < drawnTo - 1e-9)) continue; // at and past where the cloth is drawn to, nothing of it is left
    for (const p of armEnd("right", wrist, config, 24, z, was).rim) {
      points++;
      const f = inFrame(world, p);
      if (!shows(f)) continue;
      inPicture++;
      if (f.x >= box.x0 && f.x <= box.x1 && f.y >= box.y0 && f.y <= box.y1) inBox++;
      if (f.y > brow.y) aboveBrow++;
    }
  }
  const e = elbowFor("right", wrist, config);
  const elbowBelow = eye[1] - e.elbow[1];
  const say =
    `[sleeve-crown] seed 1987, held tick 399 (${drawn ? "his head and the wrist as drawn in the browser" : `as node has it, the solid ${b.q && b.half ? "an ellipsoid" : "a ball"}`}): ` +
    `the eyes at ${eye.map((a) => a.toFixed(3)).join(", ")} (the seat's height ${config.seat.eyeHeightM.toFixed(3)}); the wrist ${far(at.p, eye).toFixed(3)} m from the eyes, ${reachOf("right", wrist, config).toFixed(3)} m from its shoulder ` +
    `(the arm's two bones span ${(SLEEVE.upperArmM + SLEEVE.forearmM).toFixed(2)} m); the cloth drawn to ${drawnTo.toFixed(3)} m from the wrist of ${SLEEVE.endM} built; ` +
    `of ${built} points of the built sleeve past the cuff ${points} are drawn: ${inPicture} in the seat's picture, ${inBox} in the box of his head (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}), ` +
    `${aboveBrow} above his brow line (y ${brow.y.toFixed(3)}); the elbow at ${e.elbow.map((a) => a.toFixed(3)).join(", ")}, ${elbowBelow.toFixed(3)} m below the eyes' height`;
  console.log(say);
  return { points, inPicture, inBox, aboveBrow, elbowBelow, say };
};

describe("the sleeve on the crown's press from the seat, the head not leaned (the lead's B3710 (2 a))", () => {
  const two = [
    ["as node has the night", false],
    ["his head and the wrist as the browser drew them", true],
  ] as const;
  it.each(two)("the open hand pressed 30 mm into Sal's crown and held, seed 1987, held tick 399, %s: no drawn point of the sleeve is in the seat's picture inside the box of his head", async (_name, drawn) => {
    const r = await read(drawn);
    expect(r.inBox, "drawn points of the sleeve in the seat's picture inside the box of his head").toBe(0);
  });
  it.each(two)("the same press, %s: no drawn point of the sleeve is in the seat's picture above his brow line", async (_name, drawn) => {
    const r = await read(drawn);
    expect(r.aboveBrow, "drawn points of the sleeve in the seat's picture above his brow line").toBe(0);
  });
  it.each(two)("the same press, %s: the elbow is 0.20 m or more below the height of the eyes (ruling B650, 2)", async (_name, drawn) => {
    const r = await read(drawn);
    expect(r.elbowBelow, "how far the elbow is below the eyes' height, metres").toBeGreaterThanOrEqual(ELBOW_BELOW_EYES_M);
  });
});
