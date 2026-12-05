// One watch only (ruling B561, 3). The watch the player reads is the page's (src/ui), drawn while the watch is up or
// the help is open. The hands' file keeps the strap and gives the watch ONE NAMED PLACE (src/hands/watch-seat.ts);
// the hands' own case and face are not drawn while the page's watch is. Measured before this (Dec 5, 2026,
// pipeline/look/bench/hands_pass30/one_watch): two watches drawn with the watch raised, 24.2 mm apart.
// Held here, on the built files of both tiers:
//   1. WATCH_SEAT is where the file's own watch sits: the strap's outer face on the back of the arm, the face's
//      middle and size, the strap's width and middle line;
//   2. watchSeat() gives, for a wrist's pose, where the posed file's own face stands in the room (at rest, with the
//      watch raised, and with the fan held up to look at), so a watch drawn at the seat sits on the strap;
//   3. while the page's watch is drawn the hand's own case and face are not, and the strap is; they come back after;
//      on the rough tier the hand stays one mesh and the lamp's shadow pass still leaves the shorter range behind it.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { Pose, Stage, Vec3, World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { loadBuiltHands } from "../src/hands/built";
import { HAND_PART, captureClayHandRest, poseClayHand, showClayWatch } from "../src/hands/clay-pose";
import { add, rot, sub } from "../src/hands/math";
import { restPose, watchPose } from "../src/hands/poses";
import { tablePort } from "../src/hands/table-port";
import { WATCH_SEAT, pageWatchDrawn, watchSeat } from "../src/hands/watch-seat";

const TIERS = ["rough", "film"] as const;
const g = globalThis as Record<string, unknown>;
const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
afterEach(() => {
  for (const [k, v] of Object.entries(had)) {
    if (v === undefined) delete g[k];
    else g[k] = v;
  }
});
const asInABrowser = () => {
  g.window = globalThis;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
};
const fromDisk = async (url: string) => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), "public", url.replace(/^\//, "")));
  return new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
};
const leftHand = async (tier: (typeof TIERS)[number]) => {
  asInABrowser();
  return (await fromDisk(`/models/hands/left-hand.${tier}.glb`)).scene;
};
const meshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && !/shadow/i.test(o.name) && out.push(o as THREE.Mesh)));
  return out;
};
/** The vertices of one part in the file's own frame (the wrist 0, +y out of the back, +z up the arm), metres. */
const partPoints = (root: THREE.Object3D, name: RegExp, which: number): Vec3[] => {
  const out: Vec3[] = [];
  for (const m of meshes(root)) {
    const pos = m.geometry.getAttribute("position") as THREE.BufferAttribute;
    const part = m.geometry.getAttribute("_part") as THREE.BufferAttribute | undefined;
    const whole = name.test(m.name);
    if (!whole && !part) continue;
    for (let i = 0; i < pos.count; i++) if (whole || Math.round(part!.getX(i)) === which) out.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
  }
  return out;
};
const span = (pts: Vec3[], axis: 0 | 1 | 2): [number, number] => [Math.min(...pts.map((p) => p[axis])), Math.max(...pts.map((p) => p[axis]))];
const mm = (m: number): number => m * 1000;

describe("the watch's seat is where the built files' own watch sits", () => {
  for (const tier of TIERS) {
    it(`${tier}: the strap's outer face, the face's middle and size, the strap's width and middle line`, async () => {
      const root = await leftHand(tier);
      const dial = partPoints(root, /watch_dial/i, -1);
      const strap = partPoints(root, /watch_strap/i, HAND_PART.strap);
      expect(dial.length, "the file has a watch face").toBeGreaterThan(8);
      expect(strap.length, "the file has a strap").toBeGreaterThan(40);
      const [sx, sy, sz] = WATCH_SEAT.atM;
      // the strap's outer face on the back of the arm, over the seat
      const back = strap.filter((p) => Math.abs(p[0] - sx) < 0.006 && p[1] > 0);
      expect(Math.abs(mm(span(back, 1)[1] - sy)), "the strap's outer face stands at the seat's height, mm").toBeLessThan(0.3);
      const z = span(strap, 2);
      expect(Math.abs(mm((z[0] + z[1]) / 2 - sz)), "the strap's middle line runs through the seat, mm").toBeLessThan(0.3);
      expect(Math.abs(mm(z[1] - z[0]) - WATCH_SEAT.strapWidthMm), "the strap's width, mm").toBeLessThan(0.5);
      // the face: its middle over the seat, its height off it and its size
      const dx = span(dial, 0);
      const dy = span(dial, 1);
      const dz = span(dial, 2);
      expect(Math.abs(mm((dx[0] + dx[1]) / 2 - sx)), "the face's middle, across, mm").toBeLessThan(0.3);
      expect(Math.abs(mm((dz[0] + dz[1]) / 2 - sz)), "the face's middle, along the arm, mm").toBeLessThan(0.3);
      expect(Math.abs(mm((dy[0] + dy[1]) / 2 - sy) - WATCH_SEAT.dialAboveSeatMm), "the face's height off the seat, mm").toBeLessThan(0.4);
      expect(Math.abs(mm(dz[1] - dz[0]) - WATCH_SEAT.dialDiameterMm), "the face's size, mm").toBeLessThan(tier === "film" ? 0.5 : 1.5);
      // nothing of the case stands higher than the name says
      const cas = partPoints(root, /watch_case/i, HAND_PART.case);
      expect(mm(span(cas, 1)[1] - sy), "the case's top off the seat, mm").toBeLessThanOrEqual(WATCH_SEAT.topAboveSeatMm + 0.2);
    });
  }
});

describe("watchSeat() is where the posed file's own face stands in the room", () => {
  const eyes: Vec3 = [0, config.seat.eyeHeightM ?? 1.2, config.seat.tableDiameterM / 2 + 0.3];
  const wrists: Record<string, Pose> = {
    "at rest": restPose("left", config),
    "the watch raised": watchPose(config, eyes),
    "turned over and lifted": { p: [-0.2, 1.0, 0.6], q: [0.5, -0.3, 0.2, Math.sqrt(1 - 0.25 - 0.09 - 0.04)] },
  };
  for (const tier of TIERS) {
    for (const [name, wrist] of Object.entries(wrists)) {
      it(`${tier}, ${name}: every point of the face stands where the seat says, within 0.2 mm`, async () => {
        const root = await leftHand(tier);
        const rig = captureClayHandRest(root);
        poseClayHand(rig, "left", wrist, 0, [0.1, 0.1, 0.1, 0.1, 0.1]);
        root.updateMatrixWorld(true);
        const dial = meshes(root).find((m) => /watch_dial/i.test(m.name))!;
        expect(dial, "the file has a watch face").toBeTruthy();
        const skinned = dial as unknown as THREE.SkinnedMesh;
        if (skinned.isSkinnedMesh) skinned.skeleton.update();
        const seat = watchSeat(wrist);
        const pos = dial.geometry.getAttribute("position") as THREE.BufferAttribute;
        const v = new THREE.Vector3();
        let worst = 0;
        for (let i = 0; i < pos.count; i++) {
          const inFile: Vec3 = [pos.getX(i), pos.getY(i), pos.getZ(i)];
          v.fromBufferAttribute(pos, i);
          if (skinned.isSkinnedMesh) skinned.applyBoneTransform(i, v);
          v.applyMatrix4(dial.matrixWorld);
          const said = add(seat.p, rot(seat.q, sub(inFile, WATCH_SEAT.atM)));
          worst = Math.max(worst, Math.hypot(v.x - said[0], v.y - said[1], v.z - said[2]));
        }
        expect(mm(worst), "furthest point of the face from where the seat puts it, mm").toBeLessThan(0.2);
      });
    }
  }
});

describe("while the page draws its watch the hand's own case and face are not drawn", () => {
  it("the page's watch is drawn while the watch is up or the help is open", () => {
    const w = (watchUp: boolean, helpOpen: boolean) => ({ ui: { watchUp, helpOpen } }) as unknown as World;
    expect(pageWatchDrawn(w(false, false))).toBe(false);
    expect(pageWatchDrawn(w(true, false))).toBe(true);
    expect(pageWatchDrawn(w(false, true))).toBe(true);
    expect(pageWatchDrawn({} as World)).toBe(false);
  });

  for (const tier of TIERS) {
    it(`${tier}: built.ts leaves the case and the face out with the watch up or the help open, keeps the strap, and brings them back`, async () => {
      asInABrowser();
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: () => {} } as unknown as Stage;
      const built = (await loadBuiltHands(stage, fromDisk))!;
      const engine = createEngine({ seed: 3, config, systems: [handsSystem(tablePort)] });
      engine.step(2);
      const world = engine.world as World;
      const left = root.getObjectByName("hands.built.left")!;
      /** What of the watch a frame would draw: triangles of the case, of the strap, and whether the face is drawn. */
      const drawn = () => {
        let cas = 0;
        let strap = 0;
        let face = false;
        let draws = 0;
        for (const m of meshes(left)) {
          let seen = true;
          for (let n: THREE.Object3D | null = m; n; n = n.parent) if (!n.visible) seen = false;
          if (!seen) continue;
          draws++;
          const geo = m.geometry;
          const index = geo.getIndex()!;
          const part = geo.getAttribute("_part") as THREE.BufferAttribute | undefined;
          const from = geo.drawRange.start;
          const to = Math.min(index.count, from + geo.drawRange.count);
          if (/watch_dial/i.test(m.name)) face = true;
          for (let t = from; t + 2 < to; t += 3) {
            const which = (k: number) => (part ? Math.round(part.getX(index.getX(t + k))) : /watch_case/i.test(m.name) ? HAND_PART.case : /watch_strap/i.test(m.name) ? HAND_PART.strap : -1);
            if (which(0) === HAND_PART.case && which(1) === HAND_PART.case && which(2) === HAND_PART.case) cas++;
            if (which(0) === HAND_PART.strap && which(1) === HAND_PART.strap && which(2) === HAND_PART.strap) strap++;
          }
        }
        return { cas, strap, face, draws };
      };
      const ui = world.ui as unknown as { watchUp: boolean; helpOpen: boolean };
      ui.watchUp = false;
      ui.helpOpen = false;
      built.draw(world);
      const whole = drawn();
      expect(whole.cas, "the case's triangles, the watch down").toBeGreaterThan(100);
      expect(whole.strap, "the strap's triangles").toBeGreaterThan(40);
      expect(whole.face).toBe(true);
      for (const [watchUp, helpOpen] of [[true, false], [false, true], [true, true]] as const) {
        ui.watchUp = watchUp;
        ui.helpOpen = helpOpen;
        built.draw(world);
        const now = drawn();
        expect(now.cas, `case triangles drawn, watchUp ${watchUp}, helpOpen ${helpOpen}`).toBe(0);
        expect(now.face, "the face is drawn").toBe(false);
        expect(now.strap, "the strap stays").toBe(whole.strap);
        expect(now.draws, "draws of the left hand").toBeLessThan(whole.draws);
        // the lamp's shadow pass comes and goes: the main pass still leaves the case out after it
        for (const m of meshes(left)) {
          const before = { ...m.geometry.drawRange };
          (m as unknown as { onBeforeShadow: () => void }).onBeforeShadow?.();
          (m as unknown as { onAfterShadow: () => void }).onAfterShadow?.();
          expect(m.geometry.drawRange.start, `${m.name}: the range after a shadow pass`).toBe(before.start);
          expect(m.geometry.drawRange.count, `${m.name}: the range after a shadow pass`).toBe(before.count);
        }
        expect(drawn().cas).toBe(0);
      }
      ui.watchUp = false;
      ui.helpOpen = false;
      built.draw(world);
      expect(drawn()).toEqual(whole);
      // the right hand has no watch: nothing of it changes
      const right = root.getObjectByName("hands.built.right")!;
      for (const m of meshes(right)) expect(m.visible).toBe(true);
      built.dispose();
    });
  }

  it("a hand with no watch is left as it is", async () => {
    asInABrowser();
    const rig = captureClayHandRest((await fromDisk("/models/hands/right-hand.rough.glb")).scene);
    expect(rig.watch).toBeUndefined();
    showClayWatch(rig, false);
    for (const m of meshes(rig.root)) expect(m.visible).toBe(true);
  });
});
