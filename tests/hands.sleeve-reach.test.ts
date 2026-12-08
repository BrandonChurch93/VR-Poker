// THE SLEEVE'S END ON A FAR REACH, FROM THE SEAT (the lead's B3258 (2), Dec 7, 2026).
//
// WHY: the sleeve is SLEEVE.endM long from the wrist and its last SLEEVE.thinM thins out to nothing (ruling B823, so
// that no cut end of an arm is seen). With the hand near, that end is out of the picture. With the hand reached to a
// man's head the wrist stands further from the player's eyes than the sleeve is long, and the thinned end hangs in
// the picture. STATED by readers tz4 and mo2 on sheet m150 (10:24 PM and 10:35 PM MT): "a sleeve with no arm behind it
// ending in mid-air on his face".
//
// THE NIGHT is the crown's of tests/hands.head-forearm.test.ts and of pipeline/look/bench/hands_tools/head_press.mjs:
// night.later, seed 1987, the open right hand led in 20 ticks to 30 mm inside the skin of the solid the hands hold for
// Sal's head, at its crown, and held; read on held tick 399, the tick of the sheet's stills.
//
// THE PICTURE is the seat's (the still named "eyes": world.hands.head, config.formats.seatFovDegrees upright), 16:9.
// No picture is drawn here: the sleeve is read as rings of 24 points round its middle line as it is drawn
// (src/hands/sleeve.ts, armEnd, with the wrists before and the heads the port hands), SLEEVE.endHalfWideM by
// SLEEVE.endHalfDeepM, which is the cloth's width at its end and wider than the cloth nearer the wrist.
//
// HELD HERE, red by name until the sleeve reaches the picture's edge:
//   (a1) no point of the thinned stretch (a ring each 10 mm from SLEEVE.endM - SLEEVE.thinM to SLEEVE.endM) is in the
//        picture inside the box of his head (the box round the solid's skin as the seat sees it);
//   (a2) the band is unbroken from the cuff to the picture's edge: no point of the thinned stretch is in the picture
//        at all.
//
// TWO ROWS. A night in node draws no man, so the port hands the sleeve no head to go round and its line runs to the
// seat. In the browser the sleeve's line is turned clear of his head as it is drawn (sleeve.ts, clearOfHeads), and a
// mend that met the first row alone still left the band ending in mid-air over the felt on a drawn still (MEASURED,
// trial edd960f3, 11:14 PM MT). So the second row reads the same night with the head and the wrist as the browser
// had them on that tick: DRAWN below, copied from the record beside the still of
// pipeline/look/bench/hands_tools/head_press.mjs (rough, 1360x765, the heads' tree, held tick 399).
//
// THE BAND'S TURN AT THE ELBOW (the lead's B3313 (2), Dec 8, 2026). With the sleeve drawn on to the player's shoulder
// (trial 37bc5bda) the forearm still ran to the solved elbow, which is kept under the player's eyes: below a wrist at
// a man's brow it stood upright before his face, and the piece to the shoulder bent away from it at the elbow
// (MEASURED on sheet m152's stills, 12:21 AM MT). HELD HERE, red by name until the far reach is straight:
//   (c) on that tick the upper piece's line stands no more than 1 degree off the forearm's (armAimDrawn).
// PRINTED, no bar yet: the band's share of the seat's picture, read as the rings above joined pair by pair (each
// ring SLEEVE.endHalfWideM by SLEEVE.endHalfDeepM, the cloth's width at its end, wider than the cloth nearer the
// wrist: the share reads high for that; a pair with a point less than 0.05 m ahead of the eyes is left out: the
// share reads low for that), on a grid of 272 by 153, beside the approved pictures' sleeves, 2.9% and 1.4% (STATED
// by the lead, B3313).
//
// What this file does not read: the hand's skin that shows from the seat (the lead's (b): a count of pixels, printed
// by pipeline/look/bench/hands_tools on a drawn still), and whether a man's head hides the sleeve.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { qConj, rot } from "../src/hands/math";
import type { Solid } from "../src/hands/port";
import { SLEEVE, armAimDrawn, armEnd, type ArmPose } from "../src/hands/sleeve";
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

describe("the sleeve's end on a far reach, from the seat (the lead's B3258 (2))", () => {
  it.each([
    ["no head drawn (the night as node has it)", false],
    ["his head and the wrist as the browser drew them", true],
  ] as const)("the open hand pressed 30 mm into Sal's crown and held, seed 1987, held tick 399, %s: no point of the sleeve's thinned stretch is in the seat's picture, in the box of his head or anywhere, and the band turns 1 degree or less at the elbow", async (_name, drawn) => {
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
    // where the band leaves the picture: the first ring up the arm from the cuff with no point in the picture
    let leaves = NaN;
    for (let z = 0.02; z <= SLEEVE.endM + 1e-9 && Number.isNaN(leaves); z += 0.01) {
      if (armEnd("right", wrist, config, 24, z, was).rim.every((p) => !shows(inFrame(world, p)))) leaves = z;
    }
    const cap = armEnd("right", wrist, config, 24, SLEEVE.endM, was);
    // (c) the band's turn at the elbow, and the band's share of the picture
    const aim = armAimDrawn("right", wrist, was);
    const l1 = rot(aim.forearm.q, [0, 0, 1]), l2 = rot(aim.upper.q, [0, 0, 1]);
    const turnDeg = (Math.acos(Math.max(-1, Math.min(1, l1[0] * l2[0] + l1[1] * l2[1] + l1[2] * l2[2]))) * 180) / Math.PI;
    const GW = 272, GH = 153;
    const cells = new Uint8Array(GW * GH);
    let ringBefore: { x: number; y: number }[] | null = null;
    for (let z = 0; z <= SLEEVE.endM + 1e-9; z += 0.005) {
      const fs = armEnd("right", wrist, config, 24, z, was).rim.map((p) => inFrame(world, p));
      const ring = fs.every((f) => f.ahead >= 0.05) ? fs.map((f) => ({ x: ((f.x + 1) / 2) * GW, y: ((1 - f.y) / 2) * GH })) : null;
      if (ring && ringBefore) {
        // the hull of the two rings, and the cells whose middle lies in it
        const pts = [...ring, ...ringBefore].sort((u, v) => u.x - v.x || u.y - v.y);
        const turnOf = (o: { x: number; y: number }, u: { x: number; y: number }, v: { x: number; y: number }) => (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x);
        const half = (list: { x: number; y: number }[]) => {
          const h: { x: number; y: number }[] = [];
          for (const q of list) {
            while (h.length >= 2 && turnOf(h[h.length - 2]!, h[h.length - 1]!, q) <= 0) h.pop();
            h.push(q);
          }
          h.pop();
          return h;
        };
        const hull = [...half(pts), ...half([...pts].reverse())];
        const x0 = Math.max(0, Math.floor(Math.min(...hull.map((q) => q.x)))), x1 = Math.min(GW - 1, Math.ceil(Math.max(...hull.map((q) => q.x))));
        const y0 = Math.max(0, Math.floor(Math.min(...hull.map((q) => q.y)))), y1 = Math.min(GH - 1, Math.ceil(Math.max(...hull.map((q) => q.y))));
        for (let gy = y0; gy <= y1; gy++) {
          for (let gx = x0; gx <= x1; gx++) {
            const c = { x: gx + 0.5, y: gy + 0.5 };
            if (hull.every((q, i) => turnOf(q, hull[(i + 1) % hull.length]!, c) >= 0)) cells[gy * GW + gx] = 1;
          }
        }
      }
      ringBefore = ring;
    }
    // how near the band's middle line comes to the eyes, and where (a line through the eyes fills the picture)
    let nearM = Infinity, nearAt = 0, nearDown = 0;
    for (let z = 0; z <= SLEEVE.endM + 1e-9; z += 0.005) {
      const m = armEnd("right", wrist, config, 24, z, was).middle;
      if (far(m, eye) < nearM) { nearM = far(m, eye); nearAt = z; nearDown = eye[1] - m[1]; }
    }
    const sharePct = (cells.reduce((sum, v) => sum + v, 0) / (GW * GH)) * 100;
    const capAt = inFrame(world, cap.middle);
    console.log(
      `[sleeve-reach] the crown, seed 1987, held tick 399 (${drawn ? "his head and the wrist as drawn in the browser" : `no head drawn, the solid ${b.q && b.half ? "an ellipsoid" : "a ball"}`}): the wrist ${far(at.p, eye).toFixed(3)} m from the eyes, the sleeve ${SLEEVE.endM} m long; ` +
        `of ${points} points of the thinned stretch ${inPicture} in the seat's picture, ${inBox} of them in the box of his head (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}); ` +
        `the end cap's middle at x ${capAt.x.toFixed(3)}, y ${capAt.y.toFixed(3)}, ${capAt.ahead.toFixed(3)} m ahead of the eyes, ${far(cap.middle, eye).toFixed(3)} m from them; ` +
        `the first ring from the cuff with no point in the picture: ${Number.isNaN(leaves) ? "none (the band ends inside the picture)" : `${leaves.toFixed(2)} m up the built sleeve`}`,
    );
    console.log(`[sleeve-reach] the same tick (${drawn ? "as drawn in the browser" : "no head drawn"}): the upper piece's line ${turnDeg.toFixed(2)} degrees off the forearm's at the elbow (drawn ${(aim.stretch ?? 1).toFixed(2)} times its built length); the band's share of the seat's picture ${sharePct.toFixed(1)}% (approved sleeves 2.9% and 1.4%; no bar); the band's middle line comes nearest the eyes at ${nearM.toFixed(3)} m, ${nearAt.toFixed(3)} m up the built sleeve, ${nearDown.toFixed(3)} m below them`);
    expect(inBox, "points of the sleeve's thinned stretch in the seat's picture inside the box of his head (NOT MET until the sleeve reaches the picture's edge)").toBe(0);
    expect(inPicture, "points of the sleeve's thinned stretch in the seat's picture (NOT MET until the band runs unbroken from the cuff to the picture's edge)").toBe(0);
    expect(turnDeg, "the upper piece's line off the forearm's at the elbow on this far reach, degrees (NOT MET until the far reach is straight)").toBeLessThanOrEqual(1);
  });
});
