// The sleeve ends at the solved elbow and the upper-arm piece runs from the elbow to the shoulder (ruling B732, 3).
//
// The built sleeve is 0.52 m of cloth from the wrist. Up to SLEEVE.forearmM it is the forearm's; past that it is the
// upper-arm piece, turned at the elbow onto the line to the shoulder (sleeve.ts, armAim), so its end cap stands
// 0.04 m short of the shoulder, beside and below the eyes, and never in the picture (ruling B417, 2a).
//
// Held here:
//   - with the wrist inside the arm's reach the cloth's elbow is the solved elbow and the piece's end lies on the
//     line from it to the shoulder; past the reach, where the two bones have no elbow, the sleeve runs straight;
//   - at every tick of the made-up player's night `hand.whole` on seeds 1987, 2, 5 and 9, both arms: no point of the
//     piece's end cap inside the seat's frame (room.v1) at 4:3, 16:9 or 21:9;
//   - no cut end of an arm may be seen (ruling B823): the cloth's last SLEEVE.thinM toward the cap thins out to
//     nothing, on both tiers' files, and the cap itself is not drawn at any picture point. Held over the same nights
//     as the made-up player's head turns (every look, the rest gaze, the puts and the takes): 0 arm-ticks with a
//     drawn point of the cap in the head's picture at 4:3, 16:9 and 21:9.
// Counted and printed, not held: the arm-ticks on which any of the thinned cloth is in the head's picture.
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import type { HandSide, Pose, Quat, Vec3 } from "../src/core/world";
import { cross, dist, dot, norm, rot, sub } from "../src/hands/math";
import { captureClayHandRest, poseClayHand } from "../src/hands/clay-pose";
import { SLEEVE, SLEEVE_SHUTTER, SLEEVE_THIN_GLSL, armAim, armEnd, elbowFor, shoulderOf, sleeveAim, sleeveEnd, sleeveSampleShare, sleeveSeenThroughEnd, sleeveThin, sleeveThinDrawn, sleeveThinLevel } from "../src/hands/sleeve";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const SIDES: HandSide[] = ["left", "right"];
const ASPECTS: [string, number][] = [["4:3", 4 / 3], ["16:9", 16 / 9], ["21:9", 21 / 9]];
/** How far outside the frame's edge the cap must be, as a share of the frame's half width or half height (tests/hands.sleeve-end.test.ts). */
const CLEAR = 0.02;
const REACH = SLEEVE.upperArmM + SLEEVE.forearmM;
const deg = (r: number) => (r * 180) / Math.PI;

const V1 = gameViews["room.v1"]!;
/**
 * How far inside the frame a room point is for a head: above 0 it shows. The head looks along its own -z, its +y up;
 * a head that is not turned looks the way of room.v1 (src/capture/gamescene.ts).
 */
const shows = (head: Pose, p: Vec3, aspect: number): number => {
  const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
  const ahead3: Vec3 = turned ? rot(head.q, [0, 0, -1]) : norm(sub(V1.aim as Vec3, V1.from as Vec3));
  const right: Vec3 = turned ? rot(head.q, [1, 0, 0]) : norm(cross(ahead3, V1.up as Vec3));
  const up: Vec3 = turned ? rot(head.q, [0, 1, 0]) : cross(right, ahead3);
  const d = sub(p, head.p);
  const ahead = dot(d, ahead3);
  if (ahead <= 0.01) return -Infinity;
  const t = Math.tan((eyesFovDegrees(config, aspect) * Math.PI) / 360);
  return 1 - Math.max(Math.abs(dot(d, right)) / (ahead * t * aspect), Math.abs(dot(d, up)) / (ahead * t));
};

describe("the upper-arm piece: from the solved elbow to the shoulder (B732, 3)", () => {
  /** The nights here are the page's: the sound's list is read before each is made (src/sound/testing/listread.ts). */
  let timed = "";
  /** The cap's points that the built hands draw, by tier: counted from the files as the page makes them ready. */
  const capDrawn: Record<string, number> = {};
  const capSaid: string[] = [];
  /** The meshes that draw the sleeve's far end, by tier, and those of them whose programs do not read the sample's place in the shutter. */
  const farMeshes: Record<string, number> = {};
  const noShutter: Record<string, number> = {};
  /** Those of them whose programs do not carry the inner side's rule with this hand's own end cap (B1012, the third way). */
  const noInside: Record<string, number> = {};
  const g = globalThis as Record<string, unknown>;
  const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
  beforeAll(async () => {
    const read = await readTheList();
    timed = read.timed;
    console.log(`[upper-arm] ${read.said}`);
    g.window = globalThis;
    g.self = globalThis;
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
    for (const tier of ["rough", "film"]) {
      capDrawn[tier] = 0;
      farMeshes[tier] = 0;
      noShutter[tier] = 0;
      noInside[tier] = 0;
      for (const side of SIDES) {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
        const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
        const rig = captureClayHandRest(root);
        let cap = 0, drawn = 0, thinned = 0, meshes = 0;
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          const place = mesh.isMesh ? (mesh.geometry.getAttribute("position") as THREE.BufferAttribute) : undefined;
          if (!place) return;
          const material = mesh.material as THREE.Material;
          // the rule is in this mesh's programs when the material carries it and puts it into three.js's own
          const lib = THREE.ShaderLib[material.type === "MeshPhysicalMaterial" ? "physical" : "standard"]!;
          const program: { vertexShader: string; fragmentShader: string; uniforms?: Record<string, unknown> } = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
          let ruled = material.userData.sleeveThin === SLEEVE_THIN_GLSL.key;
          if (ruled) {
            (material.onBeforeCompile as unknown as (s: typeof program, r: unknown) => void)(program, null);
            ruled = program.vertexShader.includes(SLEEVE_THIN_GLSL.vertexBody) && program.fragmentShader.includes(SLEEVE_THIN_GLSL.fragmentBody) && program.fragmentShader.includes("float sleeveThinLevel");
          }
          let far = 0;
          for (let i = 0; i < place.count; i++) {
            const z = place.getZ(i);
            if (z <= SLEEVE.endM - SLEEVE.thinM) continue;
            far++;
            if (z < SLEEVE.endM - 1e-4) continue;
            cap++;
            // a cap's point is drawn where the mesh has no rule, or the rule leaves a picture point of the 16
            let left = 0;
            for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!ruled || sleeveThinDrawn(sleeveThin(z), x + 0.5, y + 0.5)) left++;
            if (left) drawn++;
          }
          if (far) { meshes++; thinned += far; }
          if (far) {
            farMeshes[tier]!++;
            const reads = ruled && program.fragmentShader.includes(`uniform float ${SLEEVE_THIN_GLSL.shutterUniform};`) && program.fragmentShader.includes(`fract( sleeveThinLevel( gl_FragCoord.xy ) + ${SLEEVE_THIN_GLSL.shutterUniform} )`);
            if (!reads || program.uniforms?.[SLEEVE_THIN_GLSL.shutterUniform] !== SLEEVE_SHUTTER) noShutter[tier]!++;
            const given = program.uniforms as Record<string, { value: unknown }> | undefined;
            const inside =
              ruled &&
              program.fragmentShader.includes(SLEEVE_THIN_GLSL.insideBody) &&
              program.vertexShader.includes(`${SLEEVE_THIN_GLSL.vertexAfter}\n\t${SLEEVE_THIN_GLSL.vertexWorld}`) &&
              !!rig.sleeveEnd &&
              given?.[SLEEVE_THIN_GLSL.endUniforms.middle]?.value === rig.sleeveEnd.middle &&
              given?.[SLEEVE_THIN_GLSL.endUniforms.wide]?.value === rig.sleeveEnd.wide &&
              given?.[SLEEVE_THIN_GLSL.endUniforms.deep]?.value === rig.sleeveEnd.deep;
            if (!inside) noInside[tier]!++;
          }
        });
        capDrawn[tier]! += drawn;
        capSaid.push(`${tier} ${side}: ${meshes} mesh with ${thinned} points in the last ${SLEEVE.thinM} m, ${cap} of them the cap's, ${drawn} of those drawn at any picture point`);
        expect(cap, `${tier} ${side}: the file's sleeve has an end cap at ${SLEEVE.endM} m`).toBeGreaterThan(0);
      }
    }
  });
  afterAll(() => {
    for (const [k, v] of Object.entries(had)) {
      if (v === undefined) delete g[k];
      else g[k] = v;
    }
  });
  it("the cloth's last 0.10 m thins out to nothing by a fixed pattern of 16 picture points, and the cap is not drawn at any of them, on both tiers' files", () => {
    // the pattern: 16 levels, each once in every 4 by 4, the same wherever the 4 by 4 is laid
    for (const [ox, oy] of [[0, 0], [4, 8], [1000, 764], [1783, 2]] as const) {
      const levels: number[] = [];
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) levels.push(sleeveThinLevel(ox + x + 0.5, oy + y + 0.5));
      expect(levels.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i / 16));
    }
    // whole below the last thinM, nothing at the cap, and never more drawn farther up
    const left = (z: number): number => {
      let n = 0;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (sleeveThinDrawn(sleeveThin(z), x + 0.5, y + 0.5)) n++;
      return n;
    };
    expect(left(0)).toBe(16);
    expect(left(SLEEVE.endM - SLEEVE.thinM)).toBe(16);
    expect(left(SLEEVE.endM - SLEEVE.thinM / 2)).toBe(8);
    expect(left(SLEEVE.endM)).toBe(0);
    let last = 16;
    for (let z = SLEEVE.endM - SLEEVE.thinM; z <= SLEEVE.endM; z += 0.001) {
      expect(left(z)).toBeLessThanOrEqual(last);
      last = left(z);
    }
    // the upper-arm piece is longer than the thinned stretch: the elbow and the forearm are whole cloth
    expect(SLEEVE.endM - SLEEVE.thinM).toBeGreaterThanOrEqual(SLEEVE.forearmM + SLEEVE.elbowBlendM);
    console.log(`[upper-arm] the files as made ready: ${capSaid.join("; ")}`);
    expect(capDrawn).toEqual({ rough: 0, film: 0 });
  });
  it("the thinned cloth is drawn by the samples' coverage: over a frame's 16 samples every picture point draws it on the same count of them, over 4 within one of 4 x (1 - thin), and with one sample the pattern stands as it was (B866)", () => {
    // the sampler's own shutter (src/core/sampler.ts): one sample in each equal slice of the open time, turned per frame
    const radicalInverse = (i: number, base: number): number => {
      let f = 1, r = 0;
      while (i > 0) { f /= base; r += f * (i % base); i = Math.floor(i / base); }
      return r;
    };
    const frac = (v: number): number => v - Math.floor(v);
    const shutters = (n: number, turn: number): number[] => Array.from({ length: n }, (_, i) => (n === 1 ? 0 : (i + frac(radicalInverse(i + 1, 11) + turn)) / n));
    const worst: Record<number, number> = { 4: 0, 16: 0 }, widest: Record<number, number> = { 4: 0, 16: 0 };
    let checked = 0;
    for (const n of [4, 16]) {
      for (const turn of [0, 0.37, 0.5, 0.93, 0.999999]) {
        const shares = shutters(n, turn).map((s) => sleeveSampleShare(s, n));
        // the samples' shares: the multiples of 1 / samples, each once
        expect(shares.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i / n));
        for (let k = 0; k <= 64; k++) {
          const thin = k / 64;
          let least = n, most = 0;
          for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
            let drawn = 0;
            for (const share of shares) if (sleeveThinDrawn(thin, 1000 + x + 0.5, 764 + y + 0.5, share)) drawn++;
            least = Math.min(least, drawn);
            most = Math.max(most, drawn);
            worst[n] = Math.max(worst[n]!, Math.abs(drawn - n * (1 - thin)));
            checked++;
          }
          widest[n] = Math.max(widest[n]!, most - least);
          if (thin === 0) expect(least, `${n} samples, whole cloth`).toBe(n);
          if (thin === 1) expect(most, `${n} samples, the cap`).toBe(0);
        }
      }
    }
    console.log(`[upper-arm] by the samples' coverage: ${checked} picture points checked; the farthest a point's count of drawing samples is from samples x (1 - thin): ${worst[16]!.toFixed(3)} of 16, ${worst[4]!.toFixed(3)} of 4; the widest spread between two of the 16 points of the pattern: ${widest[16]} of 16, ${widest[4]} of 4`);
    // no dot on the film tier: no picture point is drawn on a sample more than another
    expect(widest[16]).toBe(0);
    expect(worst[16]).toBeLessThan(1);
    expect(widest[4]).toBeLessThanOrEqual(1);
    expect(worst[4]).toBeLessThan(1);
    // one sample: its share is 0 and the rule is the fixed pattern, point for point
    expect(sleeveSampleShare(0, 1)).toBe(0);
    expect(sleeveSampleShare(0.7, 1)).toBe(0);
    for (let k = 0; k <= 64; k++) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      expect(sleeveThinDrawn(k / 64, x + 0.5, y + 0.5, sleeveSampleShare(0, 1))).toBe(!(k / 64 > sleeveThinLevel(x + 0.5, y + 0.5)));
    }
    // every program that draws the far end reads the one number the built hands set
    console.log(`[upper-arm] meshes that draw the sleeve's far end: ${JSON.stringify(farMeshes)}; of them not reading the sample's place in the shutter: ${JSON.stringify(noShutter)}`);
    expect(farMeshes.rough).toBeGreaterThan(0);
    expect(farMeshes.film).toBeGreaterThan(0);
    expect(noShutter).toEqual({ rough: 0, film: 0 });
  });

  it("the cloth's inner side is drawn only where its outer side lies in front: not where the eye sees it straight in through the open far end (B1012, the third way)", { timeout: 60_000 }, async () => {
    // every mesh that draws the far end carries the rule, with its own hand's end cap
    for (const tier of ["rough", "film"]) {
      expect(farMeshes[tier], `${tier}: meshes that draw the sleeve's far end`).toBeGreaterThan(0);
      expect(noInside[tier], `${tier}: meshes that draw the sleeve's far end without the inner side's rule`).toBe(0);
    }
    // the cap the programs are given is the drawn sleeve's own end, wherever the arm is
    const random = createRandom(11).stream("inside");
    let wrists = 0, mostOff = 0, straightIn = 0, throughTheWall = 0;
    for (const tier of ["rough", "film"]) {
      for (const side of SIDES) {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
        const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
        const rig = captureClayHandRest(root);
        expect(rig.sleeveEnd, `${tier} ${side}: the hand's end cap for its programs`).toBeDefined();
        const S = shoulderOf(side);
        for (let i = 0; i < 60; i++) {
          const r = random.range(0.15, 0.7);
          const way = norm([random.range(-1, 1), random.range(-1, 0.4), random.range(-1, 0.2)]);
          const wrist: Pose = { p: [S[0] + way[0] * r, S[1] + way[1] * r, S[2] + way[2] * r], q: norm4([random.range(-1, 1), random.range(-1, 1), random.range(-1, 1), random.range(-1, 1)]) };
          poseClayHand(rig, side, wrist, 0, [0.2, 0.2, 0.2, 0.2, 0.2]);
          rig.sleeveEnd!.place();
          const end = armEnd(side, wrist, config, 4);
          const cap = { middle: [...rig.sleeveEnd!.middle] as Vec3, wide: [...rig.sleeveEnd!.wide] as Vec3, deep: [...rig.sleeveEnd!.deep] as Vec3 };
          const where = `${tier} ${side} wrist ${wrist.p.map((x) => x.toFixed(3)).join(", ")}`;
          const off = Math.max(
            dist(cap.middle, end.middle),
            // a rim point's offset laid on its own vector gives 1, on the other 0
            Math.abs(dot(sub(end.rim[0]!, end.middle), cap.wide) - 1) * SLEEVE.endHalfWideM,
            Math.abs(dot(sub(end.rim[1]!, end.middle), cap.deep) - 1) * SLEEVE.endHalfDeepM,
            Math.abs(dot(sub(end.rim[1]!, end.middle), cap.wide)) * SLEEVE.endHalfWideM,
            Math.abs(dot(sub(end.rim[0]!, end.middle), cap.deep)) * SLEEVE.endHalfDeepM,
          );
          mostOff = Math.max(mostOff, off);
          expect(off, `${where}: the programs' end cap off the drawn sleeve's end, m`).toBeLessThanOrEqual(2e-5);
          wrists++;
          // the piece's wall 0.05 to 0.20 m in from the cap, 24 points round it at each of 4 depths
          const out = norm(cross(sub(end.rim[0]!, end.middle), sub(end.rim[1]!, end.middle)));
          const up = dot(sub(end.middle, end.elbow), out) > 0 ? out : ([-out[0], -out[1], -out[2]] as Vec3);
          const rimOf = armEnd(side, wrist, config, 24).rim;
          const beyond: Vec3 = [end.middle[0] + up[0] * 0.3, end.middle[1] + up[1] * 0.3, end.middle[2] + up[2] * 0.3];
          const acrossWay = norm(sub(end.rim[0]!, end.middle));
          for (const inM of [0.05, 0.1, 0.15, 0.2]) {
            for (const rimPoint of rimOf) {
              const wall: Vec3 = [rimPoint[0] - up[0] * inM, rimPoint[1] - up[1] * inM, rimPoint[2] - up[2] * inM];
              // an eye on the tube's own line 0.3 m past the cap looks straight in: no outer side lies in front
              expect(sleeveSeenThroughEnd(beyond, wall, cap), `${where}: a wall point ${inM} m in, from 0.3 m past the cap on the tube's line`).toBe(true);
              straightIn++;
              // an eye 0.3 m beside the tube at that depth, and one in the cap's own plane 0.3 m from its middle, look through the wall
              const beside: Vec3 = [end.middle[0] - up[0] * inM + acrossWay[0] * 0.3, end.middle[1] - up[1] * inM + acrossWay[1] * 0.3, end.middle[2] - up[2] * inM + acrossWay[2] * 0.3];
              const level: Vec3 = [end.middle[0] + acrossWay[0] * 0.3, end.middle[1] + acrossWay[1] * 0.3, end.middle[2] + acrossWay[2] * 0.3];
              expect(sleeveSeenThroughEnd(beside, wall, cap), `${where}: a wall point ${inM} m in, from 0.3 m beside the tube`).toBe(false);
              expect(sleeveSeenThroughEnd(level, wall, cap), `${where}: a wall point ${inM} m in, from the cap's plane 0.3 m out`).toBe(false);
              throughTheWall += 2;
            }
          }
        }
      }
    }
    console.log(`[upper-arm] the inner side's rule (B1012): the end cap given to the programs is the drawn sleeve's end at ${wrists} posed wrists on both tiers' files, the most off ${(mostOff * 1e6).toFixed(2)} thousandths of a mm; ${straightIn} wall points seen straight in from past the cap are not drawn, ${throughTheWall} seen from beside the tube and from the cap's plane are`);
  });

  it("inside the arm's reach the cloth's elbow is the solved one and the piece ends on the line to the shoulder, 0.04 m short of it; past the reach the sleeve runs straight", () => {
    const random = createRandom(7).stream("upper-arm");
    let inside = 0, past = 0, mostTurn = 0, onCircle = 0;
    for (let i = 0; i < 20_000; i++) {
      const side: HandSide = i % 2 ? "left" : "right";
      const S = shoulderOf(side);
      const r = random.range(0.12, 0.8);
      const way = norm([random.range(-1, 1), random.range(-1, 0.4), random.range(-1, 0.2)]);
      const q = norm4([random.range(-1, 1), random.range(-1, 1), random.range(-1, 1), random.range(-1, 1)]);
      const wrist: Pose = { p: [S[0] + way[0] * r, S[1] + way[1] * r, S[2] + way[2] * r], q };
      const e = elbowFor(side, wrist);
      const end = armEnd(side, wrist);
      const aim = armAim(side, wrist);
      const where = `${side} wrist ${wrist.p.map((x) => x.toFixed(3)).join(", ")}`;
      // the forearm of the arm is the sleeve's aim, whatever the reach
      expect(dist(end.elbow, [wrist.p[0], wrist.p[1], wrist.p[2]]), `${where}: the cloth's elbow from the wrist`).toBeCloseTo(SLEEVE.forearmM, 6);
      expect(aim.forearm).toEqual(sleeveAim(side, wrist));
      if (e.lifted >= 1 && r <= REACH - SLEEVE.reachFadeM) {
        inside++;
        expect(dist(end.elbow, e.elbow), `${where}: the cloth's elbow off the solved one`).toBeLessThanOrEqual(1e-6);
        const line = norm(sub(S, e.elbow));
        const along = dot(sub(end.middle, e.elbow), line);
        expect(Math.abs(along - (SLEEVE.endM - SLEEVE.forearmM)), `${where}: the piece's length from the elbow`).toBeLessThanOrEqual(1e-6);
        expect(dist(end.middle, [e.elbow[0] + line[0] * along, e.elbow[1] + line[1] * along, e.elbow[2] + line[2] * along]), `${where}: the piece's end off the line to the shoulder`).toBeLessThanOrEqual(1e-6);
        // where the elbow is on the arm's circle (not held down from the eyes or out from the middle) the end is 0.04 m short of the shoulder
        if (Math.abs(dist(e.elbow, S) - SLEEVE.upperArmM) <= 1e-6) {
          onCircle++;
          expect(Math.abs(dist(end.middle, S) - (SLEEVE.upperArmM - (SLEEVE.endM - SLEEVE.forearmM))), `${where}: the piece's end short of the shoulder`).toBeLessThanOrEqual(1e-6);
        }
        mostTurn = Math.max(mostTurn, deg(Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(e.elbow, wrist.p)), line))))));
      } else if (e.lifted <= 0) {
        past++;
        expect(dist(end.middle, sleeveEnd(wrist, sleeveAim(side, wrist)).middle), `${where}: past the reach, the end off the straight sleeve's`).toBeLessThanOrEqual(1e-6);
      }
    }
    console.log(`[upper-arm] 20,000 wrists 0.12 to 0.80 m from the shoulder, turned any way: ${inside} inside the reach (the piece on the line to the shoulder, ${onCircle} of them ending 0.04 m short of it, the most turn at the elbow ${mostTurn.toFixed(1)} degrees), ${past} past it (straight)`);
    expect(inside).toBeGreaterThan(5000);
    expect(onCircle).toBeGreaterThan(3000);
    expect(past).toBeGreaterThan(1000);
  });

  it("at every tick of hand.whole on seeds 1987, 2, 5 and 9, both arms: no point of the upper arm's end cap inside the seat's frame at 4:3, 16:9 and 21:9", { timeout: 120_000 }, () => {
    // the seat's frame is room.v1's, straight ahead from the seat (ruling B417, 2a and 3; tests/hands.sleeve-end.test.ts)
    const seat: Pose = { p: [...V1.from] as Vec3, q: [0, 0, 0, 1] };
    let worst = -Infinity, worstAt = "";
    const seen: string[] = [];
    let count = 0, bent = 0, straight = 0;
    // As the made-up player's head turns (up to 47 degrees to a side and 47 down on these nights) the shoulder
    // itself comes into his picture, and the end of an arm with no body on it with it. HELD (ruling B823): on no
    // arm-tick is a drawn point of the cap in that picture, because the cap is not drawn (the files' count above).
    // Printed: the arm-ticks on which the cap's place is in the picture, and those with any thinned cloth in it.
    const turnedIn = ASPECTS.map(() => 0);
    const capIn = ASPECTS.map(() => 0);
    const thinIn = ASPECTS.map(() => 0);
    const drawnCap = Math.max(capDrawn.rough ?? 1, capDrawn.film ?? 1);
    const RINGS = 6;
    let turnedWorst = -Infinity, turnedAt = "";
    for (const seed of SEEDS) {
      const night = startNight({ preset: "hand.whole", seed });
      const w = night.engine.world;
      for (let t = 1; t <= TICKS; t++) {
        night.engine.step(1);
        const head: Pose = { p: [...w.hands.head.p] as Vec3, q: [...w.hands.head.q] as Quat };
        for (const side of SIDES) {
          const wr = w.hands[side].wrist;
          const wrist: Pose = { p: [...wr.p] as Vec3, q: [...wr.q] as Quat };
          // the arm as the page draws it: told the wrists of the seven ticks before (the right sleeve's ease, B866, 1)
          const earlier = night.wristsBefore().map((row) => row[side]);
          const end = armEnd(side, wrist, config, 24, SLEEVE.endM, earlier);
          // the thinned cloth: rings from where it begins to thin up to the cap
          const rings: Vec3[] = [];
          // (the piece is stiff from where it thins to its end: the rings between lie on the lines from one to the other)
          const from = armEnd(side, wrist, config, 12, SLEEVE.endM - SLEEVE.thinM, earlier).rim;
          for (let r = 0; r < RINGS; r++) {
            const k = r / RINGS;
            from.forEach((a, i) => {
              const b = end.rim[i * 2]!;
              rings.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]);
            });
          }
          if (elbowFor(side, wrist).lifted >= 1) bent++;
          else straight++;
          ASPECTS.forEach(([name, aspect], k) => {
            let most = shows(seat, end.middle, aspect);
            let turned = shows(head, end.middle, aspect);
            for (const p of end.rim) {
              most = Math.max(most, shows(seat, p, aspect));
              turned = Math.max(turned, shows(head, p, aspect));
            }
            if (most > worst) { worst = most; worstAt = `seed ${seed} ${side} tick ${t}, ${name}`; }
            if (most > -CLEAR && count++ < 12) seen.push(`seed ${seed} ${side} tick ${t}, ${name}: ${most.toFixed(3)}`);
            if (turned > -CLEAR) {
              capIn[k]!++;
              if (drawnCap > 0) turnedIn[k]!++;
            }
            let thin = turned;
            for (const p of rings) thin = Math.max(thin, shows(head, p, aspect));
            if (thin > -CLEAR) thinIn[k]!++;
            if (turned > turnedWorst) { turnedWorst = turned; turnedAt = `seed ${seed} ${side} tick ${t}, ${name}`; }
          });
        }
      }
    }
    console.log(`[upper-arm] over ${SEEDS.length} nights of ${TICKS} ticks (${timed}), both arms (${bent} arm-ticks bent at a solved elbow, ${straight} past the reach or coming to it): the nearest the piece's end cap comes to the seat's frame ${worst.toFixed(3)} of its half (${worstAt}); 0 is the edge, above 0 shows; arm-ticks by shape inside ${count}`);
    console.log(`[upper-arm] as the head turns, of ${bent + straight} arm-ticks: with a drawn point of the end cap inside the frame or within 2 % of its edge: ${ASPECTS.map(([name], k) => `${name} ${turnedIn[k]}`).join(", ")} (the cap's place is there on ${ASPECTS.map(([name], k) => `${name} ${capIn[k]}`).join(", ")}, the farthest in ${turnedWorst.toFixed(3)} at ${turnedAt}; the cap's points drawn: rough ${capDrawn.rough}, film ${capDrawn.film}); with any of the thinned cloth there: ${ASPECTS.map(([name], k) => `${name} ${thinIn[k]}`).join(", ")}`);
    expect(turnedIn, "arm-ticks with a drawn point of an arm's cut end in the made-up head's picture, at 4:3, 16:9, 21:9").toEqual([0, 0, 0]);
    expect(seen, "upper-arm end caps that show in the seat's frame, or come within 2 % of its edge").toEqual([]);
  });
});

function norm4(q: number[]): Quat {
  const l = Math.hypot(q[0]!, q[1]!, q[2]!, q[3]!) || 1;
  return [q[0]! / l, q[1]! / l, q[2]! / l, q[3]! / l];
}
