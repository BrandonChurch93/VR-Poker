// Room Pass 13 Resilience & 360-Degree VR Frustum-Culling Audit:
// - Non-finite / out-of-range lampLevel & neonLevel guards (NaN, +/-Infinity, -5, 10)
// - Non-finite hand positions, pinches, and loose-thing positions/velocities stirring beads or pulling/knocking lamp
// - Extreme, negative, NaN, and Infinity shutter values and extreme tick counts
// - 360-degree VR frustum-culling safety for every room mesh, merged mesh, and InstancedMesh across rough & film tiers
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import {
  CHAIN_THING,
  PRESS,
  SOUND,
  beadsAt,
  bedGain,
  eye,
  initRoom,
  lampPlaces,
  lampState,
  stepRoom,
  timing,
} from "../src/scenes/room";
import { buildRoom } from "../src/scenes/room/build";
import {
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";

const TIERS: readonly ShapeSet[] = ["rough", "film"];

const at = (file: string) => resolve(__dirname, "../public", file);
const recordOf = (set: ShapeSet) => JSON.parse(readFileSync(at(lightRecordFile(set)), "utf8")) as LightRecord;
const shapesOf = async (set: ShapeSet) => {
  const bytes = readFileSync(at(shapeFile(set)));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(),
  tier,
  standIn: (id, object) => markStandIn(id, object),
});

const makeCtx = (seed = config.seed): Ctx => ({
  config,
  random: createRandom(seed),
  clock: clockNumbers(),
});

const makeInputs = (presses: readonly string[] = [], tick = 0): Inputs => ({
  tick,
  presses: [...presses],
  head: { p: [...eye] as Vec3, q: [0, 0, 0, 1] },
  hands: {
    left: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
    right: { tracked: false, wrist: { p: [0, 0, 0], q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], joints: null },
  },
});

const makeFrame = (
  tier: Stage["tier"],
  tick: number,
  shutter = 0,
  next: Readonly<World> | null = null,
  seed = config.seed,
): FrameInfo => ({
  tick,
  shutter,
  next,
  frame: tick,
  seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeLooseThing = (id: string, p: Vec3, v: Vec3): Thing => ({
  id,
  kind: "card",
  p: [...p] as Vec3,
  q: [0, 0, 0, 1],
  v: [...v] as Vec3,
  w: [0, 0, 0],
  asleep: false,
  heldBy: null,
  where: "air",
  owner: null,
  data: {},
});

const LAMP_LEVEL_UNIFORM_KEYS = [
  "lampLevel",
  "uLampLevel",
  "uFanLampLevel",
  "uCradleLampLevel",
  "uRailLampLevel",
] as const;

const isUniformValueFinite = (val: unknown): boolean => {
  if (typeof val === "number") return Number.isFinite(val);
  if (val instanceof THREE.Vector2) return Number.isFinite(val.x) && Number.isFinite(val.y);
  if (val instanceof THREE.Vector3) return Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z);
  if (val instanceof THREE.Vector4) {
    return Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z) && Number.isFinite(val.w);
  }
  if (val instanceof THREE.Color) return Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b);
  if (Array.isArray(val)) return val.every((item) => isUniformValueFinite(item));
  return true;
};

const assertSceneFinite = (stage: Stage, label: string): void => {
  const roots: THREE.Object3D[] = [stage.root, stage.scene];
  const seenMats = new Set<THREE.Material>();
  for (const root of roots) {
    root.updateMatrixWorld(true);
    root.traverse((obj) => {
      const p = obj.position;
      const r = obj.rotation;
      const sc = obj.scale;
      const q = obj.quaternion;
      if (
        !Number.isFinite(p.x) ||
        !Number.isFinite(p.y) ||
        !Number.isFinite(p.z) ||
        !Number.isFinite(r.x) ||
        !Number.isFinite(r.y) ||
        !Number.isFinite(r.z) ||
        !Number.isFinite(sc.x) ||
        !Number.isFinite(sc.y) ||
        !Number.isFinite(sc.z) ||
        !Number.isFinite(q.x) ||
        !Number.isFinite(q.y) ||
        !Number.isFinite(q.z) ||
        !Number.isFinite(q.w)
      ) {
        throw new Error(`${label}:${obj.name || obj.type}: non-finite transform`);
      }
      for (let i = 0; i < obj.matrixWorld.elements.length; i++) {
        if (!Number.isFinite(obj.matrixWorld.elements[i])) {
          throw new Error(`${label}:${obj.name || obj.type}: non-finite matrixWorld[${i}]`);
        }
      }
      const inst = obj as THREE.InstancedMesh;
      if (inst.isInstancedMesh && inst.instanceMatrix) {
        const arr = inst.instanceMatrix.array;
        for (let i = 0; i < arr.length; i++) {
          if (!Number.isFinite(arr[i])) {
            throw new Error(`${label}:${obj.name}: non-finite instanceMatrix[${i}]`);
          }
        }
      }
      const light = obj as THREE.Light;
      if (light.isLight) {
        if (!Number.isFinite(light.intensity) || light.intensity < 0) {
          throw new Error(`${label}:${obj.name}: invalid light intensity ${light.intensity}`);
        }
      }
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (seenMats.has(m)) continue;
        seenMats.add(m);
        const basic = m as THREE.MeshBasicMaterial;
        if (basic.color) {
          if (!Number.isFinite(basic.color.r) || !Number.isFinite(basic.color.g) || !Number.isFinite(basic.color.b)) {
            throw new Error(`${label}:${m.name}: non-finite material color`);
          }
        }
        const uniforms = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
        if (!uniforms) continue;
        for (const [k, u] of Object.entries(uniforms)) {
          if (!isUniformValueFinite(u?.value)) {
            throw new Error(`${label}:${m.name}: non-finite uniform ${k}`);
          }
        }
      }
    });
  }
};

const collectUniformValues = (root: THREE.Object3D, keys: readonly string[]): Map<string, number[]> => {
  const out = new Map<string, number[]>();
  const seen = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (seen.has(m)) continue;
      seen.add(m);
      const uniforms = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (!uniforms) continue;
      for (const k of keys) {
        const v = uniforms[k]?.value;
        if (typeof v === "number") {
          const list = out.get(k) ?? [];
          list.push(v);
          out.set(k, list);
        }
      }
    }
  });
  return out;
};

const assertRoomStateFinite = (world: World, label: string): void => {
  const r = world.room;
  const nums: Record<string, number> = {
    "lamp.swing": r.lamp.swing,
    "lamp.swingSpeed": r.lamp.swingSpeed,
    "lamp.swingZ": r.lamp.swingZ,
    "lamp.swingZSpeed": r.lamp.swingZSpeed,
    "lamp.level": r.lamp.level,
    "lamp.chainGrabY": r.lamp.chainGrabY,
    "lamp.chainPull": r.lamp.chainPull,
    "fan.angle": r.fan.angle,
    "fan.speed": r.fan.speed,
    "fan.phase": r.fan.phase,
    "fan.turns": r.fan.turns,
    "beads.swing": r.beads.swing,
    "beads.swingSpeed": r.beads.swingSpeed,
    "beads.nextStirAt": r.beads.nextStirAt,
    "neon.level": r.neon.level,
    "neon.flickerFrom": r.neon.flickerFrom,
    "neon.flickerUntil": r.neon.flickerUntil,
    "neon.nextFlickerAt": r.neon.nextFlickerAt,
  };
  for (const [k, v] of Object.entries(nums)) {
    if (!Number.isFinite(v)) throw new Error(`${label}: non-finite world.room.${k}=${v}`);
  }
  expect(r.lamp.level, `${label}: lamp.level`).toBeGreaterThanOrEqual(0);
  expect(r.lamp.level, `${label}: lamp.level`).toBeLessThanOrEqual(1);
  expect(r.neon.level, `${label}: neon.level`).toBeGreaterThanOrEqual(0);
  expect(r.neon.level, `${label}: neon.level`).toBeLessThanOrEqual(1);
  expect(Math.abs(r.lamp.swing), `${label}: |lamp.swing|`).toBeLessThanOrEqual(timing.lamp.maxSwing + 1e-6);
  expect(Math.abs(r.lamp.swingZ), `${label}: |lamp.swingZ|`).toBeLessThanOrEqual(timing.lamp.maxSwing + 1e-6);
  expect(r.lamp.chainPull, `${label}: chainPull`).toBeGreaterThanOrEqual(0);
  expect(r.lamp.chainPull, `${label}: chainPull`).toBeLessThanOrEqual(timing.lamp.maxPullM + 1e-6);
  expect(Math.abs(r.beads.swing), `${label}: |beads.swing|`).toBeLessThanOrEqual(timing.beads.maxSwing + 1e-6);

  for (const row of world.sound.events) {
    if (row.at) {
      for (const c of row.at) {
        if (!Number.isFinite(c)) throw new Error(`${label}: sound ${row.id} non-finite at`);
      }
    }
    if (!Number.isFinite(row.gain) || row.gain < 0) {
      throw new Error(`${label}: sound ${row.id} invalid gain ${row.gain}`);
    }
  }
};

const getSmokeUniforms = (root: THREE.Object3D): {
  sheets: Record<string, { value: unknown }>;
  threads: Record<string, { value: unknown }>;
} => {
  let sheets: Record<string, { value: unknown }> | null = null;
  let threads: Record<string, { value: unknown }> | null = null;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const u = (mesh.material as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
    if (!u) return;
    if (mesh.name === "world.smoke.sheets") sheets = u;
    if (mesh.name === "world.smoke.threads") threads = u;
  });
  if (!sheets || !threads) throw new Error("missing world.smoke.sheets or world.smoke.threads");
  return { sheets, threads };
};

describe("room pass-13 resilience, out-of-range uniform guards & 360-degree VR frustum-culling audit", () => {
  it("clamps NaN, +/-Infinity, -5, and 10 lampLevel/neonLevel across all room, lamp, neon, and smoke uniforms on rough and film", async () => {
    const cases: readonly { input: number; expected: number; label: string }[] = [
      { input: Number.NaN, expected: 0, label: "NaN" },
      { input: Number.POSITIVE_INFINITY, expected: 1, label: "+Infinity" },
      { input: Number.NEGATIVE_INFINITY, expected: 0, label: "-Infinity" },
      { input: -5, expected: 0, label: "-5" },
      { input: 10, expected: 1, label: "10" },
    ];

    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const map = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      map.needsUpdate = true;
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(tier), map });
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      // Capture baseline smoke uLamp at lampLevel=0 and lampLevel=1 for exact comparison.
      world.room.lamp.level = 0;
      world.room.neon.level = 0;
      drawing.draw(world, makeFrame(tier, 10, 0));
      const smokeZero = (getSmokeUniforms(stage.root).sheets.uLamp.value as THREE.Color).clone();

      world.room.lamp.level = 1;
      world.room.neon.level = 1;
      drawing.draw(world, makeFrame(tier, 10, 0));
      const smokeOne = (getSmokeUniforms(stage.root).sheets.uLamp.value as THREE.Color).clone();

      for (const tc of cases) {
        // Direct draw() with poisoned state (no stepRoom beforehand)
        world.room.lamp.level = tc.input;
        world.room.neon.level = tc.input;
        expect(() => drawing.draw(world, makeFrame(tier, 20, 0))).not.toThrow();
        assertSceneFinite(stage, `${tier}:draw:${tc.label}`);

        const lampUniforms = collectUniformValues(stage.root, LAMP_LEVEL_UNIFORM_KEYS);
        // With B1064 merged room draws, fan rod + beads rail share uLampLevel (replacing uRailLampLevel),
        // and on rough room.phone.cradle is merged into room.phone (replacing uCradleLampLevel).
        const expectedLampKeys = tier === "rough" ? LAMP_LEVEL_UNIFORM_KEYS.length - 2 : LAMP_LEVEL_UNIFORM_KEYS.length - 1;
        expect(lampUniforms.size).toBe(expectedLampKeys);
        for (const [k, vals] of lampUniforms) {
          expect(vals.length, `${tier}:${tc.label}:${k}`).toBeGreaterThan(0);
          for (const v of vals) {
            expect(v, `${tier}:${tc.label}:${k}`).toBe(tc.expected);
          }
        }

        const neonUniforms = collectUniformValues(stage.root, ["neonLevel"]);
        expect(neonUniforms.get("neonLevel")?.length ?? 0).toBeGreaterThan(0);
        for (const v of neonUniforms.get("neonLevel") ?? []) {
          expect(v, `${tier}:${tc.label}:neonLevel`).toBe(tc.expected);
        }

        const smokeULamp = getSmokeUniforms(stage.root).sheets.uLamp.value as THREE.Color;
        const expectedSmoke = tc.expected === 0 ? smokeZero : smokeOne;
        expect(smokeULamp.r, `${tier}:${tc.label}:smoke.uLamp.r`).toBeCloseTo(expectedSmoke.r, 6);
        expect(smokeULamp.g, `${tier}:${tc.label}:smoke.uLamp.g`).toBeCloseTo(expectedSmoke.g, 6);
        expect(smokeULamp.b, `${tier}:${tc.label}:smoke.uLamp.b`).toBeCloseTo(expectedSmoke.b, 6);

        // Helpers must also clamp cleanly
        const st = lampState(world.room);
        expect(Number.isFinite(st.level)).toBe(true);
        expect(st.level).toBeGreaterThanOrEqual(0);
        expect(st.level).toBeLessThanOrEqual(1);
        const gain = bedGain(SOUND.neonBed, world.room);
        expect(Number.isFinite(gain)).toBe(true);
        expect(gain).toBeGreaterThanOrEqual(0.6 - 1e-6);
        expect(gain).toBeLessThanOrEqual(1.0 + 1e-6);

        // Stepping must recover state cleanly back into [0, 1]
        expect(() => stepRoom(world, makeInputs([], 21), 21, ctx, "all")).not.toThrow();
        assertRoomStateFinite(world, `${tier}:step:${tc.label}`);
      }

      // Also verify fallback blockout buildRoom() clamps poisoned lamp/neon levels cleanly
      const fallbackStage = makeStage(tier);
      const fallback = buildRoom(fallbackStage, ctx);
      for (const tc of cases) {
        world.room.lamp.level = tc.input;
        world.room.neon.level = tc.input;
        expect(() => fallback.draw(world, makeFrame(tier, 30, 0))).not.toThrow();
        assertSceneFinite(fallbackStage, `${tier}:fallback:${tc.label}`);
      }
      fallback.dispose();
      drawing.dispose();
    }
  });

  it("survives non-finite hand positions, pinches, and loose-thing positions/velocities stirring beads or pulling/knocking lamp on rough and film", async () => {
    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const map = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      map.needsUpdate = true;
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(tier), map });
      const world = emptyWorld(config, config.seed);

      // Even initRoom with non-finite initial hand positions must stay finite
      world.hands.left.wrist.p = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY];
      world.hands.right.wrist.p = [Number.POSITIVE_INFINITY, Number.NaN, 0];
      initRoom(world, ctx);
      expect(world.room.handsWas.left.every(Number.isFinite)).toBe(true);
      expect(world.room.handsWas.right.every(Number.isFinite)).toBe(true);

      const handle = lampPlaces(world.room).handle;
      const shade = lampPlaces(world.room).shade;

      // 1. Non-finite hand trying to grab/pull chain & knock shade
      world.hands.left.tracked = true;
      world.hands.left.pinch = Number.NaN;
      world.hands.left.holds = CHAIN_THING;
      world.hands.left.wrist.p = [Number.NaN, Number.NaN, Number.NaN];
      world.hands.right.tracked = true;
      world.hands.right.pinch = Number.POSITIVE_INFINITY;
      world.hands.right.holds = null;
      world.hands.right.wrist.p = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN];

      // 2. Non-finite loose things at NaN/Infinity positions AND at exact bead/shade positions with non-finite velocities
      world.things.list.push(
        makeLooseThing("nan-pos", [Number.NaN, Number.NaN, Number.NaN], [Number.NaN, Number.NaN, Number.NaN]),
        makeLooseThing("inf-pos", [Number.POSITIVE_INFINITY, 1.0, Number.NEGATIVE_INFINITY], [10, 0, -10]),
        makeLooseThing("beads-nan-vel", [...beadsAt] as Vec3, [Number.NaN, 0, Number.POSITIVE_INFINITY]),
        makeLooseThing("beads-huge-vel", [...beadsAt] as Vec3, [0, 0, 1e300]),
        makeLooseThing("shade-nan-vel", [...shade] as Vec3, [Number.NEGATIVE_INFINITY, Number.NaN, Number.POSITIVE_INFINITY]),
        makeLooseThing("shade-huge-vel", [...shade] as Vec3, [1e300, 0, -1e300]),
      );

      for (let t = 0; t < 10; t++) {
        expect(() => stepRoom(world, makeInputs([], t), t, ctx, "all")).not.toThrow();
        expect(() => drawing.draw(world, makeFrame(tier, t, 0.5))).not.toThrow();
        assertRoomStateFinite(world, `${tier}:poison-hand-thing:t${t}`);
        assertSceneFinite(stage, `${tier}:poison-hand-thing:t${t}`);
      }

      // 3. Hand legitimately grabs chain, then suddenly teleports to NaN/Infinity mid-pull
      world.things.list.length = 0;
      world.hands.left.holds = null;
      world.hands.left.tracked = false;
      world.hands.right.tracked = true;
      world.hands.right.holds = null;
      world.hands.right.pinch = 1;
      const currentHandle = lampPlaces(world.room).handle;
      world.hands.right.wrist.p = [...currentHandle] as Vec3;
      stepRoom(world, makeInputs([], 10), 10, ctx, "all");
      expect(world.room.lamp.chainHeldBy).toBe("right");

      world.hands.right.wrist.p = [Number.NaN, Number.NaN, Number.NaN];
      stepRoom(world, makeInputs([], 11), 11, ctx, "all");
      drawing.draw(world, makeFrame(tier, 11, 0.25));
      assertRoomStateFinite(world, `${tier}:mid-pull-nan`);
      assertSceneFinite(stage, `${tier}:mid-pull-nan`);

      world.hands.right.pinch = Number.NaN;
      stepRoom(world, makeInputs([], 12), 12, ctx, "all");
      drawing.draw(world, makeFrame(tier, 12, 0.25));
      assertRoomStateFinite(world, `${tier}:mid-pull-nan-pinch`);
      assertSceneFinite(stage, `${tier}:mid-pull-nan-pinch`);

      // 4. Directly corrupted state fields recover cleanly on next step + draw
      world.room.lamp.swing = Number.NaN;
      world.room.lamp.swingSpeed = Number.POSITIVE_INFINITY;
      world.room.lamp.swingZ = Number.NEGATIVE_INFINITY;
      world.room.lamp.swingZSpeed = Number.NaN;
      world.room.beads.swing = Number.NaN;
      world.room.beads.swingSpeed = Number.NEGATIVE_INFINITY;
      world.room.fan.angle = Number.NaN;
      world.room.fan.phase = Number.NaN;

      // Draw before stepping must still be finite
      expect(() => drawing.draw(world, makeFrame(tier, 13, 0.5))).not.toThrow();
      assertSceneFinite(stage, `${tier}:corrupted-state-draw`);

      // Step recovers state and normal presses still work afterward
      expect(() => stepRoom(world, makeInputs([PRESS.chain, PRESS.beads], 14), 14, ctx, "all")).not.toThrow();
      expect(() => drawing.draw(world, makeFrame(tier, 14, 0.5))).not.toThrow();
      assertRoomStateFinite(world, `${tier}:recovered-step`);
      assertSceneFinite(stage, `${tier}:recovered-draw`);
      expect(world.room.lamp.pulls).toBeGreaterThanOrEqual(1);

      drawing.dispose();
    }
  });

  it("handles extreme, negative, NaN, and Infinity shutter values and extreme tick counts without NaN/Infinity on rough and film", async () => {
    const shutters = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -10,
      -0.5,
      -1e-6,
      0,
      0.5,
      1,
      1.5,
      10,
      1e9,
    ];
    const extremeTicks = [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      -1e9,
      -1,
      0,
      1e6,
      1e9,
      1e12,
      1e308,
      Number.MAX_SAFE_INTEGER,
    ];

    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const map = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      map.needsUpdate = true;
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(tier), map });
      const fallbackStage = makeStage(tier);
      const fallback = buildRoom(fallbackStage, ctx);

      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      // Put lamp mid-dimming so next != now for interpolation tests
      stepRoom(world, makeInputs([PRESS.chain, PRESS.beads], 0), 0, ctx, "all");
      for (let t = 1; t <= 15; t++) stepRoom(world, makeInputs([], t), t, ctx, "all");

      const nextWorld = structuredClone(world) as World;
      stepRoom(nextWorld, makeInputs([], 16), 16, ctx, "all");

      for (const shutter of shutters) {
        // Both without next and with next
        for (const next of [null, nextWorld] as const) {
          const tag = `${tier}:shutter=${String(shutter)}:next=${next !== null}`;
          expect(() => drawing.draw(world, makeFrame(tier, 15, shutter, next))).not.toThrow();
          assertSceneFinite(stage, tag);

          const lampUniforms = collectUniformValues(stage.root, LAMP_LEVEL_UNIFORM_KEYS);
          for (const [k, vals] of lampUniforms) {
            for (const v of vals) {
              expect(v, `${tag}:${k}`).toBeGreaterThanOrEqual(0);
              expect(v, `${tag}:${k}`).toBeLessThanOrEqual(1);
            }
          }
          const neonUniforms = collectUniformValues(stage.root, ["neonLevel"]);
          for (const v of neonUniforms.get("neonLevel") ?? []) {
            expect(v, `${tag}:neonLevel`).toBeGreaterThanOrEqual(0);
            expect(v, `${tag}:neonLevel`).toBeLessThanOrEqual(1);
          }

          expect(() => fallback.draw(world, makeFrame(tier, 15, shutter, next))).not.toThrow();
          assertSceneFinite(fallbackStage, `fallback:${tag}`);
        }
      }

      for (const tick of extremeTicks) {
        const tag = `${tier}:tick=${String(tick)}`;
        expect(() => stepRoom(world, makeInputs([], tick), tick, ctx, "all")).not.toThrow();
        assertRoomStateFinite(world, tag);
        expect(() => drawing.draw(world, makeFrame(tier, tick, 0.5, null, Number.isFinite(tick) ? config.seed : Number.NaN))).not.toThrow();
        assertSceneFinite(stage, tag);
        expect(() => fallback.draw(world, makeFrame(tier, tick, 0.5, null, Number.isFinite(tick) ? config.seed : Number.NaN))).not.toThrow();
        assertSceneFinite(fallbackStage, `fallback:${tag}`);
      }

      fallback.dispose();
      drawing.dispose();
    }
  });

  it("verifies 360-degree VR frustum-culling safety (valid finite bounds & zero false culls across all yaw/pitch headings and animated poses) on rough and film", async () => {
    const EXPECTED_MESHES = [
      "room.walls",
      "room.floor",
      "room.door",
      "room.kegs",
      "room.crates",
      "room.shelf",
      "room.fan",
      "room.fan.rotor",
      "room.fan.tassel",
      "room.lamp",
      "room.lamp.inside",
      "room.lamp.bulb",
      "room.lamp-chain",
      "room.beads.strands",
      "room.beads.rail",
      "room.neon-sign",
      "room.neon-sign.tube",
      "room.dartboard",
      "room.radio",
      "room.phone",
      "room.phone.cradle",
      "room.calendar",
      "world.smoke.sheets",
      "world.smoke.threads",
    ] as const;

    const UNCULLED_DYNAMIC_MESHES = new Set([
      "room.beads.strands",
      "world.smoke.sheets",
      "world.smoke.threads",
    ]);

    for (const tier of TIERS) {
      const shapes = await shapesOf(tier);
      const map = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      map.needsUpdate = true;
      const stage = makeStage(tier);
      const ctx = makeCtx();
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(tier), map });
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      const poses: readonly { name: string; setup: () => void }[] = [
        {
          name: "rest",
          setup: () => {
            world.room.lamp.swing = 0;
            world.room.lamp.swingZ = 0;
            world.room.lamp.chainPull = 0;
            world.room.fan.angle = 0;
            world.room.beads.swing = 0;
          },
        },
        {
          name: "animated-extremes",
          setup: () => {
            world.room.lamp.swing = timing.lamp.maxSwing;
            world.room.lamp.swingZ = -timing.lamp.maxSwing;
            world.room.lamp.chainPull = timing.lamp.maxPullM;
            world.room.fan.angle = Math.PI * 1.35;
            world.room.beads.swing = timing.beads.maxSwing;
          },
        },
      ];

      // Build 72 VR camera frustums covering 360° yaw (every 15°) × 3 pitches (-35°, 0°, +45°) from player eye.
      const cam = new THREE.PerspectiveCamera(95, 1.0, 0.05, 30);
      cam.position.set(eye[0], eye[1], eye[2]);
      const frustums: THREE.Frustum[] = [];
      const projScreen = new THREE.Matrix4();
      const target = new THREE.Vector3();
      const pitches = [-35, 0, 45];
      for (let yawDeg = 0; yawDeg < 360; yawDeg += 15) {
        const yaw = THREE.MathUtils.degToRad(yawDeg);
        for (const pitchDeg of pitches) {
          const pitch = THREE.MathUtils.degToRad(pitchDeg);
          const cp = Math.cos(pitch);
          target.set(
            eye[0] + Math.sin(yaw) * cp,
            eye[1] + Math.sin(pitch),
            eye[2] - Math.cos(yaw) * cp,
          );
          cam.lookAt(target);
          cam.updateMatrixWorld(true);
          cam.updateProjectionMatrix();
          projScreen.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
          const fr = new THREE.Frustum();
          fr.setFromProjectionMatrix(projScreen);
          frustums.push(fr);
        }
      }

      for (const pose of poses) {
        pose.setup();
        drawing.draw(world, makeFrame(tier, 42, 0.5));
        stage.root.updateMatrixWorld(true);

        const meshes: THREE.Mesh[] = [];
        stage.root.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.isMesh) meshes.push(m);
        });

        // Confirm every expected named mesh (or merged mesh containing its name) exists
        const allNames = meshes.map((m) => m.name);
        const mergedOnRough = new Set(["room.fan.tassel", "room.phone.cradle"]);
        for (const expected of EXPECTED_MESHES) {
          if (tier === "rough" && mergedOnRough.has(expected)) continue;
          const found = allNames.some((n) => n === expected || n.split("+").includes(expected));
          expect(found, `${tier}:${pose.name}: missing mesh ${expected}`).toBe(true);
        }

        const worldSphere = new THREE.Sphere();
        const vtx = new THREE.Vector3();

        for (const mesh of meshes) {
          const geo = mesh.geometry;
          expect(geo, `${tier}:${pose.name}:${mesh.name}: geometry`).toBeTruthy();

          // Every mesh must have precomputed finite boundingBox & boundingSphere
          expect(geo.boundingBox, `${tier}:${pose.name}:${mesh.name}: boundingBox`).not.toBeNull();
          expect(geo.boundingSphere, `${tier}:${pose.name}:${mesh.name}: boundingSphere`).not.toBeNull();

          const bb = geo.boundingBox as THREE.Box3;
          const bs = geo.boundingSphere as THREE.Sphere;
          for (const c of [bb.min.x, bb.min.y, bb.min.z, bb.max.x, bb.max.y, bb.max.z]) {
            expect(Number.isFinite(c), `${tier}:${pose.name}:${mesh.name}: finite boundingBox`).toBe(true);
          }
          expect(bb.min.x).toBeLessThanOrEqual(bb.max.x);
          expect(bb.min.y).toBeLessThanOrEqual(bb.max.y);
          expect(bb.min.z).toBeLessThanOrEqual(bb.max.z);

          for (const c of [bs.center.x, bs.center.y, bs.center.z, bs.radius]) {
            expect(Number.isFinite(c), `${tier}:${pose.name}:${mesh.name}: finite boundingSphere`).toBe(true);
          }
          expect(bs.radius, `${tier}:${pose.name}:${mesh.name}: positive boundingSphere radius`).toBeGreaterThan(0);

          if (UNCULLED_DYNAMIC_MESHES.has(mesh.name) || (mesh as THREE.InstancedMesh).isInstancedMesh) {
            expect(mesh.frustumCulled, `${tier}:${pose.name}:${mesh.name}: dynamic/instanced mesh must disable frustumCulled`).toBe(false);
            continue;
          }

          if (!mesh.frustumCulled) continue;

          // For every frustum-culled mesh: its world boundingSphere must enclose all its world-space vertices
          worldSphere.copy(bs).applyMatrix4(mesh.matrixWorld);
          const pos = geo.getAttribute("position");
          expect(pos, `${tier}:${pose.name}:${mesh.name}: position attribute`).toBeTruthy();

          const worldVertices: THREE.Vector3[] = [];
          const step = Math.max(1, Math.floor(pos.count / 256));
          const maxRadius = worldSphere.radius + 1e-3;
          for (let i = 0; i < pos.count; i++) {
            vtx.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
            const dist = vtx.distanceTo(worldSphere.center);
            if (dist > maxRadius) {
              throw new Error(
                `${tier}:${pose.name}:${mesh.name}: vertex ${i} outside world boundingSphere (${dist} > ${maxRadius})`,
              );
            }
            if (i % step === 0) worldVertices.push(vtx.clone());
          }

          // Zero false frustum culls across all 72 VR 360-degree headings:
          // whenever any sampled vertex of the mesh is inside the frustum, frustum.intersectsObject(mesh) MUST be true.
          let visibleInAnyHeading = false;
          for (let h = 0; h < frustums.length; h++) {
            const fr = frustums[h];
            let anyVertexInFrustum = false;
            for (const wv of worldVertices) {
              if (fr.containsPoint(wv)) {
                anyVertexInFrustum = true;
                break;
              }
            }
            if (anyVertexInFrustum) {
              visibleInAnyHeading = true;
              expect(
                fr.intersectsObject(mesh),
                `${tier}:${pose.name}:${mesh.name}: FALSE FRUSTUM CULL at heading #${h}`,
              ).toBe(true);
            }
          }
          expect(
            visibleInAnyHeading,
            `${tier}:${pose.name}:${mesh.name}: never intersected any 360-degree VR heading`,
          ).toBe(true);
        }
      }

      drawing.dispose();
    }
  });
});
