// THE SLEEVE'S END AT THE NIGHT'S OWN FARTHEST REACH, FROM THE SEAT (the lead's B3782 (3 a), Dec 8, 2026).
//
// WHY: two readers of sheet m250 (vq7 and mo2, 9:03 AM MT) both named it in the sleeve as it stands: at the farthest
// reach of the made-up player's night the reaching arm's sleeve ends inside the picture, over the table's rim, in a
// see-through fade (in the rough tier a checker of px), and does not reach the picture's edge. The sleeve is
// SLEEVE.endM long from the wrist and its last SLEEVE.thinM thins out to nothing (ruling B823); with the wrist far
// out over the felt that thinned stretch lies in the picture.
//
// THE NIGHT: hand.whole, seed 1987, played by the made-up player's hands; the list is read before it (B904). THE TICK
// is found here and not written down: the step, of steps 1 to TICKS, at which a wrist stands farthest from its own
// shoulder over the seat (MEASURED on agent/blender-hands-trial-elbowhigh, Dec 8: the left wrist, the world's tick
// 9064, 0.849 m).
//
// THE SECOND ROW, THE PRESS (the lead's B3801 (4): road (ii) "puts that end over the table in plain view"): the open
// right hand's palm on Sal's head at the place P5 of tests/hands.elbow-high.test.ts (the wrist and his head as the
// page drew them at the pressed tick, commit 71eb9fa6), from the page's seat (eyes at the seat, turned as the page's
// stills from the seat are: press_read.ts, PAGE_EYES_TURN). The same bar: no point of the thinned stretch in the
// picture.
//
// THE PICTURE is the seat's (the still named "eyes": world.hands.head, config.formats.seatFovDegrees upright), 16:9.
// No picture is drawn here: the sleeve is read as rings of 24 points round its middle line as it is drawn
// (src/hands/sleeve.ts, armEnd, with the wrists before and the heads the port hands), as tests/hands.sleeve-reach.test.ts
// reads it at the crown's press.
//
// HELD HERE, the bar as the lead wrote it: 0 see-through sleeve in the picture; the sleeve is solid to the picture's
// edge. Read as: no point of the thinned stretch (a ring each 10 mm from SLEEVE.endM - SLEEVE.thinM to SLEEVE.endM)
// of the reaching arm's sleeve is in the picture.
// THE THIRD ROW, THE SLEEVE AS IT IS DRAWN (added with the mend's rows, 10:58 AM MT): the two rows above read the
// sleeve from src/hands/sleeve.ts (armEnd). The page draws it by the bones of the hand's file (src/hands/clay-pose.ts,
// poseClayHand: the bone named "upper-arm"). Held: at the press at P5, with the rough tier's right hand posed as the
// page poses it, the ring of the built sleeve where its cloth begins to thin (24 points, SLEEVE.endM - SLEEVE.thinM
// up the built arm), carried by that bone, has no point in the seat's picture, and its middle lies where armEnd reads
// it, to 1e-6 m.
// THE FOURTH ROW, A TRIAL (the lead's B3882 (1), 11:01 AM MT: "the cloth's picture places scaled along the sleeve by
// the same factor, so the weave repeats and is not stretched"): at the same press the film tier's right hand, posed
// as the page poses it, carries for its denim a rule that lays the cloth's pictures again along the piece above the
// elbow where that piece is drawn longer. Held: the hand's rig names the rule (sleeveWeave); the stretch it hands
// the program is armAim's at this wrist (above 1 here); the picture's rate along the built arm that the rule
// carries is the mesh's own (the second picture place's change from the lowest ring above the elbow's blend to the
// highest below the end's own ring, over the built metres between, to 3 in 100); and the denim's program, given a program with three's own
// place for the picture places, comes back with the stretch as a uniform and the base picture's place moved. The
// rough tier's hand names no such rule: its one sheet holds the sleeve as an island (not read as a fault here).
// What the row does not read: the picture itself (a sheet by lot is the reading of that).
// What this file does not read: whether a solid thing stands between the eyes and the sleeve's end (the lead's "or
// ends behind a solid thing"); a row for that is written when a mend takes that road.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Quat, Vec3, World } from "../src/core/world";
import { captureClayHandRest, poseClayHand } from "../src/hands/clay-pose";
import { qConj, rot } from "../src/hands/math";
import { SLEEVE, armAim, armEnd, shoulderOf, type ArmPose } from "../src/hands/sleeve";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";
import { PAGE_EYES_TURN } from "../pipeline/look/bench/hands_tools/press_read";

const ASPECT = 16 / 9;
const TICKS = 7400;
const SIDES: HandSide[] = ["left", "right"];
type Eye = { p: Vec3; q: [number, number, number, number] };

/** A room point in the seat's picture: x and y run from -1 to 1 across the frame; `ahead` is metres in front of the eyes. */
const inFrame = (eye: Eye, p: Readonly<Vec3>): { x: number; y: number; ahead: number } => {
  const d = rot(qConj(eye.q), [p[0] - eye.p[0], p[1] - eye.p[1], p[2] - eye.p[2]]);
  const t = Math.tan((config.formats.seatFovDegrees * Math.PI) / 360);
  return { x: d[0] / (-d[2] * t * ASPECT), y: d[1] / (-d[2] * t), ahead: -d[2] };
};
const shows = (f: { x: number; y: number; ahead: number }): boolean => f.ahead > 0.01 && Math.abs(f.x) <= 1 && Math.abs(f.y) <= 1;
const far = (a: Readonly<Vec3>, c: Readonly<Vec3>): number => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);

describe("the sleeve's end at the night's own farthest reach, from the seat (the lead's B3782 (3 a))", () => {
  it(`hand.whole, seed 1987, the step of steps 1 to ${TICKS} at which a wrist stands farthest from its shoulder: no point of that sleeve's thinned stretch is in the seat's picture`, async () => {
    await readTheList();
    const night = startNight({ preset: "hand.whole", seed: 1987 });
    const world = night.engine.world as World;
    const before: Record<HandSide, ArmPose[]> = { left: [], right: [] };
    let best: { side: HandSide; tick: number; reach: number; wrist: ArmPose; was: ArmPose[]; eye: Eye } | null = null;
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      for (const side of SIDES) {
        const w0 = world.hands[side].wrist;
        const reach = far(w0.p, shoulderOf(side, config));
        if (!best || reach > best.reach) {
          const heads = tablePort.headsDrawn?.(world) ?? [];
          const eye = world.hands.head;
          best = {
            side, tick: world.tick, reach,
            wrist: { p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]], heads },
            was: before[side].map((x) => ({ ...x, heads })),
            eye: { p: [eye.p[0], eye.p[1], eye.p[2]], q: [eye.q[0], eye.q[1], eye.q[2], eye.q[3]] },
          };
        }
        before[side].unshift({ p: [w0.p[0], w0.p[1], w0.p[2]], q: [w0.q[0], w0.q[1], w0.q[2], w0.q[3]] });
        before[side].length = Math.min(before[side].length, SLEEVE.easeTicks - 1);
      }
    }
    const b = best!;
    let points = 0, inPicture = 0;
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let z = SLEEVE.endM - SLEEVE.thinM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
      for (const p of armEnd(b.side, b.wrist, config, 24, z, b.was).rim) {
        points++;
        const f = inFrame(b.eye, p);
        if (!shows(f)) continue;
        inPicture++;
        box.x0 = Math.min(box.x0, f.x); box.x1 = Math.max(box.x1, f.x); box.y0 = Math.min(box.y0, f.y); box.y1 = Math.max(box.y1, f.y);
      }
    }
    // where the band leaves the picture: the first ring up the arm from the cuff with no point in the picture
    let leaves = NaN;
    for (let z = 0.02; z <= SLEEVE.endM + 1e-9 && Number.isNaN(leaves); z += 0.01) {
      if (armEnd(b.side, b.wrist, config, 24, z, b.was).rim.every((p) => !shows(inFrame(b.eye, p)))) leaves = z;
    }
    const cap = armEnd(b.side, b.wrist, config, 24, SLEEVE.endM, b.was);
    const capAt = inFrame(b.eye, cap.middle);
    console.log(
      `[sleeve-far] hand.whole, seed 1987: the farthest reach of steps 1 to ${TICKS} is the ${b.side} wrist's at the world's tick ${b.tick}, ${b.reach.toFixed(3)} m from its shoulder over the seat, ${far(b.wrist.p, b.eye.p).toFixed(3)} m from the eyes; the sleeve ${SLEEVE.endM} m long, its last ${SLEEVE.thinM} m thinned; ` +
        `of ${points} points of the thinned stretch ${inPicture} in the seat's picture${inPicture ? ` (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}; the frame runs -1 to 1)` : ""}; ` +
        `the end cap's middle at x ${capAt.x.toFixed(3)}, y ${capAt.y.toFixed(3)}, ${far(cap.middle, b.eye.p).toFixed(3)} m from the eyes; ` +
        `the first ring from the cuff with no point in the picture: ${Number.isNaN(leaves) ? "none (the band ends inside the picture)" : `${leaves.toFixed(2)} m up the built sleeve`}`,
    );
    expect(inPicture, "points of the sleeve's thinned stretch in the seat's picture at the night's farthest reach").toBe(0);
  });
  it("the open right hand's palm on Sal's head at the place P5, the wrist and his head as the page drew them, from the page's seat: no point of that sleeve's thinned stretch is in the seat's picture", () => {
    const head = { c: [-0.003364989763992519, 1.176147396332648, -0.6450213140422332] as Vec3, q: [0.19191220546393908, 0.000910070333826499, -0.0001779616159976018, 0.9814116595474182] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
    const wrist: ArmPose = {
      p: [0.07800439130794048, 1.2544922159921648, -0.45064587525848954],
      q: [0.6379769604268616, 0.15705188129224912, -0.2538988665680705, 0.7098277749584874],
      heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }],
    };
    const seat = shoulderOf("right", config);
    const eye: Eye = { p: [0, config.seat.eyeHeightM, seat[2]], q: [PAGE_EYES_TURN[0], PAGE_EYES_TURN[1], PAGE_EYES_TURN[2], PAGE_EYES_TURN[3]] };
    let points = 0, inPicture = 0;
    const box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    for (let z = SLEEVE.endM - SLEEVE.thinM; z <= SLEEVE.endM + 1e-9; z += 0.01) {
      for (const p of armEnd("right", wrist, config, 24, z, []).rim) {
        points++;
        const f = inFrame(eye, p);
        if (!shows(f)) continue;
        inPicture++;
        box.x0 = Math.min(box.x0, f.x); box.x1 = Math.max(box.x1, f.x); box.y0 = Math.min(box.y0, f.y); box.y1 = Math.max(box.y1, f.y);
      }
    }
    const cap = armEnd("right", wrist, config, 24, SLEEVE.endM, []);
    const capAt = inFrame(eye, cap.middle);
    console.log(
      `[sleeve-far] the press at P5: eyes at (${eye.p.map((x) => x.toFixed(3)).join(", ")}); of ${points} points of the thinned stretch ${inPicture} in the seat's picture${inPicture ? ` (x ${box.x0.toFixed(3)} to ${box.x1.toFixed(3)}, y ${box.y0.toFixed(3)} to ${box.y1.toFixed(3)}; the frame runs -1 to 1)` : ""}; the end cap's middle at x ${capAt.x.toFixed(3)}, y ${capAt.y.toFixed(3)}, ${far(cap.middle, eye.p).toFixed(3)} m from the eyes, ${far(cap.middle, wrist.p).toFixed(3)} m from the wrist`,
    );
    expect(inPicture, "points of the sleeve's thinned stretch in the seat's picture at the press").toBe(0);
  });
  it("the same press, the rough tier's right hand posed as the page poses it: the ring where the built sleeve's cloth begins to thin, carried by the bone named upper-arm, has no point in the seat's picture and its middle lies where armEnd reads it", async () => {
    const g = globalThis as Record<string, unknown>;
    const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
    g.window = globalThis;
    g.self = globalThis;
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
    try {
      const head = { c: [-0.003364989763992519, 1.176147396332648, -0.6450213140422332] as Vec3, q: [0.19191220546393908, 0.000910070333826499, -0.0001779616159976018, 0.9814116595474182] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
      const wrist: ArmPose = {
        p: [0.07800439130794048, 1.2544922159921648, -0.45064587525848954],
        q: [0.6379769604268616, 0.15705188129224912, -0.2538988665680705, 0.7098277749584874],
        heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }],
      };
      const seat = shoulderOf("right", config);
      const eye: Eye = { p: [0, config.seat.eyeHeightM, seat[2]], q: [PAGE_EYES_TURN[0], PAGE_EYES_TURN[1], PAGE_EYES_TURN[2], PAGE_EYES_TURN[3]] };
      const buf = fs.readFileSync(path.resolve(process.cwd(), "public/models/hands/right-hand.rough.glb"));
      const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
      const rig = captureClayHandRest(root);
      // the bone's own rest, in the hand's frame, before it is posed: a built point v of the sleeve is restInverse v in the bone
      const bone = rig.upperArm!.bone;
      root.position.set(0, 0, 0);
      root.quaternion.set(0, 0, 0, 1);
      root.updateMatrixWorld(true);
      const restInverse = bone.matrixWorld.clone().invert();
      poseClayHand(rig, "right", wrist, 0, [0, 0, 0, 0, 0]);
      root.updateMatrixWorld(true);
      const z = SLEEVE.endM - SLEEVE.thinM;
      const drawn = (v: Vec3): Vec3 => {
        const p = new THREE.Vector3(v[0], v[1], v[2]).applyMatrix4(restInverse).applyMatrix4(bone.matrixWorld);
        return [p.x, p.y, p.z];
      };
      let inPicture = 0;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 2 * Math.PI;
        if (shows(inFrame(eye, drawn([Math.cos(a) * SLEEVE.endHalfWideM, Math.sin(a) * SLEEVE.endHalfDeepM, z])))) inPicture++;
      }
      const middle = drawn([0, 0, z]);
      const read = armEnd("right", wrist, config, 24, z, []).middle;
      const at = inFrame(eye, middle);
      console.log(`[sleeve-far] the press at P5, the rough right hand as posed: the ring where the cloth begins to thin, by the bone: ${inPicture} of 24 points in the seat's picture; its middle ${far(middle, wrist.p).toFixed(3)} m from the wrist at x ${at.x.toFixed(3)}, y ${at.y.toFixed(3)}, ${far(middle, read).toExponential(2)} m from where armEnd reads it; the bone's scale (${bone.scale.toArray().map((x) => x.toFixed(3)).join(", ")})`);
      expect(far(middle, read), "the ring's middle by the bone, off armEnd's, metres").toBeLessThanOrEqual(1e-6);
      expect(inPicture, "points of the ring where the cloth begins to thin, as drawn, in the seat's picture at the press").toBe(0);
    } finally {
      g.window = had.window;
      g.self = had.self;
      g.createImageBitmap = had.createImageBitmap;
    }
  });
  it("a trial (B3882 (1)), the same press, the film tier's right hand posed as the page poses it: its denim carries the rule that lays the cloth's pictures again along the longer piece, at the mesh's own rate and the arm's own stretch; the rough tier's names none", async () => {
    const g = globalThis as Record<string, unknown>;
    const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
    g.window = globalThis;
    g.self = globalThis;
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
    try {
      const head = { c: [-0.003364989763992519, 1.176147396332648, -0.6450213140422332] as Vec3, q: [0.19191220546393908, 0.000910070333826499, -0.0001779616159976018, 0.9814116595474182] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
      const wrist: ArmPose = {
        p: [0.07800439130794048, 1.2544922159921648, -0.45064587525848954],
        q: [0.6379769604268616, 0.15705188129224912, -0.2538988665680705, 0.7098277749584874],
        heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }],
      };
      type Weave = { stretch: { value: number }; perM: Record<string, number> };
      const hand = async (tier: "film" | "rough") => {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/right-hand.${tier}.glb`));
        const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
        const rig = captureClayHandRest(root);
        poseClayHand(rig, "right", wrist, 0, [0, 0, 0, 0, 0]);
        return { root, weave: (rig as unknown as { sleeveWeave?: Weave }).sleeveWeave };
      };
      const film = await hand("film");
      const rough = await hand("rough");
      const stretch = armAim("right", wrist, config).stretch;
      // the mesh's own rate: the denim's mesh, the lowest and the highest ring above the elbow's blend
      let own = NaN, name = "", programHas = false, uniformIs = NaN;
      film.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh || /_shadow/i.test(mesh.name)) return;
        const material = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).find((m) => /denim/i.test(m.name));
        const at = mesh.geometry.getAttribute("position"), uv = mesh.geometry.getAttribute("uv");
        if (!material || !at || !uv) return;
        let lo = Infinity, hi = -Infinity;
        // the end's own ring is left out: the cap's points lie on it with picture places of their own
        for (let i = 0; i < at.count; i++) { const z = at.getZ(i); if (z > SLEEVE.forearmM + SLEEVE.elbowBlendM && z < SLEEVE.endM - 1e-3) { lo = Math.min(lo, z); hi = Math.max(hi, z); } }
        if (!(hi > lo)) return;
        const mean = (z0: number): number => { let n = 0, sum = 0; for (let i = 0; i < at.count; i++) if (Math.abs(at.getZ(i) - z0) < 1e-4) { n++; sum += uv.getY(i); } return sum / n; };
        own = (mean(hi) - mean(lo)) / (hi - lo);
        name = material.name;
        const program = { vertexShader: "#include <uv_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n}", fragmentShader: "void main() {\n\t#include <clipping_planes_fragment>\n}", uniforms: {} as Record<string, { value: unknown }> };
        (material.onBeforeCompile as unknown as (s: typeof program, r: unknown) => void)(program, null);
        programHas = program.vertexShader.includes("uniform float uSleeveStretch;") && /vMapUv \+= /.test(program.vertexShader);
        uniformIs = Number(program.uniforms.uSleeveStretch?.value);
      });
      const carried = film.weave?.perM[name];
      console.log(`[sleeve-far] a trial, the cloth's pictures laid again: the film right hand at P5: the rig ${film.weave ? "names" : "does not name"} the rule; the arm's stretch ${stretch.toFixed(3)}, handed to the program ${film.weave ? film.weave.stretch.value.toFixed(3) : "(none)"}, the program's uniform ${Number.isNaN(uniformIs) ? "(none)" : uniformIs.toFixed(3)}; the picture's rate along the built arm: the mesh's own ${own.toFixed(3)} per metre (${name || "no denim"}), carried ${carried === undefined ? "(none)" : carried.toFixed(3)}; the program has the rule: ${programHas}; the rough right hand ${rough.weave ? "names" : "does not name"} the rule`);
      expect(film.weave, "the film hand's rig names the rule (sleeveWeave)").toBeDefined();
      expect(stretch, "the arm's stretch at the press").toBeGreaterThan(1);
      expect(film.weave!.stretch.value, "the stretch handed to the program").toBeCloseTo(stretch, 9);
      expect(Math.abs(carried! / own - 1), "the rate the rule carries, off the mesh's own, as a share").toBeLessThanOrEqual(0.03);
      expect(programHas, "the denim's program has the uniform and moves the base picture's place").toBe(true);
      expect(uniformIs, "the program's uniform is the rig's").toBeCloseTo(stretch, 9);
      expect(rough.weave, "the rough hand's rig names no such rule").toBeUndefined();
    } finally {
      g.window = had.window;
      g.self = had.self;
      g.createImageBitmap = had.createImageBitmap;
    }
  });
});
