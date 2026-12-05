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
import { captureClayHandRest } from "../src/hands/clay-pose";
import { CUFF, SLEEVE, SLEEVE_THIN_GLSL, armAim, armEnd, elbowFor, shoulderOf, sleeveAim, sleeveEnd, sleeveInsideDrawn, sleeveThin, sleeveThinDrawn, sleeveThinLevel } from "../src/hands/sleeve";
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
  /** The meshes that draw the sleeve's far end, by tier, and those of them whose programs lack the inner side's rule. */
  const sleeveMeshes: Record<string, number> = {};
  const insideUnruled: Record<string, number> = {};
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
      sleeveMeshes[tier] = 0;
      insideUnruled[tier] = 0;
      for (const side of SIDES) {
        const buf = fs.readFileSync(path.resolve(process.cwd(), `public/models/hands/${side}-hand.${tier}.glb`));
        const root = (await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "")).scene;
        captureClayHandRest(root);
        let cap = 0, drawn = 0, thinned = 0, meshes = 0;
        root.traverse((o) => {
          const mesh = o as THREE.Mesh;
          const place = mesh.isMesh ? (mesh.geometry.getAttribute("position") as THREE.BufferAttribute) : undefined;
          if (!place) return;
          const material = mesh.material as THREE.Material;
          // the rule is in this mesh's programs when the material carries it and puts it into three.js's own
          const lib = THREE.ShaderLib[material.type === "MeshPhysicalMaterial" ? "physical" : "standard"]!;
          const program = { vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader };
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
            sleeveMeshes[tier]!++;
            if (!ruled || !program.fragmentShader.includes(SLEEVE_THIN_GLSL.insideBody)) insideUnruled[tier]!++;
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
  it("past the cuff no inner side of the cloth is drawn, by a rule that stands in the programs of every mesh that draws the sleeve, on both tiers' files (B935, 3)", () => {
    // the cuff's band and the cloth gathered behind it keep their inner side; nothing farther up the arm does
    expect(SLEEVE.insideToM).toBeCloseTo(CUFF.bandM + CUFF.blendM, 9);
    expect(SLEEVE.insideToM).toBeLessThan(SLEEVE.forearmM - SLEEVE.elbowBlendM);
    expect(sleeveInsideDrawn(0)).toBe(true);
    expect(sleeveInsideDrawn(SLEEVE.insideToM)).toBe(true);
    for (const z of [SLEEVE.insideToM + 0.0005, SLEEVE.forearmM, SLEEVE.endM - SLEEVE.thinM, SLEEVE.endM]) expect(sleeveInsideDrawn(z), `${z} m up the arm`).toBe(false);
    // the drawing's own words: a back face past that place is left out, before the far end's thinning is asked
    expect(SLEEVE_THIN_GLSL.insideBody).toBe(`if ( ! gl_FrontFacing && vSleeveZ > ${SLEEVE.insideToM.toFixed(4)} ) discard;`);
    expect(SLEEVE_THIN_GLSL.fragmentBody.startsWith(SLEEVE_THIN_GLSL.insideBody)).toBe(true);
    expect(SLEEVE_THIN_GLSL.key).toContain(SLEEVE.insideToM.toFixed(4));
    console.log(`[upper-arm] meshes that draw the sleeve's far end: ${JSON.stringify(sleeveMeshes)}; of them without the inner side's rule: ${JSON.stringify(insideUnruled)}`);
    expect(sleeveMeshes.rough).toBeGreaterThanOrEqual(2);
    expect(sleeveMeshes.film).toBeGreaterThanOrEqual(2);
    expect(insideUnruled).toEqual({ rough: 0, film: 0 });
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
