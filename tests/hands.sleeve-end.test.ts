// The end of a sleeve never shows from the seat (ruling B417, 2a).
//
// A clay hand's sleeve ends up the arm in a flat cap. From the player's seat on the page (the view room.v1, the
// game's own upright angle) no point of that cap is inside the frame at 4:3, 16:9 and 21:9 with the hands at rest,
// holding (the fan held up to look, the fan turned to the men, a glass carried), and at the farthest knock (the
// spot measured for ruling B399, 4: pipeline/look/bench/hands_pass27/far_knock.json), both hands, both tiers. Two
// more that the ruling does not name are held to the same: a chip carried over the pot, and the left wrist raised
// to read the watch.
//
// The cap is read off the built files: every vertex of the hand's cloth within 3 mm of its far end, posed by the
// library as the game poses it (`poseClayHand` with no forearm given) and carried through its bones.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { captureClayHandRest, disposeClayHandRig, poseClayHand, type ClayHandRig } from "../src/hands/clay-pose";
import { gripFor } from "../src/hands/grips";
import { carryPose, knockPose, lookPose, restPose, showPose, watchPose, type HandPose } from "../src/hands/poses";
import type { ThingShape } from "../src/hands/port";
import { lerp3, qAxis, qMul, qSlerp, rot } from "../src/hands/math";
import { SLEEVE, SLEEVE_STRAIGHT, armEnd, elbowFor, elbowOf, shoulderOf, sleeveAim, sleeveEnd } from "../src/hands/sleeve";

const SIDES: HandSide[] = ["left", "right"];
const TIERS = ["rough", "film"] as const;
const ASPECTS: [string, number][] = [["4:3", 4 / 3], ["16:9", 16 / 9], ["21:9", 21 / 9]];
/** How far outside the frame's edge the cap must be, as a share of the frame's half width or half height. */
const CLEAR = 0.02;
const VIEW = gameViews["room.v1"]!;
const feltY = config.seat.tableHeightM;
const sx = (side: HandSide) => (side === "left" ? -1 : 1);
/** The farthest spot the knock key strikes, measured for the right hand (far_knock.json, farthest.struckAt); the left's is its mirror. */
const FAR_KNOCK: Vec3 = [-0.0945076, feltY, 0.1674762];

const thing = (kind: string, radius: number, halfHeight: number, flat: boolean): ThingShape =>
  ({ id: kind, kind, p: [0, feltY, 0.3], q: [0, 0, 0, 1], radius, halfHeight, flat }) as ThingShape;
const FAN = thing("fan", 0.05, 0.045, true);
const GLASS = thing("whiskey_glass", 0.036, 0.045, false);
const CHIP = thing("chip", 0.0195, 0.0017, true);

const posesOf = (side: HandSide): [string, HandPose][] => {
  const s = sx(side);
  // the right hand's farthest spot is across the body, on the left of the middle; the left hand's is its mirror
  const far: Vec3 = [s * FAR_KNOCK[0], FAR_KNOCK[1], FAR_KNOCK[2]];
  return [
    ["at rest", restPose(side, config)],
    ["holding the fan up to look", lookPose(side, config, gripFor(side, FAN), VIEW.from)],
    ["holding the fan to the men", showPose(side, config, gripFor(side, FAN))],
    ["holding a glass over the felt", carryPose(side, config, GLASS, [s * 0.2, feltY + 0.1, 0.4])],
    ["the farthest knock, raised", knockPose(side, config, far, 0.08)],
    ["the farthest knock, struck", knockPose(side, config, far, 0)],
    ["a chip carried over the pot", carryPose(side, config, CHIP, [0, feltY + 0.06, 0.08])],
    ...(side === "left" ? ([["the watch raised to read", watchPose(config, VIEW.from)]] as [string, HandPose][]) : []),
  ];
};

/** A room point in the frame's own measure: x and y run from -1 to 1 across the frame; `ahead` is metres in front of the eye. */
const inFrame = (() => {
  const from = new THREE.Vector3(...VIEW.from);
  const m = new THREE.Matrix4().lookAt(from, new THREE.Vector3(...VIEW.aim), new THREE.Vector3(...VIEW.up));
  const right = new THREE.Vector3().setFromMatrixColumn(m, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(m, 1);
  const back = new THREE.Vector3().setFromMatrixColumn(m, 2);
  return (p: THREE.Vector3, aspect: number) => {
    const d = p.clone().sub(from);
    const ahead = -d.dot(back);
    const t = Math.tan((eyesFovDegrees(config, aspect) * Math.PI) / 360);
    return { x: d.dot(right) / (ahead * t * aspect), y: d.dot(up) / (ahead * t), ahead };
  };
})();
/** How far inside the frame a point is: above 0 it shows; the cap must be at -CLEAR or less. */
const shows = (p: THREE.Vector3, aspect: number): number => {
  const f = inFrame(p, aspect);
  if (f.ahead <= 0.01) return -Infinity; // behind the eye
  return Math.min(1 - Math.abs(f.x), 1 - Math.abs(f.y));
};

let prevSelf: unknown;
let prevCreateImageBitmap: unknown;
const rigs = new Map<string, { rig: ClayHandRig; cap: { mesh: THREE.SkinnedMesh; index: number[] }; farZ: number; halfWide: number; halfDeep: number }>();

beforeAll(async () => {
  const g = globalThis as Record<string, unknown>;
  prevSelf = g.self;
  prevCreateImageBitmap = g.createImageBitmap;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  for (const tier of TIERS) {
    for (const side of SIDES) {
      const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
      const gltf = await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
      const rig = captureClayHandRest(gltf.scene);
      // the cloth: the film tier's cuff mesh, the rough tier's one hand mesh; its far end is the cap
      let mesh: THREE.SkinnedMesh | undefined;
      gltf.scene.traverse((o) => {
        const sk = o as THREE.SkinnedMesh;
        if (sk.isSkinnedMesh && (tier === "film" ? /denim_cuff/.test(o.name) : o.name === `${side}_hand`)) mesh = sk;
      });
      if (!mesh) throw new Error(`no cloth in ${side}-hand.${tier}.glb`);
      const pos = mesh.geometry.getAttribute("position");
      let farZ = -Infinity;
      for (let i = 0; i < pos.count; i++) farZ = Math.max(farZ, pos.getZ(i));
      const index: number[] = [];
      let halfWide = 0;
      let halfDeep = 0;
      for (let i = 0; i < pos.count; i++) {
        if (pos.getZ(i) < farZ - 0.003) continue;
        index.push(i);
        halfWide = Math.max(halfWide, Math.abs(pos.getX(i)));
        halfDeep = Math.max(halfDeep, Math.abs(pos.getY(i)));
      }
      rigs.set(`${tier} ${side}`, { rig, cap: { mesh, index }, farZ, halfWide, halfDeep });
    }
  }
}, 120_000);

afterAll(() => {
  for (const { rig } of rigs.values()) disposeClayHandRig(rig);
  const g = globalThis as Record<string, unknown>;
  g.self = prevSelf;
  g.createImageBitmap = prevCreateImageBitmap;
});

describe("the end of a sleeve from the seat", () => {
  it("the built sleeves end where the library says, and their caps are no wider than it says", () => {
    for (const [name, r] of rigs) {
      expect(r.cap.index.length, `${name}: points in the cap`).toBeGreaterThanOrEqual(12);
      expect(Math.abs(r.farZ - SLEEVE.endM), `${name}: the sleeve's end, metres from the wrist (${r.farZ.toFixed(4)})`).toBeLessThanOrEqual(0.002);
      expect(r.halfWide, `${name}: the cap's half width`).toBeLessThanOrEqual(SLEEVE.endHalfWideM);
      expect(r.halfDeep, `${name}: the cap's half depth`).toBeLessThanOrEqual(SLEEVE.endHalfDeepM);
    }
  });

  it("no point of a sleeve's cap is inside the frame at 4:3, 16:9 and 21:9, at rest, holding and at the farthest knock, both hands, both tiers", () => {
    const v = new THREE.Vector3();
    const seen: string[] = [];
    let worst = -Infinity;
    let worstAt = "";
    const nearest = new Map<string, number>();
    for (const [name, r] of rigs) {
      const side = name.endsWith("left") ? "left" : "right";
      for (const [what, pose] of posesOf(side)) {
        poseClayHand(r.rig, side, { p: pose.p, q: pose.q }, pose.pinch, pose.curl);
        r.rig.root.updateMatrixWorld(true);
        for (const [aspectName, aspect] of ASPECTS) {
          let most = -Infinity;
          for (const i of r.cap.index) {
            r.cap.mesh.getVertexPosition(i, v).applyMatrix4(r.cap.mesh.matrixWorld);
            most = Math.max(most, shows(v, aspect));
          }
          if (most > worst) {
            worst = most;
            worstAt = `${name}, ${what}, ${aspectName}`;
          }
          if (most > -CLEAR) seen.push(`${name}, ${what}, ${aspectName}: ${most.toFixed(3)}`);
          const key = `${what}`;
          nearest.set(key, Math.max(nearest.get(key) ?? -Infinity, most));
        }
      }
    }
    console.log(`[sleeve-end] the nearest a cap comes to the frame: ${worst.toFixed(3)} of the frame's half (${worstAt}); 0 is the edge, above 0 shows`);
    console.log(`[sleeve-end] by pose (the nearest of both hands, both tiers, three shapes of frame): ${[...nearest].map(([k, v]) => `${k} ${v.toFixed(3)}`).join("; ")}`);
    expect(seen, "caps that show, or come within 2 % of the frame's edge").toEqual([]);
  });

  it("the cap the library reckons is the cap the files have, to 3 mm, and a straight sleeve is told apart from an aimed one", () => {
    const v = new THREE.Vector3();
    for (const [name, r] of rigs) {
      const side = name.endsWith("left") ? "left" : "right";
      const pose = restPose(side, config);
      const wrist = { p: pose.p, q: pose.q };
      for (const [how, forearm] of [["aimed", sleeveAim(side, wrist)], ["straight", SLEEVE_STRAIGHT]] as const) {
        poseClayHand(r.rig, side, wrist, pose.pinch, pose.curl, 0, forearm);
        r.rig.root.updateMatrixWorld(true);
        const mid = new THREE.Vector3();
        for (const i of r.cap.index) mid.add(r.cap.mesh.getVertexPosition(i, v).applyMatrix4(r.cap.mesh.matrixWorld));
        mid.divideScalar(r.cap.index.length);
        const reckoned = sleeveEnd(wrist, forearm).middle;
        // the cap's own middle is 2 mm to the palm's side of the sleeve's line (build_hands.py), and its folds are not even
        expect(mid.distanceTo(new THREE.Vector3(...reckoned)), `${name}, ${how}: the cap's middle, built against reckoned`).toBeLessThanOrEqual(0.006);
      }
      // with nothing given, the library aims it at the solved elbow and turns the upper-arm piece there toward the
      // shoulder (ruling B732, 3): the cap is the upper arm's end, where the library reckons it
      poseClayHand(r.rig, side, wrist, pose.pinch, pose.curl);
      r.rig.root.updateMatrixWorld(true);
      const got = new THREE.Vector3();
      for (const i of r.cap.index) got.add(r.cap.mesh.getVertexPosition(i, v).applyMatrix4(r.cap.mesh.matrixWorld));
      got.divideScalar(r.cap.index.length);
      const end = armEnd(side, wrist);
      expect(got.distanceTo(new THREE.Vector3(...end.middle)), `${name}: no forearm given, the cap's middle, built against reckoned`).toBeLessThanOrEqual(0.006);
      // and it is not where the straight sleeve's would be: at rest the arm is bent at the elbow
      expect(got.distanceTo(new THREE.Vector3(...sleeveEnd(wrist, sleeveAim(side, wrist)).middle)), `${name}: the upper arm is off the forearm's line`).toBeGreaterThan(0.05);
    }
  });

  // B440 (3): a person who reads his watch lifts his elbow out to the side; a living wrist bends 20 to 30 degrees sideways.
  // B650 (2): the elbow is found from a shoulder fixed to the seat by a two-bone solve.
  it("the elbow is on the arm's circle from the shoulder while the wrist is inside the arm's reach and by the seat past it, 0.20 m or more below the eyes on its own side; with the fan held up or the watch raised the wrist bends sideways no more than 20 degrees", () => {
    const deg = (r: number) => (r * 180) / Math.PI;
    const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const reach = SLEEVE.upperArmM + SLEEVE.forearmM;
    for (const side of SIDES) {
      const S = shoulderOf(side);
      for (const [name, pose] of posesOf(side)) {
        const e = elbowFor(side, { p: pose.p, q: pose.q });
        const d = dist(pose.p, S);
        const arm = rot([-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]], [e.elbow[0] - pose.p[0], e.elbow[1] - pose.p[1], e.elbow[2] - pose.p[2]]);
        const whole = deg(Math.acos(arm[2] / Math.hypot(arm[0], arm[1], arm[2])));
        console.log(`[sleeve-end] ${side}, ${name}: wrist ${d.toFixed(3)} m from the shoulder (reach ${reach.toFixed(2)}), elbow (${e.elbow.map((x) => x.toFixed(3)).join(", ")}), lifted ${e.lifted.toFixed(2)}, swivel ${e.swivel === null ? "none" : deg(e.swivel).toFixed(1)}, sideways ${deg(e.side).toFixed(1)}, whole bend ${whole.toFixed(1)}`);
        // every pose: below the eyes and on its own side, the sleeve run to it
        expect(e.elbow[1], `${side}, ${name}: the elbow's height`).toBeLessThanOrEqual(config.seat.eyeHeightM - 0.2);
        expect(e.elbow[0] * sx(side), `${side}, ${name}: the elbow from the middle, on its own side`).toBeGreaterThan(0);
        const line = rot(pose.q, rot(sleeveAim(side, { p: pose.p, q: pose.q }).q, [0, 0, 1]));
        const to = [e.elbow[0] - pose.p[0], e.elbow[1] - pose.p[1], e.elbow[2] - pose.p[2]];
        expect(deg(Math.acos(Math.min(1, (line[0] * to[0] + line[1] * to[1] + line[2] * to[2]) / Math.hypot(...to)))), `${side}, ${name}: the sleeve's line from the line to the elbow, degrees`).toBeLessThanOrEqual(0.01);
        if (d >= reach) {
          // past the arm's reach the two bones have no place for it: a forearm's length up the line to the seat's
          const seat = elbowOf(side);
          const k = SLEEVE.forearmM / dist(seat, pose.p);
          const want: Vec3 = [pose.p[0] + (seat[0] - pose.p[0]) * k, pose.p[1] + (seat[1] - pose.p[1]) * k, pose.p[2] + (seat[2] - pose.p[2]) * k];
          expect(dist(e.elbow, want), `${side}, ${name}: the elbow from its place on the line to the seat's`).toBeLessThanOrEqual(1e-9);
          expect(e.lifted, `${side}, ${name}: lifted`).toBe(0);
          continue;
        }
        if (d <= reach - SLEEVE.reachFadeM) {
          // well inside the reach: the two bones their own lengths
          expect(e.lifted, `${side}, ${name}: lifted`).toBe(1);
          expect(Math.abs(dist(e.elbow, S) - SLEEVE.upperArmM), `${side}, ${name}: the upper arm's length`).toBeLessThanOrEqual(0.001);
          expect(Math.abs(dist(e.elbow, pose.p) - SLEEVE.forearmM), `${side}, ${name}: the forearm's length`).toBeLessThanOrEqual(0.001);
        }
        if (name === "the watch raised to read") continue;
        if (name === "holding the fan up to look" || name === "holding the fan to the men") {
          // the fan held up (B417 2c, B450 6): the hand stands on its edge; the elbow is where the wrist bends
          // sideways no more than 20 degrees
          expect(e.lifted, `${side}, ${name}: how far the elbow is lifted to the arm's circle`).toBeGreaterThanOrEqual(0.99);
          expect(deg(e.side), `${side}, ${name}: the wrist's sideways bend, degrees`).toBeLessThanOrEqual(20.01);
          expect(whole, `${side}, ${name}: the whole bend at the wrist, degrees`).toBeLessThanOrEqual(name === "holding the fan up to look" ? 30 : 50);
          continue;
        }
        expect(deg(e.side), `${side}, ${name}: the wrist's sideways bend, degrees`).toBeLessThanOrEqual(deg(SLEEVE.sideBarRad));
      }
    }
    const watch = watchPose(config, VIEW.from);
    const across = rot(watch.q, [0, 0, 1]); // the forearm's own line: a lean about it tips the dial up or down
    const said: string[] = [];
    for (const lean of [0, 12, -12]) {
      const wrist = { p: watch.p, q: qMul(qAxis(across, (lean * Math.PI) / 180), watch.q) };
      const e = elbowFor("left", wrist);
      const S = shoulderOf("left");
      const level = deg(Math.abs(Math.asin((wrist.p[1] - e.elbow[1]) / SLEEVE.forearmM)));
      const toSeat = elbowOf("left").map((x, i) => x - wrist.p[i]!) as Vec3;
      const bySeat = deg(Math.abs(Math.asin(rot(wrist.q, [1, 0, 0]).reduce((sum, x, i) => sum + x * toSeat[i]!, 0) / Math.hypot(...toSeat))));
      said.push(`lean ${lean}: elbow (${e.elbow.map((x) => x.toFixed(3)).join(", ")}), swivel ${e.swivel === null ? "none" : deg(e.swivel).toFixed(1)}, sideways ${deg(e.side).toFixed(1)} (by the seat ${bySeat.toFixed(1)}), forearm ${level.toFixed(1)} from the level`);
      // leant either way the bend stays inside what a living wrist bends; the pose as it stands is held to the whole rule
      expect(deg(e.side), `lean ${lean}: the wrist's sideways bend, degrees`).toBeLessThanOrEqual(lean === 0 ? 20.01 : deg(SLEEVE.sideBarRad));
      if (lean !== 0) continue;
      expect(e.lifted, "how far the elbow is over to the arm's circle").toBe(1);
      expect(Math.abs(dist(e.elbow, S) - SLEEVE.upperArmM), "the upper arm's length").toBeLessThanOrEqual(0.001);
      expect(Math.abs(dist(e.elbow, wrist.p) - SLEEVE.forearmM), "the forearm's length").toBeLessThanOrEqual(0.001);
      // on its own side and lifted: by the shoulder, above the seat's elbow, the forearm within 25 degrees of level
      // (ruling B935, 2: read at 0.28 m the wrist is across the seat's middle line, so that the forearm lies across
      // the line of sight and the dial on it is square to the eyes within 15 degrees; the forearm is 0.26 m long, so
      // the elbow then stands in front of the shoulder, 0.032 m inside it, and no longer out past it as at 0.39 m)
      expect(e.elbow[0], "the elbow is on its own side, no more than 0.05 m inside the shoulder").toBeLessThan(S[0] + 0.05);
      expect(e.elbow[1], "the elbow is lifted above the seat's").toBeGreaterThan(elbowOf("left")[1] + 0.05);
      expect(level, "the forearm from the level, degrees").toBeLessThanOrEqual(25);
      expect(deg(Math.acos(Math.max(-1, Math.min(1, rot(sleeveAim("left", wrist).q, [0, 0, 1])[2])))), "the whole bend at the wrist, degrees").toBeLessThanOrEqual(30);
    }
    console.log(`[sleeve-end] the watch raised: ${said.join("; ")}`);
  });

  it("the sleeve does not jump as a hand goes from rest up to the watch, or from the watch to a hold", () => {
    const watch = watchPose(config, VIEW.from);
    const rest = restPose("left", config);
    const show = showPose("left", config, gripFor("left", FAN));
    const N = 400;
    for (const [name, a, b] of [["rest to the watch", rest, watch], ["the watch to the fan shown", watch, show]] as const) {
      let most = 0;
      let all = 0;
      let before: Vec3 | null = null;
      for (let i = 0; i <= N; i++) {
        const wrist = { p: lerp3(a.p, b.p, i / N), q: qSlerp(a.q, b.q, i / N) };
        const line = rot(wrist.q, rot(sleeveAim("left", wrist).q, [0, 0, 1]));
        if (before) {
          const turn = (Math.acos(Math.max(-1, Math.min(1, line[0] * before[0] + line[1] * before[1] + line[2] * before[2]))) * 180) / Math.PI;
          most = Math.max(most, turn);
          all += turn;
        }
        before = line;
      }
      console.log(`[sleeve-end] ${name} in ${N} steps: the sleeve's line turns ${all.toFixed(1)} degrees in all, ${most.toFixed(3)} at most in one step`);
      // a jump is a turn in one step many times the even share of the whole
      expect(most, `${name}: the sleeve's turn in one step of ${N}, degrees`).toBeLessThanOrEqual(2);
    }
  });
});
