// THE WAY THE SLEEVE'S CLOTH FACES WHERE ITS PIECE ABOVE THE ELBOW IS DRAWN LONGER (the lead's B3944 (1), Dec 8, 2026:
// "a print first of what each is ... then one mend, its row red first").
//
// WHY: two readers of sheet m264 (tz4 and ka7) both put first, at the far press, a white patch on the sleeve with a
// dark island in it. The print (pipeline/look/bench/hands_trial_elbowhigh/far_sleeve_print.txt and
// sleeve_normal_print.txt) MEASURED the island at the place fwd 30, side 30, turn -60, heel 20: it is no cast shade (the lamp alone reads the same there with no
// shape casting, rough 22.8 / 22.8, film 26.4 / 26.4); its triangles face the bulb (film: cosine 0.61 to 0.82 by the
// posed faces) but the normals the page draws with are turned away from it (film: median -0.16, turned away on 0.80
// of the island's px). Past the arm's reach the bone named "upper-arm" is drawn longer along the arm's line
// (src/hands/clay-pose.ts, stretchUpTheArm: the bone's scale), and the page's program moves a normal by the bones'
// own matrices: the normal's part along the arm is made longer by the stretch where a surface made longer wants it
// shorter by the same.
//
// THE PRESS: the open right hand's palm on Sal's head at the trial place fwd 40, side 60, turn -60, heel 20 (the
// lead's B4001 (2) and (3): "its row red first at the place that is carried"), the wrist and his head as the page
// drew them at the pressed tick (the record of the still, commit f21c901e). The place is the trial's, not the game's.
// The arm's stretch there is read from armAim, not written.
//
// READ, for each tier's right hand posed as the page poses it (poseClayHand), over every vertex of the lengthened
// piece (at rest more than SLEEVE.forearmM up the arm and under the end's own ring, SLEEVE.endM - 1 mm: the cap's
// points lie on that ring with normals of their own):
//   the normal the page draws with: the file's normal, changed by the hand's own rule if the rig names one
//   (sleeveNormal), then moved by the bones as three's program moves it (the bones' matrices, their weights);
//   the posed surface's own: the mean, by area, of the posed faces that meet at the vertex, each turned the way the
//   file's normals turn it at rest.
// HELD: the degrees between the two, median and 95th, are each no more than the same vertices read at rest (the
// file's normal against the file's own faces) and 1 degree. The 1 degree is written here, not read: it is for the
// faces' own lean where a triangle is drawn 7.5 times longer one way.
// HELD with the mend: the rig names the rule; the stretch it hands the program is armAim's at this wrist; the rule
// leaves a normal as it is where the stretch is 1; and a program with three's own place for the normal comes back
// with the rule in it.
// What the row does not read: the picture (the stills of the press are the reading of that), and the end's own ring.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import type { Quat, Vec3 } from "../src/core/world";
import { captureClayHandRest, poseClayHand } from "../src/hands/clay-pose";
import { SLEEVE, armAim, type ArmPose } from "../src/hands/sleeve";

type Rule = {
  /** The stretch the programs read: set with the pose. */
  stretch: { value: number };
  /** The file's normal (the mesh's own frame at rest) as the rule hands it to the bones, for a vertex whose share of the upper-arm bone is `share`. */
  atRest: (n: Vec3, share: number, stretch: number) => Vec3;
};
const SLACK_DEG = 1;
const median = (a: number[]): number => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]!; };
const p95 = (a: number[]): number => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * 0.95))]!; };

describe("the sleeve's cloth where its piece above the elbow is drawn longer faces as its surface does", () => {
  it("at the press (the trial place fwd 40, side 60, turn -60, heel 20) the normal the page draws with stands no further off the posed surface than the file's stands off its own faces at rest, and 1 degree: both tiers", async () => {
    const g = globalThis as Record<string, unknown>;
    const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
    g.window = globalThis;
    g.self = globalThis;
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
    try {
      const head = { c: [-0.0035074443784477148, 1.2105418060019493, -0.7082110095426059] as Vec3, q: [0.05516778324864847, 0.0007889337836834757, -4.359012508216824e-05, 0.9984767855963483] as Quat, half: [0.1643, 0.2429, 0.1821] as Vec3 };
      const wrist: ArmPose = {
        p: [0.1512825, 1.2602507, -0.5907068],
        q: [0.5757828, 0.2624901, -0.4344159, 0.6409804],
        heads: [{ c: head.c, r: Math.max(...head.half), q: head.q, half: head.half }],
      };
      const stretch = armAim("right", wrist, config).stretch;
      expect(stretch, "the arm's stretch at the press").toBeGreaterThan(1);
      const read = async (tier: "film" | "rough") => {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/right-hand.${tier}.glb`));
        const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
        const rig = captureClayHandRest(root);
        const rule = (rig as unknown as { sleeveNormal?: Rule }).sleeveNormal;
        poseClayHand(rig, "right", wrist, 0, [0, 0, 0, 0, 0]);
        root.updateMatrixWorld(true);
        const rest: number[] = [], posed: number[] = [];
        let programHas = true, programs = 0, meshes = 0;
        const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
        root.traverse((o) => {
          const mesh = o as THREE.SkinnedMesh;
          if (!mesh.isSkinnedMesh || /_shadow/i.test(mesh.name)) return;
          const up = mesh.skeleton.bones.findIndex((bone) => bone.name === "upper-arm");
          const at = mesh.geometry.getAttribute("position"), nAt = mesh.geometry.getAttribute("normal"), index = mesh.geometry.getIndex();
          const si = mesh.geometry.getAttribute("skinIndex"), sw = mesh.geometry.getAttribute("skinWeight");
          if (up < 0 || !at || !nAt || !index || !si || !sw) return;
          const longer = (i: number): boolean => at.getZ(i) > SLEEVE.forearmM && at.getZ(i) < SLEEVE.endM - 1e-3;
          let any = false;
          for (let i = 0; i < at.count && !any; i++) any = longer(i);
          if (!any) return;
          meshes++;
          mesh.skeleton.update();
          // every vertex where the page draws it, and the normal the page draws with
          const P = new Float32Array(at.count * 3), N = new Float32Array(at.count * 3);
          for (let i = 0; i < at.count; i++) {
            let share = 0;
            for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === up) share += sw.getComponent(i, k);
            n.fromBufferAttribute(nAt, i);
            if (rule) n.fromArray(rule.atRest([n.x, n.y, n.z], share, rule.stretch.value));
            a.fromBufferAttribute(at, i);
            b.copy(a).addScaledVector(n, 1e-3);
            mesh.applyBoneTransform(i, a);
            mesh.applyBoneTransform(i, b);
            a.applyMatrix4(mesh.matrixWorld);
            b.applyMatrix4(mesh.matrixWorld).sub(a).normalize();
            P.set([a.x, a.y, a.z], i * 3);
            N.set([b.x, b.y, b.z], i * 3);
          }
          // the faces' own normals at each vertex, at rest and posed, each face turned as the file's normals turn it at rest
          const ownRest = new Float32Array(at.count * 3), ownPosed = new Float32Array(at.count * 3);
          for (let t = 0; t + 2 < index.count; t += 3) {
            const i0 = index.getX(t), i1 = index.getX(t + 1), i2 = index.getX(t + 2);
            a.fromBufferAttribute(at, i0); b.fromBufferAttribute(at, i1); c.fromBufferAttribute(at, i2);
            const faceRest = e1.subVectors(b, a).cross(e2.subVectors(c, a)).clone();
            n.fromBufferAttribute(nAt, i0).add(a.fromBufferAttribute(nAt, i1)).add(a.fromBufferAttribute(nAt, i2));
            const way = faceRest.dot(n) >= 0 ? 1 : -1;
            a.fromArray(P, i0 * 3); b.fromArray(P, i1 * 3); c.fromArray(P, i2 * 3);
            const facePosed = e1.subVectors(b, a).cross(e2.subVectors(c, a));
            for (const i of [i0, i1, i2]) {
              ownRest[i * 3] += faceRest.x * way; ownRest[i * 3 + 1] += faceRest.y * way; ownRest[i * 3 + 2] += faceRest.z * way;
              ownPosed[i * 3] += facePosed.x * way; ownPosed[i * 3 + 1] += facePosed.y * way; ownPosed[i * 3 + 2] += facePosed.z * way;
            }
          }
          const off = (u: THREE.Vector3, v: THREE.Vector3): number => (u.lengthSq() < 1e-30 || v.lengthSq() < 1e-30 ? NaN : (u.angleTo(v) * 180) / Math.PI);
          for (let i = 0; i < at.count; i++) {
            if (!longer(i)) continue;
            const r = off(a.fromBufferAttribute(nAt, i), b.fromArray(ownRest, i * 3));
            const p = off(a.fromArray(N, i * 3), b.fromArray(ownPosed, i * 3));
            if (Number.isFinite(r) && Number.isFinite(p)) { rest.push(r); posed.push(p); }
          }
          // the programs of this mesh's materials: three's own place for the normal comes back with the rule in it
          for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
            const program = { vertexShader: "#include <uv_pars_vertex>\nvoid main() {\n\t#include <uv_vertex>\n\t#include <beginnormal_vertex>\n\t#include <skinnormal_vertex>\n}", fragmentShader: "void main() {\n\t#include <clipping_planes_fragment>\n}", uniforms: {} as Record<string, { value: unknown }> };
            (material.onBeforeCompile as unknown as (s: typeof program, r: unknown) => void)(program, null);
            programs++;
            const between = program.vertexShader.split("#include <beginnormal_vertex>")[1]?.split("#include <skinnormal_vertex>")[0] ?? "";
            if (!/objectNormal/.test(between) || !Object.values(program.uniforms).some((u) => u === rule?.stretch)) programHas = false;
          }
        });
        return { rule, rest, posed, programHas, programs, meshes };
      };
      const film = await read("film");
      const rough = await read("rough");
      for (const [tier, got] of [["film", film], ["rough", rough]] as const) {
        console.log(`[sleeve-normal] ${tier}: stretch ${stretch.toFixed(3)}; ${got.posed.length} vertices of the lengthened piece in ${got.meshes} mesh; the normal the page draws with, off the posed surface: median ${median(got.posed).toFixed(1)}, 95th ${p95(got.posed).toFixed(1)} degrees; the file's off its own faces at rest: median ${median(got.rest).toFixed(1)}, 95th ${p95(got.rest).toFixed(1)}; the rig ${got.rule ? "names" : "does not name"} the rule; ${got.programs} programs, the rule ${got.programHas ? "in each" : "not in each"}`);
      }
      for (const [tier, got] of [["film", film], ["rough", rough]] as const) {
        expect(got.posed.length, `${tier}: vertices of the lengthened piece read`).toBeGreaterThan(20);
        expect(median(got.posed), `${tier}: the normal the page draws with, off the posed surface, median, degrees (bar: at rest ${median(got.rest).toFixed(1)} and ${SLACK_DEG})`).toBeLessThanOrEqual(median(got.rest) + SLACK_DEG);
        expect(p95(got.posed), `${tier}: the same, 95th, degrees (bar: at rest ${p95(got.rest).toFixed(1)} and ${SLACK_DEG})`).toBeLessThanOrEqual(p95(got.rest) + SLACK_DEG);
        expect(got.rule, `${tier}: the hand's rig names the rule (sleeveNormal)`).toBeDefined();
        expect(got.rule!.stretch.value, `${tier}: the stretch handed to the program`).toBeCloseTo(stretch, 9);
        const same = got.rule!.atRest([0.36, 0.48, 0.8], 1, 1);
        expect(Math.hypot(same[0] - 0.36, same[1] - 0.48, same[2] - 0.8), `${tier}: the rule leaves a normal as it is where the stretch is 1`).toBeLessThanOrEqual(1e-12);
        expect(got.programHas, `${tier}: each program of the lengthened piece's meshes has the rule between three's own normal and the bones`).toBe(true);
      }
    } finally {
      g.window = had.window;
      g.self = had.self;
      g.createImageBitmap = had.createImageBitmap;
    }
  });
});
