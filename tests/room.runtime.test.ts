// Room Pass 11 Runtime Audit: 600-tick runtime animation stress (finite transforms, finite uniforms,
// zero unbounded rotation/phase drift or NaN), lamp-dimming cycle (1 -> 0 -> 1 & rapid toggles),
// two-run bit-exact determinism over 600 ticks, and zero resource growth across 3 build->step->dispose
// cycles on both film and rough tiers.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type World } from "../src/core/world";
import { PRESS, fanTurnTicks, initRoom, stepRoom } from "../src/scenes/room";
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
const STRESS_TICKS = 600;
const TAU = Math.PI * 2;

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
  head: { p: [0, 1.2, 0.5], q: [0, 0, 0, 1] },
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
): FrameInfo => ({
  tick,
  shutter,
  next,
  frame: tick,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const LAMP_LEVEL_UNIFORM_KEYS = [
  "lampLevel",
  "uLampLevel",
  "uFanLampLevel",
  "uCradleLampLevel",
  "uRailLampLevel",
] as const;

const assertAllTransformsFinite = (root: THREE.Object3D, label: string): void => {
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
    const inst = obj as THREE.InstancedMesh;
    if (inst.isInstancedMesh && inst.instanceMatrix) {
      const arr = inst.instanceMatrix.array;
      for (let i = 0; i < arr.length; i++) {
        if (!Number.isFinite(arr[i])) throw new Error(`${label}:${obj.name}: non-finite instanceMatrix[${i}]`);
      }
    }
  });
};

const isUniformValueFinite = (val: unknown): boolean => {
  if (typeof val === "number") return Number.isFinite(val);
  if (val instanceof THREE.Vector2) return Number.isFinite(val.x) && Number.isFinite(val.y);
  if (val instanceof THREE.Vector3) return Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z);
  if (val instanceof THREE.Vector4) {
    return Number.isFinite(val.x) && Number.isFinite(val.y) && Number.isFinite(val.z) && Number.isFinite(val.w);
  }
  if (val instanceof THREE.Color) return Number.isFinite(val.r) && Number.isFinite(val.g) && Number.isFinite(val.b);
  if (val instanceof THREE.Matrix3 || val instanceof THREE.Matrix4) {
    for (let i = 0; i < val.elements.length; i++) if (!Number.isFinite(val.elements[i])) return false;
    return true;
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) if (!isUniformValueFinite(val[i])) return false;
    return true;
  }
  return true;
};

const assertAllUniformsAndLightsFinite = (stage: Stage, label: string): void => {
  const seenMats = new Set<THREE.Material>();
  stage.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (let i = 0; i < mats.length; i++) {
      const mat = mats[i];
      if (seenMats.has(mat)) continue;
      seenMats.add(mat);
      const colored = mat as THREE.MeshBasicMaterial;
      if (colored.color && !isUniformValueFinite(colored.color)) {
        throw new Error(`${label}:${mesh.name}.color: non-finite Color`);
      }
      const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (u) {
        for (const k in u) {
          const entry = u[k];
          if (entry && "value" in entry && !isUniformValueFinite(entry.value)) {
            throw new Error(`${label}:${mesh.name}.${k}: non-finite uniform value`);
          }
        }
      }
    }
  });
  stage.scene.traverse((obj) => {
    const light = obj as THREE.Light;
    if (!light.isLight) return;
    if (!Number.isFinite(light.intensity) || light.intensity < 0) {
      throw new Error(`${label}: invalid intensity ${light.intensity} on ${light.name}`);
    }
    if (!isUniformValueFinite(light.position)) {
      throw new Error(`${label}:${light.name}.position: non-finite Vector3`);
    }
  });
};

const collectPassiveLampUniforms = (root: THREE.Object3D): Map<string, number> => {
  const result = new Map<string, number>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    for (const mat of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (!u) continue;
      for (const key of LAMP_LEVEL_UNIFORM_KEYS) {
        if (key in u && typeof u[key].value === "number") {
          result.set(`${mesh.name}.${key}`, u[key].value as number);
        }
      }
    }
  });
  return result;
};

const serializeUniform = (val: unknown): number[] | null => {
  if (typeof val === "number") return [val];
  if (val instanceof THREE.Vector2) return [val.x, val.y];
  if (val instanceof THREE.Vector3) return [val.x, val.y, val.z];
  if (val instanceof THREE.Vector4) return [val.x, val.y, val.z, val.w];
  if (val instanceof THREE.Color) return [val.r, val.g, val.b];
  return null;
};

interface RuntimeSnapshot {
  room: string;
  transforms: Record<string, number[]>;
  instanced: Record<string, number[]>;
  uniforms: Record<string, number[]>;
  lights: Record<string, { intensity: number; pos: number[]; castShadow: boolean }>;
}

const snapshotRuntime = (world: Readonly<World>, stage: Stage): RuntimeSnapshot => {
  const transforms: Record<string, number[]> = {};
  const instanced: Record<string, number[]> = {};
  const uniforms: Record<string, number[]> = {};
  const lights: Record<string, { intensity: number; pos: number[]; castShadow: boolean }> = {};

  stage.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    transforms[mesh.name] = [
      mesh.position.x,
      mesh.position.y,
      mesh.position.z,
      mesh.rotation.x,
      mesh.rotation.y,
      mesh.rotation.z,
      mesh.scale.x,
      mesh.scale.y,
      mesh.scale.z,
    ];
    const inst = obj as THREE.InstancedMesh;
    if (inst.isInstancedMesh && inst.instanceMatrix) {
      instanced[mesh.name] = Array.from(inst.instanceMatrix.array);
    }
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    mats.forEach((mat, idx) => {
      const prefix = mats.length > 1 ? `${mesh.name}[${idx}]` : mesh.name;
      const colored = mat as THREE.MeshBasicMaterial;
      if (colored.color) uniforms[`${prefix}.color`] = [colored.color.r, colored.color.g, colored.color.b];
      const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (u) {
        for (const key of Object.keys(u).sort()) {
          const serialized = serializeUniform(u[key]?.value);
          if (serialized) uniforms[`${prefix}.${key}`] = serialized;
        }
      }
    });
  });

  stage.scene.traverse((obj) => {
    const light = obj as THREE.Light;
    if (!light.isLight) return;
    lights[light.name] = {
      intensity: light.intensity,
      pos: [light.position.x, light.position.y, light.position.z],
      castShadow: light.castShadow,
    };
  });

  return {
    room: JSON.stringify(world.room),
    transforms,
    instanced,
    uniforms,
    lights,
  };
};

const expectBitExactSnapshots = (a: RuntimeSnapshot, b: RuntimeSnapshot, label: string): void => {
  expect(a.room, `${label}: world.room mismatch`).toBe(b.room);
  expect(Object.keys(a.transforms).sort()).toEqual(Object.keys(b.transforms).sort());
  for (const key of Object.keys(a.transforms)) {
    const va = a.transforms[key];
    const vb = b.transforms[key];
    expect(va.length, `${label}: transform length ${key}`).toBe(vb.length);
    for (let i = 0; i < va.length; i++) {
      expect(Object.is(va[i], vb[i]), `${label}: transform ${key}[${i}] (${va[i]} vs ${vb[i]})`).toBe(true);
    }
  }
  expect(Object.keys(a.instanced).sort()).toEqual(Object.keys(b.instanced).sort());
  for (const key of Object.keys(a.instanced)) {
    const va = a.instanced[key];
    const vb = b.instanced[key];
    expect(va.length).toBe(vb.length);
    for (let i = 0; i < va.length; i++) {
      expect(Object.is(va[i], vb[i]), `${label}: instanced ${key}[${i}]`).toBe(true);
    }
  }
  expect(Object.keys(a.uniforms).sort()).toEqual(Object.keys(b.uniforms).sort());
  for (const key of Object.keys(a.uniforms)) {
    const va = a.uniforms[key];
    const vb = b.uniforms[key];
    expect(va.length).toBe(vb.length);
    for (let i = 0; i < va.length; i++) {
      expect(Object.is(va[i], vb[i]), `${label}: uniform ${key}[${i}] (${va[i]} vs ${vb[i]})`).toBe(true);
    }
  }
  expect(Object.keys(a.lights).sort()).toEqual(Object.keys(b.lights).sort());
  for (const key of Object.keys(a.lights)) {
    const la = a.lights[key];
    const lb = b.lights[key];
    expect(Object.is(la.intensity, lb.intensity), `${label}: light ${key}.intensity`).toBe(true);
    expect(la.castShadow, `${label}: light ${key}.castShadow`).toBe(lb.castShadow);
    for (let i = 0; i < 3; i++) {
      expect(Object.is(la.pos[i], lb.pos[i]), `${label}: light ${key}.pos[${i}]`).toBe(true);
    }
  }
};

describe("room runtime animation, lamp-dimming, determinism & cycle stress audit (Pass 11)", () => {
  it("keeps all transforms, uniforms, fan phase/rotation, neon flicker, and smoke drift finite and bounded over 600 ticks on rough and film", async () => {
    for (const set of TIERS) {
      const stage = makeStage(set);
      const ctx = makeCtx();
      const hz = ctx.clock.tickHz;
      const turnTicks = fanTurnTicks(hz);
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      // Ensure neon flicker is exercised well within the 600-tick window.
      world.room.neon.nextFlickerAt = 40;

      const shapes = await shapesOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(set), map: lightMap });

      const rotor = stage.root.getObjectByName("room.fan.rotor") as THREE.Mesh;
      const smokeSheets = stage.root.getObjectByName("world.smoke.sheets") as THREE.Mesh;
      const smokeThreads = stage.root.getObjectByName("world.smoke.threads") as THREE.Mesh;
      expect(rotor).toBeDefined();
      expect(smokeSheets).toBeDefined();
      expect(smokeThreads).toBeDefined();

      const sheetTime = (smokeSheets.material as unknown as { uniforms: { uTime: { value: THREE.Vector4 } } }).uniforms.uTime.value;
      const threadWave = (smokeThreads.material as unknown as { uniforms: { uWave: { value: THREE.Vector4 } } }).uniforms.uWave.value;

      let sawNeonFlicker = false;
      let prevSheetDrift = -1;
      let prevThreadRise = -1;

      for (let tick = 0; tick < STRESS_TICKS; tick++) {
        const presses: string[] = [];
        if (tick === 20) presses.push(PRESS.knock);
        if (tick === 25) presses.push(PRESS.beads);
        if (tick === 180) presses.push(PRESS.chain); // dim
        if (tick === 340) presses.push(PRESS.chain); // brighten

        stepRoom(world, makeInputs(presses), tick, ctx, "all");
        const shutter = (tick % 4) * 0.25;
        drawing.draw(world, makeFrame(set, tick, shutter, null));

        // Fan phase & rotation must wrap cleanly without unbounded drift.
        if (world.room.fan.phase < 0 || world.room.fan.phase >= turnTicks) {
          throw new Error(`${set}@tick${tick}: fan.phase out of range: ${world.room.fan.phase}`);
        }
        if (world.room.fan.angle < 0 || world.room.fan.angle >= TAU) {
          throw new Error(`${set}@tick${tick}: fan.angle out of range: ${world.room.fan.angle}`);
        }
        if (rotor.rotation.y < 0 || rotor.rotation.y >= TAU + TAU / turnTicks + 1e-6) {
          throw new Error(`${set}@tick${tick}: rotor.rotation.y drifted: ${rotor.rotation.y}`);
        }

        // Lamp & neon levels stay bounded in [0, 1].
        if (world.room.lamp.level < 0 || world.room.lamp.level > 1 || !Number.isFinite(world.room.lamp.level)) {
          throw new Error(`${set}@tick${tick}: lamp.level out of [0,1]: ${world.room.lamp.level}`);
        }
        if (world.room.neon.level < 0 || world.room.neon.level > 1 || !Number.isFinite(world.room.neon.level)) {
          throw new Error(`${set}@tick${tick}: neon.level out of [0,1]: ${world.room.neon.level}`);
        }
        if (world.room.neon.level < 1) sawNeonFlicker = true;

        // Smoke drift advances monotonically and remains finite.
        if (!Number.isFinite(sheetTime.x) || sheetTime.x < prevSheetDrift) {
          throw new Error(`${set}@tick${tick}: smoke sheet drift regressed or non-finite: ${sheetTime.x}`);
        }
        if (!Number.isFinite(sheetTime.y)) {
          throw new Error(`${set}@tick${tick}: smoke sheet turn non-finite: ${sheetTime.y}`);
        }
        if (!Number.isFinite(threadWave.y) || threadWave.y < prevThreadRise) {
          throw new Error(`${set}@tick${tick}: smoke thread rise regressed or non-finite: ${threadWave.y}`);
        }
        prevSheetDrift = sheetTime.x;
        prevThreadRise = threadWave.y;

        // Full transform, uniform, and light finiteness check on every tick.
        assertAllTransformsFinite(stage.root, `${set}@tick${tick}`);
        assertAllUniformsAndLightsFinite(stage, `${set}@tick${tick}`);
      }

      expect(world.room.fan.turns, `${set}: fan completed multiple full turns`).toBeGreaterThan(0);
      expect(sawNeonFlicker, `${set}: neon flicker exercised during 600 ticks`).toBe(true);
      expect(prevSheetDrift, `${set}: smoke sheet drifted`).toBeGreaterThan(0);
      expect(prevThreadRise, `${set}: smoke thread rose`).toBeGreaterThan(0);

      // Stopped fan must not jitter across intra-tick shutter interpolation.
      world.room.fan.on = false;
      const stoppedAngle = world.room.fan.angle;
      drawing.draw(world, makeFrame(set, STRESS_TICKS, 0, world));
      const rotAt0 = rotor.rotation.y;
      drawing.draw(world, makeFrame(set, STRESS_TICKS, 0.75, world));
      expect(rotAt0).toBe(stoppedAngle);
      expect(rotor.rotation.y).toBe(stoppedAngle);

      drawing.dispose();
    }
  }, 15_000);

  it("zeroes all passive lamp-level uniforms at lampLevel=0, restores them identically at lampLevel=1, and survives rapid chain toggles on rough and film", async () => {
    const requiredPassiveKeys = [
      "room.walls.lampLevel",
      "room.floor.lampLevel",
      "room.door.lampLevel",
      "room.kegs.lampLevel",
      "room.crates.lampLevel",
      "room.shelf.lampLevel",
      "room.fan.uFanLampLevel",
      "room.fan.rotor.uFanLampLevel",
      "room.fan.tassel.uFanLampLevel",
      "room.lamp.uLampLevel",
      "room.phone.lampLevel",
      "room.phone.cradle.uCradleLampLevel",
      "room.beads.rail.uRailLampLevel",
      "room.beads.strands.lampLevel",
      "room.calendar.lampLevel",
      "room.radio.lampLevel",
      "room.dartboard.lampLevel",
      "room.neon-sign.lampLevel",
    ];

    for (const set of TIERS) {
      const stage = makeStage(set);
      const ctx = makeCtx();
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      const shapes = await shapesOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(set), map: lightMap });

      const smokeSheets = stage.root.getObjectByName("world.smoke.sheets") as THREE.Mesh;
      const smokeULamp = (smokeSheets.material as unknown as { uniforms: { uLamp: { value: THREE.Color } } }).uniforms.uLamp.value;

      // Baseline at lampLevel = 1.
      drawing.draw(world, makeFrame(set, 0, 0, null));
      const initialUniforms = collectPassiveLampUniforms(stage.root);
      const mergedBakedMeshName =
        "room.door+room.kegs+room.crates+room.neon-sign+room.dartboard+room.radio+room.phone+room.calendar";
      const expectedKeys = [
        "room.walls.lampLevel",
        "room.floor.lampLevel",
        `${mergedBakedMeshName}.lampLevel`,
        "room.shelf.lampLevel",
        "room.fan+room.beads.rail.uLampLevel",
        "room.fan.rotor.uFanLampLevel",
        ...(set === "film" ? ["room.fan.tassel.uFanLampLevel", "room.phone.cradle.uCradleLampLevel"] : []),
        "room.lamp.uLampLevel",
        "room.beads.strands.lampLevel",
      ];
      for (const key of expectedKeys) {
        expect(initialUniforms.has(key), `${set}: missing passive uniform ${key}`).toBe(true);
        expect(initialUniforms.get(key), `${set}: initial ${key}`).toBe(1);
      }
      const initialSmokeLamp = [smokeULamp.r, smokeULamp.g, smokeULamp.b];
      expect(initialSmokeLamp.some((c) => c > 0)).toBe(true);

      // Pull chain -> dim from 1 to 0.
      let tick = 1;
      stepRoom(world, makeInputs([PRESS.chain]), tick++, ctx, "all");
      expect(world.room.lamp.on).toBe(false);
      let prevLevel = world.room.lamp.level;
      expect(prevLevel).toBeLessThan(1);
      expect(prevLevel).toBeGreaterThan(0);

      while (world.room.lamp.level > 0 && tick < 400) {
        stepRoom(world, makeInputs(), tick++, ctx, "all");
        expect(world.room.lamp.level).toBeLessThanOrEqual(prevLevel);
        prevLevel = world.room.lamp.level;
      }
      expect(world.room.lamp.level).toBe(0);

      // Draw at lampLevel = 0 and verify strict zeroing across all passive uniforms, smoke, and live lamp lights.
      drawing.draw(world, makeFrame(set, tick, 0, null));
      const darkUniforms = collectPassiveLampUniforms(stage.root);
      for (const [key, val] of darkUniforms) {
        expect(val, `${set}: ${key} at lampLevel=0`).toBe(0);
      }
      expect(smokeULamp.r).toBe(0);
      expect(smokeULamp.g).toBe(0);
      expect(smokeULamp.b).toBe(0);
      stage.scene.traverse((obj) => {
        const l = obj as THREE.Light;
        if (!l.isLight) return;
        if (l.name.includes("lamp") || l.name.includes("man-")) {
          expect(l.intensity, `${set}: ${l.name} intensity at lampLevel=0`).toBe(0);
          if (l.name === "world.light.lamp") expect(l.castShadow).toBe(false);
        }
      });

      // Pull chain again -> brighten from 0 back to 1.
      stepRoom(world, makeInputs([PRESS.chain]), tick++, ctx, "all");
      expect(world.room.lamp.on).toBe(true);
      prevLevel = world.room.lamp.level;
      while (world.room.lamp.level < 1 && tick < 800) {
        stepRoom(world, makeInputs(), tick++, ctx, "all");
        expect(world.room.lamp.level).toBeGreaterThanOrEqual(prevLevel);
        prevLevel = world.room.lamp.level;
      }
      expect(world.room.lamp.level).toBe(1);

      // Draw at restored lampLevel = 1 and verify identical restoration.
      drawing.draw(world, makeFrame(set, tick, 0, null));
      const restoredUniforms = collectPassiveLampUniforms(stage.root);
      expect(restoredUniforms.size).toBe(initialUniforms.size);
      for (const [key, initVal] of initialUniforms) {
        expect(Object.is(restoredUniforms.get(key), initVal), `${set}: restored ${key}`).toBe(true);
      }
      expect([smokeULamp.r, smokeULamp.g, smokeULamp.b]).toEqual(initialSmokeLamp);

      // Rapid toggles stress: toggle every 3 ticks for 60 ticks, plus consecutive-tick toggles.
      for (let i = 0; i < 60; i++) {
        const presses = i % 3 === 0 || (i >= 40 && i <= 45) ? [PRESS.chain] : [];
        stepRoom(world, makeInputs(presses), tick++, ctx, "all");
        drawing.draw(world, makeFrame(set, tick, (i % 5) * 0.2, null));
        expect(world.room.lamp.level).toBeGreaterThanOrEqual(0);
        expect(world.room.lamp.level).toBeLessThanOrEqual(1);
        assertAllTransformsFinite(stage.root, `${set}:rapid@${i}`);
        assertAllUniformsAndLightsFinite(stage, `${set}:rapid@${i}`);
      }

      // Ensure lamp settles cleanly back to 1 after rapid toggles (advance past lamp.chain cooldown first).
      for (let w = 0; w < 10; w++) stepRoom(world, makeInputs(), tick++, ctx, "all");
      if (!world.room.lamp.on) stepRoom(world, makeInputs([PRESS.chain]), tick++, ctx, "all");
      for (let i = 0; i < 300 && world.room.lamp.level < 1; i++) {
        stepRoom(world, makeInputs(), tick++, ctx, "all");
      }
      expect(world.room.lamp.level).toBe(1);
      drawing.draw(world, makeFrame(set, tick, 0, null));
      for (const [key, initVal] of initialUniforms) {
        expect(Object.is(collectPassiveLampUniforms(stage.root).get(key), initVal), `${set}: post-rapid ${key}`).toBe(true);
      }

      drawing.dispose();
    }
  });

  it("produces bit-exact identical state, transforms, uniforms, and lights across two independent 600-tick runs on rough and film", async () => {
    const checkpoints = new Set([0, 100, 200, 300, 450, STRESS_TICKS - 1]);

    const runOnce = async (set: ShapeSet): Promise<Map<number, RuntimeSnapshot>> => {
      const stage = makeStage(set);
      const ctx = makeCtx(config.seed);
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);
      world.room.neon.nextFlickerAt = 55;

      const shapes = await shapesOf(set);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(set), map: lightMap });

      const snaps = new Map<number, RuntimeSnapshot>();
      for (let tick = 0; tick < STRESS_TICKS; tick++) {
        const presses: string[] = [];
        if (tick === 15) presses.push(PRESS.knock);
        if (tick === 30) presses.push(PRESS.beads);
        if (tick === 120) presses.push(PRESS.chain);
        if (tick === 260) presses.push(PRESS.chain);
        if (tick === 400) presses.push(PRESS.knock, PRESS.beads);

        stepRoom(world, makeInputs(presses), tick, ctx, "all");
        const shutter = (tick % 4) * 0.25;
        drawing.draw(world, makeFrame(set, tick, shutter, null));
        if (checkpoints.has(tick)) snaps.set(tick, snapshotRuntime(world, stage));
      }

      drawing.dispose();
      return snaps;
    };

    for (const set of TIERS) {
      const runA = await runOnce(set);
      const runB = await runOnce(set);
      for (const tick of checkpoints) {
        expectBitExactSnapshots(
          runA.get(tick) as RuntimeSnapshot,
          runB.get(tick) as RuntimeSnapshot,
          `${set}@tick${tick}`,
        );
      }
    }
  });

  it("shows zero memory/resource growth across 3 full build -> step -> dispose cycles on rough and film", async () => {
    for (const set of TIERS) {
      const stage = makeStage(set);
      const cycleCounts: { meshes: number; geometries: number; materials: number; textures: number; lights: number }[] = [];

      for (let cycle = 0; cycle < 3; cycle++) {
        const ctx = makeCtx(config.seed + cycle);
        const world = emptyWorld(config, config.seed + cycle);
        initRoom(world, ctx);

        const shapes = await shapesOf(set);
        const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
        const drawing = buildRoomShapes(stage, ctx, shapes, { record: recordOf(set), map: lightMap });

        for (let tick = 0; tick < 60; tick++) {
          const presses = tick === 10 ? [PRESS.chain] : tick === 35 ? [PRESS.chain, PRESS.knock] : [];
          stepRoom(world, makeInputs(presses), tick, ctx, "all");
          drawing.draw(world, makeFrame(set, tick, 0.25, null));
        }

        const geometries = new Set<THREE.BufferGeometry>();
        const materials = new Set<THREE.Material>();
        const textures = new Set<THREE.Texture>([lightMap]);
        let meshes = 0;
        stage.root.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh) return;
          meshes += 1;
          if (mesh.geometry) geometries.add(mesh.geometry);
          if (mesh.material) {
            for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
              materials.add(m);
              const u = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
              if (u) {
                for (const [k, entry] of Object.entries(u)) {
                  if (k === "uLabelTex" || k === "uCalTex") {
                    const tex = entry?.value as THREE.Texture | undefined;
                    if (tex && tex.isTexture) textures.add(tex);
                  }
                }
              }
            }
          }
        });
        for (const srcMesh of shapes.meshes.values()) {
          if (srcMesh.geometry) geometries.add(srcMesh.geometry);
          if (srcMesh.material) {
            for (const m of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) materials.add(m);
          }
        }
        const lights: THREE.Light[] = [];
        stage.scene.traverse((obj) => {
          if ((obj as THREE.Light).isLight) lights.push(obj as THREE.Light);
        });

        cycleCounts.push({
          meshes,
          geometries: geometries.size,
          materials: materials.size,
          textures: textures.size,
          lights: lights.length,
        });

        const disposedGeos = new Set<THREE.BufferGeometry>();
        const disposedMats = new Set<THREE.Material>();
        const disposedTexs = new Set<THREE.Texture>();
        for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
        for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));
        for (const t of textures) t.addEventListener("dispose", () => disposedTexs.add(t));

        drawing.dispose();

        expect(disposedGeos.size, `${set} cycle ${cycle}: all geometries disposed`).toBe(geometries.size);
        expect(disposedMats.size, `${set} cycle ${cycle}: all materials disposed`).toBe(materials.size);
        expect(disposedTexs.size, `${set} cycle ${cycle}: all textures disposed`).toBe(textures.size);
        expect(stage.root.children.length, `${set} cycle ${cycle}: stage.root emptied`).toBe(0);
        expect(stage.scene.children.length, `${set} cycle ${cycle}: stage.scene emptied`).toBe(0);
      }

      // Counts across cycles 0, 1, and 2 must be identical (zero resource growth).
      expect(cycleCounts[1]).toEqual(cycleCounts[0]);
      expect(cycleCounts[2]).toEqual(cycleCounts[0]);
    }

    // Also verify 3 full build -> step -> dispose cycles for the blockout fallback (buildRoom).
    const blockoutStage = makeStage("rough");
    const blockoutCounts: { geometries: number; materials: number }[] = [];
    for (let cycle = 0; cycle < 3; cycle++) {
      const ctx = makeCtx(config.seed + cycle);
      const world = emptyWorld(config, config.seed + cycle);
      initRoom(world, ctx);
      const drawing = buildRoom(blockoutStage, ctx);
      for (let tick = 0; tick < 60; tick++) {
        stepRoom(world, makeInputs(tick === 15 ? [PRESS.chain] : []), tick, ctx, "all");
        drawing.draw(world, makeFrame("rough", tick, 0.5, null));
      }
      const geos = new Set<THREE.BufferGeometry>();
      const mats = new Set<THREE.Material>();
      blockoutStage.root.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geos.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) mats.add(m);
        }
      });
      blockoutCounts.push({ geometries: geos.size, materials: mats.size });
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      for (const g of geos) g.addEventListener("dispose", () => disposedGeos.add(g));
      for (const m of mats) m.addEventListener("dispose", () => disposedMats.add(m));
      drawing.dispose();
      expect(disposedGeos.size).toBe(geos.size);
      expect(disposedMats.size).toBe(mats.size);
      expect(blockoutStage.root.children.length).toBe(0);
    }
    expect(blockoutCounts[1]).toEqual(blockoutCounts[0]);
    expect(blockoutCounts[2]).toEqual(blockoutCounts[0]);
  });
});
