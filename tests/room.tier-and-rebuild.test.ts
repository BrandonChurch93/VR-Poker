// Room Pass 15 Audit: film <-> rough tier-switch rebuild idempotency, scene-graph cleanup,
// zero-leak GPU resource disposal, spatial anchor / soundPlace() parity, and lampLevel (0 / 0.5 / 1)
// material & light uniform response parity across 4 consecutive rebuilds (film -> rough -> film -> rough).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type Vec3, type World } from "../src/core/world";
import {
  PRESS,
  RADIO_KEY,
  RADIO_SOURCE,
  SOUND,
  beads,
  disposeRoom,
  door,
  initRoom,
  lamp,
  lampPlaces,
  places,
  soundPlace,
  stepRoom,
  system,
} from "../src/scenes/room";
import { buildRoom, type RoomDrawing } from "../src/scenes/room/build";
import {
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";

const TIER_SEQUENCE: readonly ShapeSet[] = ["film", "rough", "film", "rough"];
const LAMP_LEVELS = [0, 0.5, 1] as const;

const LAMP_LEVEL_UNIFORM_KEYS = [
  "lampLevel",
  "uLampLevel",
  "uFanLampLevel",
  "uCradleLampLevel",
  "uRailLampLevel",
] as const;

const SOUND_IDS = [
  SOUND.roomTone,
  SOUND.fanBed,
  SOUND.fanTick,
  SOUND.neonBed,
  SOUND.neonFlicker,
  SOUND.streetBed,
  SOUND.streetCar,
  SOUND.streetHorn,
  SOUND.streetSiren,
  SOUND.radioBed,
  SOUND.lampChain,
  SOUND.lampSwing,
  SOUND.beadsClick,
  RADIO_KEY,
  RADIO_SOURCE,
] as const;

const at = (file: string) => resolve(__dirname, "../public", file);
const recordOf = (set: ShapeSet) => JSON.parse(readFileSync(at(lightRecordFile(set)), "utf8")) as LightRecord;
const shapesOf = async (set: ShapeSet) => {
  const bytes = readFileSync(at(shapeFile(set)));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};

/** Builds a stage with stage.root mounted inside stage.scene, matching src/capture/gamescene.ts. */
const makeStage = (tier: Stage["tier"], existing?: { scene: THREE.Scene; root: THREE.Group; camera: THREE.PerspectiveCamera }): Stage => {
  const scene = existing?.scene ?? new THREE.Scene();
  const root = existing?.root ?? new THREE.Group();
  if (!existing) {
    root.name = "the game";
    scene.add(root);
  }
  const camera = existing?.camera ?? new THREE.PerspectiveCamera();
  return {
    root,
    scene,
    camera,
    tier,
    standIn: (id, object) => markStandIn(id, object),
  };
};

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

const makeFrame = (tier: Stage["tier"], tick: number, shutter = 0, next: Readonly<World> | null = null): FrameInfo => ({
  tick,
  shutter,
  next,
  frame: tick,
  seed: config.seed,
  tier,
  diagnostic: "none",
  captions: false,
});

const makeAnimatedWorld = (ticks = 45): World => {
  const ctx = makeCtx();
  const world = emptyWorld(config, config.seed);
  initRoom(world, ctx);
  for (let t = 0; t < ticks; t++) {
    const presses: string[] = [];
    if (t === 5) presses.push(PRESS.knock);
    if (t === 10) presses.push(PRESS.beads);
    if (t === 20) presses.push(PRESS.chain);
    stepRoom(world, makeInputs(presses, t), t, ctx, "seen");
  }
  return world;
};

interface BoundsSnapshot {
  center: Vec3;
  size: Vec3;
}

const worldBoundsOf = (obj: THREE.Object3D): BoundsSnapshot => {
  obj.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(obj);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  return {
    center: [center.x, center.y, center.z],
    size: [size.x, size.y, size.z],
  };
};

const worldPosOf = (obj: THREE.Object3D): Vec3 => {
  obj.updateWorldMatrix(true, true);
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  return [v.x, v.y, v.z];
};

const findNamed = (root: THREE.Object3D, name: string): THREE.Object3D => {
  const found = root.getObjectByName(name);
  if (!found) throw new Error(`missing scene object "${name}"`);
  return found;
};

const findMeshNamed = (root: THREE.Object3D, name: string): THREE.Mesh => {
  let found: THREE.Mesh | null = null;
  root.traverse((obj) => {
    if (!found && (obj as THREE.Mesh).isMesh && obj.name === name) found = obj as THREE.Mesh;
  });
  if (!found) throw new Error(`missing scene mesh "${name}"`);
  return found;
};

interface AnchorSnapshot {
  lampPivot: Vec3;
  lampBulbCenter: Vec3;
  lampChainPos: Vec3;
  lampPlaces: ReturnType<typeof lampPlaces>;
  beadsRailPos: Vec3;
  beadsStrandCount: number;
  beadsStrandOrigins: Vec3[];
  fanRotorPos: Vec3;
  fanRotorScale: Vec3;
  fanTasselPos: Vec3;
  fanRodBounds: BoundsSnapshot;
  radioBounds: BoundsSnapshot;
  neonSignBounds: BoundsSnapshot;
  neonTubeBounds: BoundsSnapshot;
  doorBounds: BoundsSnapshot;
  phoneBounds: BoundsSnapshot;
  phoneCradlePos: Vec3;
  dartboardBounds: BoundsSnapshot;
  soundPlaces: Record<string, Vec3 | null | undefined>;
}

const snapshotAnchors = (drawing: RoomDrawing, world: Readonly<World>): AnchorSnapshot => {
  const lampSwinging = findNamed(drawing.parts["room.lamp"], "room.lamp.swinging");
  const findAnyMesh = (name: string): THREE.Mesh => {
    let found: THREE.Mesh | null = null;
    for (const part of Object.values(drawing.parts)) {
      part.traverse((obj) => {
        if (!found && (obj as THREE.Mesh).isMesh && (obj.name === name || obj.name.split("+").includes(name))) {
          found = obj as THREE.Mesh;
        }
      });
    }
    if (!found) throw new Error(`missing scene mesh "${name}"`);
    return found;
  };
  const lampBulb = findAnyMesh("room.lamp.bulb");
  const lampChain = findMeshNamed(drawing.parts["room.lamp-chain"], "room.lamp-chain");
  const beadsRail = findAnyMesh("room.beads.rail");
  const beadsCurtain = findMeshNamed(drawing.parts["room.beads"], "room.beads.strands") as THREE.InstancedMesh;
  const fanRotor = findMeshNamed(drawing.parts["room.fan"], "room.fan.rotor");
  const fanRod = findAnyMesh("room.fan");
  let fanTassel: THREE.Mesh | null = null;
  drawing.parts["room.fan"].traverse((obj) => {
    if (!fanTassel && (obj as THREE.Mesh).isMesh && obj.name === "room.fan.tassel") fanTassel = obj as THREE.Mesh;
  });
  const radio = findAnyMesh("room.radio");
  const neonSign = findAnyMesh("room.neon-sign");
  const neonTube = findMeshNamed(drawing.parts["room.neon-sign"], "room.neon-sign.tube");
  const doorMesh = findAnyMesh("room.door");
  const phoneMesh = findAnyMesh("room.phone");
  let phoneCradle: THREE.Mesh | null = null;
  drawing.parts["room.phone"].traverse((obj) => {
    if (!phoneCradle && (obj as THREE.Mesh).isMesh && obj.name === "room.phone.cradle") phoneCradle = obj as THREE.Mesh;
  });
  const dartboard = findAnyMesh("room.dartboard");

  const mat4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const beadsStrandOrigins: Vec3[] = [];
  for (let i = 0; i < beadsCurtain.count; i++) {
    beadsCurtain.getMatrixAt(i, mat4);
    pos.setFromMatrixPosition(mat4);
    beadsStrandOrigins.push([pos.x, pos.y, pos.z]);
  }

  const soundPlaces: Record<string, Vec3 | null | undefined> = {};
  for (const id of SOUND_IDS) {
    soundPlaces[id] = soundPlace(id, world.room);
  }

  const subBoundsOf = (mesh: THREE.Mesh, attr: string, match: (v: number) => boolean): BoundsSnapshot => {
    const tag = mesh.geometry.getAttribute(attr) as THREE.BufferAttribute | undefined;
    if (!tag) return worldBoundsOf(mesh);
    mesh.updateWorldMatrix(true, false);
    const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    const bb = new THREE.Box3();
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      if (!match(tag.getX(i))) continue;
      v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      bb.expandByPoint(v);
    }
    const c = bb.getCenter(new THREE.Vector3());
    const s = bb.getSize(new THREE.Vector3());
    return {
      center: [c.x, c.y, c.z],
      size: [s.x, s.y, s.z],
    };
  };

  return {
    lampPivot: worldPosOf(lampSwinging),
    lampBulbCenter: subBoundsOf(lampBulb, "aLampPart", (v) => v > 0.5).center,
    lampChainPos: worldPosOf(lampChain),
    lampPlaces: lampPlaces(world.room),
    beadsRailPos: worldPosOf(beadsRail),
    beadsStrandCount: beadsCurtain.count,
    beadsStrandOrigins,
    fanRotorPos: worldPosOf(fanRotor),
    fanRotorScale: [fanRotor.scale.x, fanRotor.scale.y, fanRotor.scale.z],
    fanTasselPos: worldPosOf(fanTassel ?? fanRod),
    fanRodBounds: subBoundsOf(fanRod, "aStaticPart", (v) => v < 1.5),
    radioBounds: subBoundsOf(radio, "aRoomProp", (v) => Math.round(v) === 0),
    neonSignBounds: subBoundsOf(neonSign, "aRoomProp", (v) => Math.round(v) === 3),
    neonTubeBounds: worldBoundsOf(neonTube),
    doorBounds: subBoundsOf(doorMesh, "aRoomProp", (v) => Math.round(v) === 4),
    phoneBounds: subBoundsOf(phoneMesh, "aRoomProp", (v) => Math.round(v) === 7),
    phoneCradlePos: phoneCradle ? worldPosOf(phoneCradle) : worldPosOf(phoneMesh),
    dartboardBounds: subBoundsOf(dartboard, "aRoomProp", (v) => Math.round(v) === 2),
    soundPlaces,
  };
};

interface LightSnapshot {
  intensity: number;
  castShadow: boolean;
  position: Vec3;
  targetPosition?: Vec3;
}

interface LightingResponseSnapshot {
  uniformValues: Record<string, number[]>;
  bulbColor: Vec3;
  tubeColor: Vec3;
  smokeSheets: { lamp: Vec3; neon: Vec3; fill: Vec3 };
  smokeThreads: { lamp: Vec3; neon: Vec3; fill: Vec3 };
  lights: Record<string, LightSnapshot>;
}

const snapshotLightingResponse = (stage: Stage, drawing: RoomDrawing): LightingResponseSnapshot => {
  const uniformValues: Record<string, number[]> = {};
  for (const key of LAMP_LEVEL_UNIFORM_KEYS) uniformValues[key] = [];

  const seenMats = new Set<THREE.Material>();
  stage.root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (seenMats.has(m)) continue;
      seenMats.add(m);
      const u = (m as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (!u) continue;
      for (const key of LAMP_LEVEL_UNIFORM_KEYS) {
        const entry = u[key];
        if (entry && typeof entry.value === "number") {
          uniformValues[key].push(entry.value);
        }
      }
    }
  });

  const bulbMesh = (drawing.parts["room.lamp"].getObjectByName("room.lamp.bulb") ??
    drawing.parts["room.lamp"].getObjectByName("room.lamp.inside+room.lamp.bulb")) as THREE.Mesh;
  const bulbMat = bulbMesh.material as THREE.MeshBasicMaterial;
  const bulbUniforms = (bulbMat as unknown as {
    uniforms?: {
      uBulbBase?: { value: THREE.Color };
      uBulbWhenOff?: { value: number };
      uBulbHdrGain?: { value: number };
      uLampLevel?: { value: number };
    };
  }).uniforms;
  const effectiveBulbColor: Vec3 =
    bulbUniforms?.uBulbBase && bulbUniforms.uLampLevel && bulbUniforms.uBulbWhenOff && bulbUniforms.uBulbHdrGain
      ? (() => {
          const gain =
            bulbUniforms.uBulbWhenOff.value +
            (bulbUniforms.uBulbHdrGain.value - bulbUniforms.uBulbWhenOff.value) * bulbUniforms.uLampLevel.value;
          const b = bulbUniforms.uBulbBase.value;
          return [b.r * gain, b.g * gain, b.b * gain];
        })()
      : [bulbMat.color.r, bulbMat.color.g, bulbMat.color.b];
  const tubeMesh = findNamed(drawing.parts["room.neon-sign"], "room.neon-sign.tube") as THREE.Mesh;
  const tubeMat = tubeMesh.material as THREE.MeshBasicMaterial;

  const smokeColor = (meshName: string): { lamp: Vec3; neon: Vec3; fill: Vec3 } => {
    const mesh = findNamed(drawing.parts["room.smoke-in-the-room"], meshName) as THREE.Mesh;
    const u = (mesh.material as unknown as { uniforms: Record<string, { value: THREE.Color }> }).uniforms;
    return {
      lamp: [u.uLamp.value.r, u.uLamp.value.g, u.uLamp.value.b],
      neon: [u.uNeon.value.r, u.uNeon.value.g, u.uNeon.value.b],
      fill: [u.uFill.value.r, u.uFill.value.g, u.uFill.value.b],
    };
  };

  const lights: Record<string, LightSnapshot> = {};
  const lightsGroup = stage.scene.getObjectByName("world.lights");
  if (!lightsGroup) throw new Error("missing world.lights on stage.scene");
  lightsGroup.traverse((obj) => {
    const l = obj as THREE.Light & { target?: THREE.Object3D };
    if (!l.isLight) return;
    const entry: LightSnapshot = {
      intensity: l.intensity,
      castShadow: l.castShadow,
      position: [l.position.x, l.position.y, l.position.z],
    };
    if (l.target) {
      entry.targetPosition = [l.target.position.x, l.target.position.y, l.target.position.z];
    }
    lights[l.name] = entry;
  });

  return {
    uniformValues,
    bulbColor: effectiveBulbColor,
    tubeColor: [tubeMat.color.r, tubeMat.color.g, tubeMat.color.b],
    smokeSheets: smokeColor("world.smoke.sheets"),
    smokeThreads: smokeColor("world.smoke.threads"),
    lights,
  };
};

const expectVec3Close = (actual: Readonly<Vec3>, expected: Readonly<Vec3>, eps: number, label: string): void => {
  for (let i = 0; i < 3; i++) {
    expect(Math.abs(actual[i] - expected[i]), `${label}[${i}] actual=${actual[i]} expected=${expected[i]}`).toBeLessThanOrEqual(eps);
  }
};

describe("room Pass 15: film <-> rough tier-switch rebuild, cleanup & parity audit", () => {
  it("detaches all room children from THREE.Scene and disposes 100% of geometries, materials, and per-build textures across 4 film -> rough -> film -> rough rebuilds", async () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    const perTierCounts: Record<ShapeSet, { geos: number; mats: number; rootChildren: number }[]> = {
      film: [],
      rough: [],
    };

    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      const shapes = await shapesOf(tier);
      const record = recordOf(tier);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
      lightMap.name = `test.light.${tier}.${cycle}`;

      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });

      // Animate across multiple ticks & shutter positions before teardown.
      for (let t = 0; t < 24; t++) {
        const presses = t === 4 ? [PRESS.knock] : t === 8 ? [PRESS.beads] : t === 12 ? [PRESS.chain] : [];
        stepRoom(world, makeInputs(presses, t), t, ctx, "seen");
        drawing.draw(world, makeFrame(tier, t, (t % 4) * 0.25));
      }

      // Verify procedural surface textures match the active tier (no stale cross-tier cache).
      const shelfMesh = findMeshNamed(drawing.parts["room.shelf"], "room.shelf");
      const shelfTex = (shelfMesh.material as unknown as { uniforms: { uBottleLabels: { value: THREE.DataTexture } } }).uniforms.uBottleLabels.value;
      let calMesh: THREE.Mesh | null = null;
      sharedScene.traverse((obj) => {
        if (!calMesh && (obj as THREE.Mesh).isMesh && obj.name.split("+").includes("room.calendar")) calMesh = obj as THREE.Mesh;
      });
      expect(calMesh, `cycle ${cycle} (${tier}) calendar mesh`).not.toBeNull();
      const calTex = (calMesh!.material as unknown as { uniforms: { uCalMap: { value: THREE.DataTexture } } }).uniforms.uCalMap.value;
      expect(shelfTex.image.width, `cycle ${cycle} (${tier}) bottle label texture width`).toBe(tier === "rough" ? 384 : 768);
      expect(calTex.image.width, `cycle ${cycle} (${tier}) calendar texture width`).toBe(tier === "rough" ? 128 : 256);

      // Collect every Geometry, Material, and per-build Texture owned by this build.
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>([lightMap, shelfTex, calTex]);

      sharedScene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
        }
      });
      for (const srcMesh of shapes.meshes.values()) {
        if (srcMesh.geometry) geometries.add(srcMesh.geometry);
        if (srcMesh.material) {
          for (const m of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) materials.add(m);
        }
      }

      expect(geometries.size).toBeGreaterThan(0);
      expect(materials.size).toBeGreaterThan(0);
      expect(textures.size).toBe(3);
      expect(sharedRoot.children.length).toBeGreaterThan(0);
      expect(sharedScene.getObjectByName("world.lights")).toBeDefined();

      perTierCounts[tier].push({
        geos: geometries.size,
        mats: materials.size,
        rootChildren: sharedRoot.children.length,
      });

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      const disposedTexs = new Set<THREE.Texture>();
      for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
      for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));
      for (const t of textures) t.addEventListener("dispose", () => disposedTexs.add(t));

      drawing.dispose();

      // Zero leaked geometries, materials, or per-build textures.
      expect(disposedGeos.size, `cycle ${cycle} (${tier}) leaked geometries`).toBe(geometries.size);
      expect(disposedMats.size, `cycle ${cycle} (${tier}) leaked materials`).toBe(materials.size);
      expect(disposedTexs.size, `cycle ${cycle} (${tier}) leaked textures`).toBe(textures.size);

      // Complete scene-graph detachment: sharedRoot is empty, sharedScene holds only sharedRoot.
      expect(sharedRoot.children.length, `cycle ${cycle} (${tier}) leftover root children`).toBe(0);
      expect(sharedScene.children, `cycle ${cycle} (${tier}) leftover scene children`).toEqual([sharedRoot]);
      expect(sharedScene.getObjectByName("world.lights"), `cycle ${cycle} (${tier}) leftover lights`).toBeUndefined();

      // Idempotent second dispose() must be a safe no-op.
      expect(() => drawing.dispose()).not.toThrow();
    }

    // Returning to film (cycle 0 vs 2) and rough (cycle 1 vs 3) must produce identical resource counts.
    expect(perTierCounts.film[1]).toEqual(perTierCounts.film[0]);
    expect(perTierCounts.rough[1]).toEqual(perTierCounts.rough[0]);
  });

  it("cleanly disposes 100% of resources and detaches all children across 4 film -> rough -> film -> rough rebuilds in unbaked shapes and blockout modes", async () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    // 1. Unbaked shapes mode (light = null)
    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const world = makeAnimatedWorld(15);
      const shapes = await shapesOf(tier);
      const drawing = buildRoomShapes(stage, ctx, shapes, null);
      drawing.draw(world, makeFrame(tier, 15, 0.5));

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      sharedScene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
        }
      });
      for (const srcMesh of shapes.meshes.values()) {
        if (srcMesh.geometry) geometries.add(srcMesh.geometry);
        if (srcMesh.material) {
          for (const m of Array.isArray(srcMesh.material) ? srcMesh.material : [srcMesh.material]) materials.add(m);
        }
      }

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
      for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));

      drawing.dispose();

      expect(disposedGeos.size, `unbaked cycle ${cycle} (${tier}) geometries`).toBe(geometries.size);
      expect(disposedMats.size, `unbaked cycle ${cycle} (${tier}) materials`).toBe(materials.size);
      expect(sharedRoot.children.length).toBe(0);
      expect(sharedScene.children).toEqual([sharedRoot]);
    }

    // 2. Blockout fallback mode (buildRoom)
    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const world = makeAnimatedWorld(15);
      const drawing = buildRoom(stage, ctx);
      drawing.draw(world, makeFrame(tier, 15, 0.5));

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      sharedRoot.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) materials.add(m);
        }
      });

      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      for (const g of geometries) g.addEventListener("dispose", () => disposedGeos.add(g));
      for (const m of materials) m.addEventListener("dispose", () => disposedMats.add(m));

      drawing.dispose();

      expect(disposedGeos.size, `blockout cycle ${cycle} (${tier}) geometries`).toBe(geometries.size);
      expect(disposedMats.size, `blockout cycle ${cycle} (${tier}) materials`).toBe(materials.size);
      expect(sharedRoot.children.length).toBe(0);
      expect(sharedScene.children).toEqual([sharedRoot]);
    }
  });

  it("maintains identical spatial anchors (lamp, beads, fan, radio, neon, door, phone, dartboard) and soundPlace() coordinates across film <-> rough and across rebuilds", async () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    const animatedWorld = makeAnimatedWorld(40);
    const snapshots: AnchorSnapshot[] = [];

    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const shapes = await shapesOf(tier);
      const record = recordOf(tier);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });
      drawing.draw(animatedWorld, makeFrame(tier, 40, 0.25));

      snapshots.push(snapshotAnchors(drawing, animatedWorld));
      drawing.dispose();
    }

    const [film0, rough1, film2, rough3] = snapshots;

    // Same-tier rebuild idempotency: bit-exact identical across rebuilds.
    expect(film2).toEqual(film0);
    expect(rough3).toEqual(rough1);

    // Cross-tier (film vs rough) exact parity for layout/procedural anchors & soundPlace().
    expect(rough1.lampPivot).toEqual(film0.lampPivot);
    expect(rough1.lampPivot).toEqual([...lamp.pivot]);
    expect(rough1.lampChainPos).toEqual(film0.lampChainPos);
    expect(rough1.lampPlaces).toEqual(film0.lampPlaces);
    expect(rough1.beadsRailPos).toEqual(film0.beadsRailPos);
    expect(rough1.beadsStrandCount).toBe(beads.strands);
    expect(rough1.beadsStrandCount).toBe(film0.beadsStrandCount);
    expect(rough1.beadsStrandOrigins).toEqual(film0.beadsStrandOrigins);
    expect(rough1.fanRotorPos).toEqual(film0.fanRotorPos);
    expect(rough1.fanRotorScale).toEqual(film0.fanRotorScale);
    // On rough, room.fan.tassel is folded into room.fan+room.beads.rail (origin at [0,0,0]); on film, it is at fan.hub.
    expect(film2.fanTasselPos).toEqual(film0.fanTasselPos);
    // On rough, room.phone.cradle is folded into room.phone (origin at [0,0,0]); on film, it is at phoneRow.at.
    expect(film2.phoneCradlePos).toEqual(film0.phoneCradlePos);
    expect(rough1.soundPlaces).toEqual(film0.soundPlaces);

    // Verify beads rail sits at door head & dartboard width matches layout.ts on both tiers.
    const dartRow = places.find((p) => p.id === "dartboard")!;
    if (film0.beadsRailPos[0] !== 0 || film0.beadsRailPos[1] !== 0) {
      expect(film0.beadsRailPos[0]).toBeCloseTo(door.x, 6);
      expect(film0.beadsRailPos[1]).toBeCloseTo(door.height, 6);
    }
    expect(film0.dartboardBounds.size[0]).toBeCloseTo(dartRow.size[0], 3);
    expect(rough1.dartboardBounds.size[0]).toBeCloseTo(dartRow.size[0], 3);

    // Cross-tier GLB mesh world bounding-box parity (tight tolerance for rough vs film tessellation).
    // On rough, room.fan includes the hanging pull chain + tassel (lowering its bbox center Y); x/z stay aligned.
    expectVec3Close(rough1.lampBulbCenter, film0.lampBulbCenter, 0.005, "lampBulbCenter");
    expect(Math.abs(rough1.fanRodBounds.center[0] - film0.fanRodBounds.center[0])).toBeLessThanOrEqual(0.01);
    expect(Math.abs(rough1.fanRodBounds.center[2] - film0.fanRodBounds.center[2])).toBeLessThanOrEqual(0.01);
    expectVec3Close(rough1.radioBounds.center, film0.radioBounds.center, 0.01, "radio.center");
    expectVec3Close(rough1.radioBounds.size, film0.radioBounds.size, 0.02, "radio.size");
    expectVec3Close(rough1.neonSignBounds.center, film0.neonSignBounds.center, 0.01, "neonSign.center");
    expectVec3Close(rough1.neonTubeBounds.center, film0.neonTubeBounds.center, 0.01, "neonTube.center");
    expectVec3Close(rough1.doorBounds.center, film0.doorBounds.center, 0.01, "door.center");
    expectVec3Close(rough1.doorBounds.size, film0.doorBounds.size, 0.02, "door.size");
    expectVec3Close(rough1.phoneBounds.center, film0.phoneBounds.center, 0.01, "phone.center");
    expectVec3Close(rough1.dartboardBounds.center, film0.dartboardBounds.center, 0.01, "dartboard.center");
  });

  it("keeps lampLevel = 0, 0.5, and 1 material/light uniform responses identical before and after film <-> rough tier-switch rebuilds", async () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    const byCycle: Record<number, Record<number, LightingResponseSnapshot>> = {};

    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const world = makeAnimatedWorld(25);
      const shapes = await shapesOf(tier);
      const record = recordOf(tier);
      const lightMap = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);

      const drawing = buildRoomShapes(stage, ctx, shapes, { record, map: lightMap });
      byCycle[cycle] = {};

      for (const level of LAMP_LEVELS) {
        world.room.lamp.on = level > 0;
        world.room.lamp.level = level;
        world.room.neon.on = true;
        world.room.neon.level = 1;
        drawing.draw(world, makeFrame(tier, 25, 0));

        const snap = snapshotLightingResponse(stage, drawing);
        byCycle[cycle][level] = snap;

        // Every tracked lamp-level uniform key must exist and equal the exact requested lampLevel.
        // With B1064 merged draws, fan rod + beads rail share uLampLevel (replacing uRailLampLevel),
        // and on rough room.phone.cradle is merged into room.phone (replacing uCradleLampLevel).
        for (const key of LAMP_LEVEL_UNIFORM_KEYS) {
          if (key === "uRailLampLevel") continue;
          if (tier === "rough" && key === "uCradleLampLevel") continue;
          expect(snap.uniformValues[key].length, `cycle ${cycle} (${tier}) level=${level} uniform ${key}`).toBeGreaterThan(0);
          for (const val of snap.uniformValues[key]) {
            expect(val, `cycle ${cycle} (${tier}) level=${level} uniform ${key}`).toBe(level);
          }
        }

        // At lampLevel = 0, live lamp & men's rig & bounce must be strictly off.
        if (level === 0) {
          expect(snap.lights["world.light.lamp"].intensity).toBe(0);
          expect(snap.lights["world.light.lamp"].castShadow).toBe(false);
          expect(snap.lights["world.light.lamp-bounce"].intensity).toBe(0);
          expect(snap.smokeSheets.lamp).toEqual([0, 0, 0]);
          expect(snap.smokeThreads.lamp).toEqual([0, 0, 0]);
          for (const seat of ["sal", "vince", "donnie"] as const) {
            expect(snap.lights[`world.light.man-top-${seat}`].intensity).toBe(0);
            expect(snap.lights[`world.light.man-fill-${seat}`].intensity).toBe(0);
          }
        }
      }

      // Strict monotonic ramp 0 < 0.5 < 1 on lamp light, bounce, smoke lamp term, and bulb glow.
      const s0 = byCycle[cycle][0];
      const sHalf = byCycle[cycle][0.5];
      const s1 = byCycle[cycle][1];
      expect(s0.lights["world.light.lamp"].intensity).toBeLessThan(sHalf.lights["world.light.lamp"].intensity);
      expect(sHalf.lights["world.light.lamp"].intensity).toBeLessThan(s1.lights["world.light.lamp"].intensity);
      expect(s0.lights["world.light.lamp-bounce"].intensity).toBeLessThan(sHalf.lights["world.light.lamp-bounce"].intensity);
      expect(sHalf.lights["world.light.lamp-bounce"].intensity).toBeLessThan(s1.lights["world.light.lamp-bounce"].intensity);
      expect(s0.bulbColor[0]).toBeLessThan(sHalf.bulbColor[0]);
      expect(sHalf.bulbColor[0]).toBeLessThan(s1.bulbColor[0]);
      expect(s0.smokeSheets.lamp[0]).toBeLessThan(sHalf.smokeSheets.lamp[0]);
      expect(sHalf.smokeSheets.lamp[0]).toBeLessThan(s1.smokeSheets.lamp[0]);

      drawing.dispose();
    }

    // Identical lighting & uniform response before and after tier switches across all 4 cycles!
    for (const level of LAMP_LEVELS) {
      const ref = byCycle[0][level];
      for (const cycle of [1, 2, 3]) {
        const cur = byCycle[cycle][level];
        expect(cur.bulbColor, `cycle ${cycle} level=${level} bulbColor`).toEqual(ref.bulbColor);
        expect(cur.tubeColor, `cycle ${cycle} level=${level} tubeColor`).toEqual(ref.tubeColor);
        expect(cur.smokeSheets, `cycle ${cycle} level=${level} smokeSheets`).toEqual(ref.smokeSheets);
        expect(cur.smokeThreads, `cycle ${cycle} level=${level} smokeThreads`).toEqual(ref.smokeThreads);
        // Same-tier cycles (film 0==2, rough 1==3) match identically (including castShadow);
        // cross-tier film casts head shadows on world.light.man-top-* when lamp > 0 (ruling B588 (1) / B615) while rough does not.
        const sameTierRef = byCycle[cycle % 2][level];
        expect(cur.lights, `cycle ${cycle} level=${level} same-tier lights`).toEqual(sameTierRef.lights);
        const stripManTopShadow = (ls: typeof cur.lights) =>
          Object.fromEntries(
            Object.entries(ls).map(([k, v]) => [k, k.startsWith("world.light.man-top-") ? { ...v, castShadow: false } : v]),
          );
        expect(stripManTopShadow(cur.lights), `cycle ${cycle} level=${level} cross-tier lights`).toEqual(stripManTopShadow(ref.lights));
        for (const key of LAMP_LEVEL_UNIFORM_KEYS) {
          expect(cur.uniformValues[key], `cycle ${cycle} level=${level} uniform ${key}`).toEqual(sameTierRef.uniformValues[key]);
          for (const val of cur.uniformValues[key]) {
            expect(val, `cycle ${cycle} level=${level} uniform ${key} value`).toBe(level);
          }
        }
      }
    }
  });

  it("keeps blockout buildRoom() material color responses at lampLevel = 0, 0.5, and 1 identical across film <-> rough rebuilds", () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    const snapshots: Record<number, Record<number, Vec3[]>> = {};

    for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
      const tier = TIER_SEQUENCE[cycle];
      const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
      const ctx = makeCtx();
      const world = makeAnimatedWorld(20);
      const drawing = buildRoom(stage, ctx);
      snapshots[cycle] = {};

      for (const level of LAMP_LEVELS) {
        world.room.lamp.on = level > 0;
        world.room.lamp.level = level;
        world.room.neon.on = true;
        world.room.neon.level = 1;
        drawing.draw(world, makeFrame(tier, 20, 0));

        const colors: Vec3[] = [];
        sharedRoot.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (!mesh.isMesh || !mesh.material) return;
          const mat = mesh.material as THREE.MeshBasicMaterial;
          colors.push([mat.color.r, mat.color.g, mat.color.b]);
        });
        snapshots[cycle][level] = colors;
      }

      drawing.dispose();
      expect(sharedRoot.children.length).toBe(0);
    }

    for (const level of LAMP_LEVELS) {
      expect(snapshots[0][level].length).toBeGreaterThan(0);
      for (const cycle of [1, 2, 3]) {
        expect(snapshots[cycle][level], `blockout cycle ${cycle} level=${level}`).toEqual(snapshots[0][level]);
      }
    }
  });

  it("cleans up prior room drawings automatically on system.build() tier switches and disposeRoom()", async () => {
    const sharedScene = new THREE.Scene();
    const sharedRoot = new THREE.Group();
    sharedRoot.name = "the game";
    sharedScene.add(sharedRoot);
    const sharedCamera = new THREE.PerspectiveCamera();

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const loaderSpy = vi
      .spyOn(THREE.FileLoader.prototype, "load")
      .mockImplementation((_url, _onLoad, _onProgress, onError) => {
        onError?.(new Error("offline test"));
      });
    try {
      let prevGeos = new Set<THREE.BufferGeometry>();
      let prevMats = new Set<THREE.Material>();
      let prevDisposedGeos = new Set<THREE.BufferGeometry>();
      let prevDisposedMats = new Set<THREE.Material>();
      let expectedRootChildren = -1;

      for (let cycle = 0; cycle < TIER_SEQUENCE.length; cycle++) {
        const tier = TIER_SEQUENCE[cycle];
        const stage = makeStage(tier, { scene: sharedScene, root: sharedRoot, camera: sharedCamera });
        const ctx = makeCtx();
        const world = makeAnimatedWorld(10);

        await system.build!(stage, ctx);
        system.draw!(world, makeFrame(tier, 10, 0.25));

        if (cycle > 0) {
          expect(prevDisposedGeos.size, `system.build cycle ${cycle} disposed prior geometries`).toBe(prevGeos.size);
          expect(prevDisposedMats.size, `system.build cycle ${cycle} disposed prior materials`).toBe(prevMats.size);
          expect(sharedRoot.children.length, `system.build cycle ${cycle} (${tier}) constant root children`).toBe(expectedRootChildren);
        } else {
          expectedRootChildren = sharedRoot.children.length;
          expect(expectedRootChildren).toBeGreaterThan(0);
        }

        prevGeos = new Set<THREE.BufferGeometry>();
        prevMats = new Set<THREE.Material>();
        prevDisposedGeos = new Set<THREE.BufferGeometry>();
        prevDisposedMats = new Set<THREE.Material>();
        sharedRoot.traverse((obj) => {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) prevGeos.add(mesh.geometry);
          if (mesh.material) {
            for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) prevMats.add(m);
          }
        });
        for (const g of prevGeos) g.addEventListener("dispose", () => prevDisposedGeos.add(g));
        for (const m of prevMats) m.addEventListener("dispose", () => prevDisposedMats.add(m));
      }

      disposeRoom();
      expect(prevDisposedGeos.size).toBe(prevGeos.size);
      expect(prevDisposedMats.size).toBe(prevMats.size);
      expect(sharedRoot.children.length).toBe(0);
      expect(sharedScene.children).toEqual([sharedRoot]);

      // Idempotent second disposeRoom() should not throw.
      expect(() => disposeRoom()).not.toThrow();
    } finally {
      disposeRoom();
      loaderSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});
