// Room Pass 14 Spatial Audio Triggers, Cooldown Flood Guard & 1,000-Tick Zero-GPU-Allocation Audit:
// - Verifies every room sound anchor and emitted SoundEvent position is finite and inside ROOM bounds (or exact alcove/street anchor)
// - Stress-tests rapid hand/prop agitation on lamp chain, lamp shade, and bead curtain across 1,000 ticks:
//   enforces per-sound cooldown flood limits, zero NaN/Infinity gain/rate/take/position, determinism, and fresh-night reset
// - Audits 1,000 stepRoom() + draw() ticks on both rough and film tiers (plus blockout buildRoom) for zero new
//   BufferGeometry/Material/Texture allocations and constant, bounded draw-call counts
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import {
  emptyWorld,
  type Ctx,
  type FrameInfo,
  type Inputs,
  type SoundEvent,
  type Stage,
  type Thing,
  type Vec3,
  type World,
} from "../src/core/world";
import {
  PRESS,
  RADIO_KEY,
  RADIO_SOURCE,
  SOUND,
  SOUND_COOLDOWN_SECONDS,
  beadsAt,
  bedGain,
  door,
  fanAt,
  fanTurnTicks,
  initRoom,
  lampPlaces,
  neonAt,
  radioAt,
  shell,
  soundPlace,
  stepRoom,
  streetAt,
  ticksOf,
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
  diagnostic: FrameInfo["diagnostic"] = "none",
  seed = config.seed,
): FrameInfo => ({
  tick,
  shutter,
  next,
  frame: tick,
  seed,
  tier,
  diagnostic,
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

const isFiniteVec3 = (v: Readonly<Vec3>): boolean =>
  Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

/** Checks that a 3D point lies inside the room interior shell (or doorway/alcove for neon/beads). */
const assertInsideRoomOrAnchor = (id: string, p: Vec3 | null, label: string): void => {
  if (id === SOUND.roomTone) {
    expect(p, `${label}: roomTone has null position`).toBeNull();
    return;
  }
  expect(p, `${label}: ${id} has spatial position`).not.toBeNull();
  const pos = p as Vec3;
  expect(isFiniteVec3(pos), `${label}: ${id} position is finite (${pos.join(",")})`).toBe(true);

  const eps = 1e-4;
  if (
    id === SOUND.streetBed ||
    id === SOUND.streetCar ||
    id === SOUND.streetHorn ||
    id === SOUND.streetSiren
  ) {
    expect(pos, `${label}: ${id} matches streetAt`).toEqual(streetAt);
    return;
  }
  if (id === SOUND.neonBed || id === SOUND.neonFlicker) {
    // Neon sits inside the closed alcove behind the back wall (zBack - wallThick - alcoveDepth .. zBack)
    expect(pos, `${label}: ${id} matches neonAt`).toEqual(neonAt);
    expect(pos[0], `${label}: ${id} x`).toBeGreaterThanOrEqual(shell.xLeft - eps);
    expect(pos[0], `${label}: ${id} x`).toBeLessThanOrEqual(shell.xRight + eps);
    expect(pos[1], `${label}: ${id} y`).toBeGreaterThanOrEqual(-eps);
    expect(pos[1], `${label}: ${id} y`).toBeLessThanOrEqual(shell.ceiling + eps);
    expect(pos[2], `${label}: ${id} z in alcove`).toBeGreaterThanOrEqual(shell.zBack - shell.wallThick - door.alcoveDepth - eps);
    expect(pos[2], `${label}: ${id} z in alcove`).toBeLessThanOrEqual(shell.zBack + eps);
    return;
  }

  // All other room sounds must sit inside the interior shell (beads sit right on zBack)
  expect(pos[0], `${label}: ${id} x`).toBeGreaterThanOrEqual(shell.xLeft - eps);
  expect(pos[0], `${label}: ${id} x`).toBeLessThanOrEqual(shell.xRight + eps);
  expect(pos[1], `${label}: ${id} y`).toBeGreaterThanOrEqual(-eps);
  expect(pos[1], `${label}: ${id} y`).toBeLessThanOrEqual(shell.ceiling + eps);
  expect(pos[2], `${label}: ${id} z`).toBeGreaterThanOrEqual(shell.zBack - 0.05);
  expect(pos[2], `${label}: ${id} z`).toBeLessThanOrEqual(shell.zOutside + eps);
};

const assertValidSoundEvent = (ev: SoundEvent, label: string): void => {
  expect(Number.isFinite(ev.tick), `${label}: tick finite`).toBe(true);
  expect(Number.isFinite(ev.gain) && ev.gain >= 0 && ev.gain <= 1, `${label}: gain in [0,1] (${ev.gain})`).toBe(true);
  expect(Number.isFinite(ev.rate) && ev.rate > 0, `${label}: rate > 0 (${ev.rate})`).toBe(true);
  expect(Number.isInteger(ev.take) && ev.take >= 0, `${label}: take integer >= 0 (${ev.take})`).toBe(true);
  expect(Number.isFinite(ev.fadeTicks) && ev.fadeTicks >= 0, `${label}: fadeTicks >= 0`).toBe(true);
  expect(Number.isFinite(ev.offsetTicks) && ev.offsetTicks >= 0, `${label}: offsetTicks >= 0`).toBe(true);
  assertInsideRoomOrAnchor(ev.id, ev.at, label);
};

interface ResourceSnapshot {
  geometries: Set<string>;
  materials: Set<string>;
  textures: Set<string>;
  drawCalls: number;
}

const snapshotSceneResources = (roots: readonly THREE.Object3D[]): ResourceSnapshot => {
  const geometries = new Set<string>();
  const materials = new Set<string>();
  const textures = new Set<string>();
  let drawCalls = 0;

  const collectTextures = (mat: THREE.Material): void => {
    for (const val of Object.values(mat as unknown as Record<string, unknown>)) {
      if (val && typeof val === "object" && (val as THREE.Texture).isTexture) {
        textures.add((val as THREE.Texture).uuid);
      }
    }
    const uniforms = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
    if (uniforms) {
      for (const u of Object.values(uniforms)) {
        if (u?.value && typeof u.value === "object" && (u.value as THREE.Texture).isTexture) {
          textures.add((u.value as THREE.Texture).uuid);
        }
      }
    }
  };

  for (const root of roots) {
    root.traverse((obj) => {
      const renderable = obj as THREE.Mesh & THREE.Line & THREE.Points;
      if (renderable.isMesh || renderable.isLine || renderable.isPoints) {
        if (renderable.visible) drawCalls += 1;
        if (renderable.geometry) geometries.add(renderable.geometry.uuid);
        if (renderable.material) {
          const mats = Array.isArray(renderable.material) ? renderable.material : [renderable.material];
          for (const m of mats) {
            materials.add(m.uuid);
            collectTextures(m);
          }
        }
      }
    });
  }

  return { geometries, materials, textures, drawCalls };
};

describe("room Pass 14: spatial audio triggers, cooldown flood guard & 1,000-tick zero-GPU-allocation audit", () => {
  it("keeps every static sound anchor and every live room sound event finite and inside ROOM bounds", () => {
    const ctx = makeCtx();
    const hz = ctx.clock.tickHz;
    const world = emptyWorld(config, config.seed);
    initRoom(world, ctx);

    // 1. Audit every static anchor returned by soundPlace()
    const allIds = [...Object.values(SOUND), RADIO_KEY, RADIO_SOURCE];
    for (const id of allIds) {
      assertInsideRoomOrAnchor(id, soundPlace(id, world.room) ?? null, `soundPlace(${id})`);
    }
    expect(isFiniteVec3(fanAt)).toBe(true);
    expect(isFiniteVec3(neonAt)).toBe(true);
    expect(isFiniteVec3(radioAt)).toBe(true);
    expect(isFiniteVec3(beadsAt)).toBe(true);
    expect(isFiniteVec3(streetAt)).toBe(true);

    // 2. Extreme valid lamp poses + corrupted chainPull must still resolve inside room bounds
    for (const swing of [-timing.lamp.maxSwing, 0, timing.lamp.maxSwing]) {
      for (const swingZ of [-timing.lamp.maxSwing, 0, timing.lamp.maxSwing]) {
        for (const chainPull of [-10, 0, timing.lamp.maxPullM, 1e6, Number.NaN, Number.POSITIVE_INFINITY]) {
          const lp = lampPlaces({
            lamp: { ...world.room.lamp, swing, swingZ, chainPull },
          });
          assertInsideRoomOrAnchor(SOUND.lampChain, lp.handle, `lampPlaces.handle(${swing},${swingZ},${chainPull})`);
          assertInsideRoomOrAnchor(SOUND.lampSwing, lp.shade, `lampPlaces.shade(${swing},${swingZ},${chainPull})`);
        }
      }
    }

    // 3. Drive every live room sound trigger in rows="all" mode and validate every emitted row
    world.sound.events = [];
    const seenIds = new Set<string>();
    const seenActions = new Set<string>();

    // Force neon flicker & beads draught to trigger inside our window
    world.room.neon.nextFlickerAt = 50;
    world.room.beads.nextStirAt = 80;

    const totalTicks = Math.max(fanTurnTicks(hz) + 20, 400);
    for (let t = 0; t < totalTicks; t++) {
      world.tick = t;
      // Shorten the active radio piece after tick 0 starts it so we observe both play and stop transitions
      if (t === 1) world.room.radioQueue.endsAt = 120;
      const presses: string[] = [];
      if (t === 10) presses.push(PRESS.chain);
      if (t === 200) presses.push(PRESS.chain);
      if (t === 150) presses.push(PRESS.knock);
      if (t === 20) presses.push(PRESS.beads);
      stepRoom(world, makeInputs(presses, t), t, ctx, "all");
    }

    expect(world.sound.events.length).toBeGreaterThan(0);
    for (const ev of world.sound.events) {
      assertValidSoundEvent(ev, `live-tick-${ev.tick}-${ev.id}`);
      seenIds.add(ev.id);
      seenActions.add(`${ev.kind}:${ev.action}`);
    }

    // Verify all room-emitted sound classes were actually exercised
    expect(seenIds.has(SOUND.fanTick)).toBe(true);
    expect(seenIds.has(SOUND.lampChain)).toBe(true);
    expect(seenIds.has(SOUND.lampSwing)).toBe(true);
    expect(seenIds.has(SOUND.neonBed)).toBe(true);
    expect(seenIds.has(SOUND.neonFlicker)).toBe(true);
    expect(seenIds.has(SOUND.beadsClick)).toBe(true);
    expect(seenActions.has("music:play")).toBe(true);
    expect(seenActions.has("music:stop")).toBe(true);
  });

  it("rate-limits rapid hand and prop agitation on lamp chain, lamp shade, and bead curtain across 1,000 ticks with zero NaN", () => {
    const runAgitation = (seed: number) => {
      const ctx = makeCtx(seed);
      const hz = ctx.clock.tickHz;
      const world = emptyWorld(config, seed);
      initRoom(world, ctx);

      const T = timing.lamp;
      const restHandle = lampPlaces(world.room).handle;
      const restShade = lampPlaces(world.room).shade;

      // Keep draught/neon out of the way so we measure interactive agitation cleanly
      world.room.beads.nextStirAt = 1_000_000;
      world.room.neon.nextFlickerAt = 1_000_000;
      world.sound.events = [];

      const TICKS = 1000;
      for (let t = 0; t < TICKS; t++) {
        world.tick = t;
        const presses: string[] = [];

        if (t < 350) {
          // Phase A: frantic right-hand lamp-chain pinch/pull/rearm/release oscillation + PRESS.chain spam
          world.hands.right.tracked = true;
          world.hands.right.holds = null;
          if (t % 4 === 0) {
            world.hands.right.pinch = T.pinchOn + 0.2;
            world.hands.right.wrist.p = [...restHandle] as Vec3;
          } else if (t % 4 === 1) {
            world.hands.right.pinch = T.pinchOn + 0.2;
            world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.pullM - 0.02, restHandle[2]];
          } else if (t % 4 === 2) {
            world.hands.right.pinch = T.pinchOn + 0.2;
            world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.rearmM * 0.5, restHandle[2]];
          } else {
            world.hands.right.pinch = 0;
            world.hands.right.wrist.p = [...restHandle] as Vec3;
          }
          presses.push(PRESS.chain);
        } else if (t < 700) {
          // Phase B: frantic left-hand shade batting (oscillating in/out of knockM every 2 ticks at high speed)
          world.hands.right.tracked = false;
          world.hands.right.pinch = 0;
          world.hands.left.tracked = true;
          world.hands.left.holds = null;
          world.hands.left.pinch = 0;
          const inside = t % 2 === 0;
          world.hands.left.wrist.p = inside
            ? [restShade[0] + 0.05, restShade[1], restShade[2]]
            : [restShade[0] + T.knockM + 0.25, restShade[1], restShade[2]];
          if (inside) presses.push(PRESS.knock);
        } else {
          // Phase C: frantic bead curtain agitation (loose thing oscillating in/out every 2 ticks + PRESS.beads)
          world.hands.left.tracked = false;
          const inDoor = t % 2 === 0;
          world.things.list = [
            makeLooseThing(
              "card.spam",
              [beadsAt[0], door.height * 0.5, inDoor ? beadsAt[2] : beadsAt[2] + 0.5],
              [0, 0, inDoor ? 8 : -8],
            ),
          ];
          if (inDoor) presses.push(PRESS.beads);
        }

        stepRoom(world, makeInputs(presses, t), t, ctx, "all");
      }

      return { world, hz, TICKS };
    };

    const runA = runAgitation(config.seed);
    const runB = runAgitation(config.seed);

    // Determinism: two independent 1,000-tick agitation runs must be bit-exact identical
    expect(runA.world.sound.events).toEqual(runB.world.sound.events);
    expect(runA.world.room).toEqual(runB.world.room);

    const { world, hz, TICKS } = runA;
    const events = world.sound.events;

    // Every emitted sound must have finite gain/rate/take/position inside bounds
    for (const ev of events) {
      assertValidSoundEvent(ev, `agitation-tick-${ev.tick}-${ev.id}`);
    }

    const byId = (id: string) => events.filter((e) => e.id === id);
    const chainEvents = byId(SOUND.lampChain);
    const swingEvents = byId(SOUND.lampSwing);
    const beadsEvents = byId(SOUND.beadsClick);
    const neonSetEvents = events.filter((e) => e.id === SOUND.neonBed && e.action === "set");

    const minChainGap = ticksOf(SOUND_COOLDOWN_SECONDS.lampChain, hz);
    const minSwingGap = ticksOf(SOUND_COOLDOWN_SECONDS.lampSwing, hz);
    const minBeadsGap = ticksOf(SOUND_COOLDOWN_SECONDS.beadsClick, hz);
    const minNeonSetGap = ticksOf(SOUND_COOLDOWN_SECONDS.neonBedSet, hz);

    // Each interactive sound must still fire (not silenced), while strictly respecting cooldown flood bounds
    expect(chainEvents.length).toBeGreaterThan(0);
    expect(chainEvents.length).toBeLessThanOrEqual(Math.ceil(350 / minChainGap) + 1);
    for (let i = 1; i < chainEvents.length; i++) {
      expect(chainEvents[i].tick - chainEvents[i - 1].tick).toBeGreaterThanOrEqual(minChainGap);
    }

    expect(neonSetEvents.length).toBeGreaterThan(0);
    expect(neonSetEvents.length).toBeLessThanOrEqual(Math.ceil(350 / minNeonSetGap) + 1);
    for (let i = 1; i < neonSetEvents.length; i++) {
      expect(neonSetEvents[i].tick - neonSetEvents[i - 1].tick).toBeGreaterThanOrEqual(minNeonSetGap);
    }

    expect(swingEvents.length).toBeGreaterThan(0);
    expect(swingEvents.length).toBeLessThanOrEqual(Math.ceil(TICKS / minSwingGap) + 1);
    for (let i = 1; i < swingEvents.length; i++) {
      expect(swingEvents[i].tick - swingEvents[i - 1].tick).toBeGreaterThanOrEqual(minSwingGap);
    }

    expect(beadsEvents.length).toBeGreaterThan(0);
    expect(beadsEvents.length).toBeLessThanOrEqual(Math.ceil(300 / minBeadsGap) + 1);
    for (let i = 1; i < beadsEvents.length; i++) {
      expect(beadsEvents[i].tick - beadsEvents[i - 1].tick).toBeGreaterThanOrEqual(minBeadsGap);
    }

    // Fresh-night initRoom() must immediately clear cooldowns so tick 0 emits cleanly
    const freshCtx = makeCtx(config.seed + 1);
    initRoom(world, freshCtx);
    world.sound.events = [];
    world.tick = 0;
    stepRoom(world, makeInputs([PRESS.chain, PRESS.beads], 0), 0, freshCtx, "all");
    expect(world.sound.events.some((e) => e.id === SOUND.lampChain)).toBe(true);
    expect(world.sound.events.some((e) => e.id === SOUND.lampSwing)).toBe(true);
    expect(world.sound.events.some((e) => e.id === SOUND.beadsClick)).toBe(true);
  });

  it("M163 1(d): never toggles lamp without lamp.chain click, keeps neon hum set aligned with lamp state, and stores cooldown ticks on world.room", () => {
    const ctx = makeCtx(config.seed + 77);
    const hz = ctx.clock.tickHz;
    const minChainGap = ticksOf(SOUND_COOLDOWN_SECONDS.lampChain, hz);
    const world = emptyWorld(config, config.seed + 77);
    initRoom(world, ctx);

    // 1 & 2: Every single pull that toggles lamp.on must emit lamp.chain on that tick,
    // and on the room-alone path ("all") the last bed.neon set row must always match lamp.on.
    for (let t = 0; t < 120; t++) {
      const onBefore = world.room.lamp.on;
      const pullsBefore = world.room.lamp.pulls;
      const evBefore = world.sound.events.length;
      // Press on every tick for the first 40 ticks, then every 3 ticks, then at exact cooldown spacing
      const press = t < 40 || (t < 80 && t % 3 === 0) || t % minChainGap === 0;
      world.tick = t;
      stepRoom(world, makeInputs(press ? [PRESS.chain] : [], t), t, ctx, "all");
      const emitted = world.sound.events.slice(evBefore);
      const chainClicks = emitted.filter((e) => e.id === SOUND.lampChain);

      if (world.room.lamp.on !== onBefore || world.room.lamp.pulls !== pullsBefore) {
        expect(chainClicks.length, `tick ${t}: lamp toggled without lamp.chain click`).toBe(1);
        expect(world.room.lamp.pulls).toBe(pullsBefore + 1);
      } else {
        expect(chainClicks.length, `tick ${t}: lamp.chain click without toggle`).toBe(0);
      }

      const neonSets = world.sound.events.filter((e) => e.id === SOUND.neonBed && e.action === "set");
      if (neonSets.length > 0) {
        const lastSet = neonSets[neonSets.length - 1];
        const expectedGain = bedGain(SOUND.neonBed, { lamp: { ...world.room.lamp, level: world.room.lamp.on ? 1 : 0 } });
        expect(lastSet.gain, `tick ${t}: last bed.neon set must match lamp.on=${world.room.lamp.on}`).toBeCloseTo(expectedGain, 9);
      }
    }

    // 3: Cooldown ticks live in world.room.soundLastAt so a copied world carries its state cleanly.
    const baseTick = 200;
    world.tick = baseTick;
    stepRoom(world, makeInputs([PRESS.chain], baseTick), baseTick, ctx, "all");
    expect(world.room.soundLastAt?.[SOUND.lampChain]).toBe(baseTick);

    const copied = structuredClone(world);
    const copiedOnBefore = copied.room.lamp.on;
    const copiedEvBefore = copied.sound.events.length;
    copied.tick = baseTick + 2;
    stepRoom(copied, makeInputs([PRESS.chain], baseTick + 2), baseTick + 2, ctx, "all");
    expect(copied.room.lamp.on, "copied world must retain lamp.chain cooldown").toBe(copiedOnBefore);
    expect(copied.sound.events.slice(copiedEvBefore).some((e) => e.id === SOUND.lampChain)).toBe(false);

    // night_started clears world.room.soundLastAt so an immediate pull succeeds cleanly.
    copied.game.happenings = [
      { kind: "night_started", tick: baseTick + 3, hand: 0, seed: 42, nightNumber: 2, lastNightBust: false, startDollars: config.game.startMoney },
    ];
    copied.tick = baseTick + 3;
    stepRoom(copied, makeInputs([], baseTick + 3), baseTick + 3, ctx, "all");
    expect(Object.keys(copied.room.soundLastAt ?? {})).toEqual([]);

    const afterResetEv = copied.sound.events.length;
    copied.game.happenings = [];
    copied.tick = baseTick + 4;
    stepRoom(copied, makeInputs([PRESS.chain], baseTick + 4), baseTick + 4, ctx, "all");
    expect(copied.room.lamp.on).toBe(!copiedOnBefore);
    expect(copied.sound.events.slice(afterResetEv).some((e) => e.id === SOUND.lampChain)).toBe(true);
  });

  it("allocates zero new Geometry/Material/Texture resources and keeps mesh count constant across 1,000 ticks on rough, film, and blockout", async () => {
    const TICKS = 1000;
    const CHECKPOINTS = new Set([0, 250, 500, 750, TICKS - 1]);

    for (const tier of TIERS) {
      const stage = makeStage(tier);
      const ctx = makeCtx(config.seed);
      const shapes = await shapesOf(tier);
      const light = { record: recordOf(tier), map: new THREE.Texture() };
      const drawing = buildRoomShapes(stage, ctx, shapes, light);
      const world = emptyWorld(config, config.seed);
      initRoom(world, ctx);

      // Draw initial frame and capture baseline GPU resource UUIDs, draw-call count, and Three.js monotonic ID counters
      drawing.draw(world, makeFrame(tier, 0, 0));
      const baseline = snapshotSceneResources([stage.root, stage.scene]);
      expect(baseline.geometries.size, `${tier}: baseline geometries > 0`).toBeGreaterThan(0);
      expect(baseline.materials.size, `${tier}: baseline materials > 0`).toBeGreaterThan(0);
      expect(baseline.drawCalls, `${tier}: baseline drawCalls > 0`).toBeGreaterThan(0);
      // Bounded draw-call ceiling for room unit
      expect(baseline.drawCalls, `${tier}: drawCalls bounded`).toBeLessThanOrEqual(tier === "rough" ? 120 : 180);

      const geoBefore = new THREE.BufferGeometry();
      const matBefore = new THREE.MeshBasicMaterial();
      const texBefore = new THREE.Texture();
      const geoIdBefore = geoBefore.id;
      const matIdBefore = (matBefore as unknown as { id: number }).id;
      const texIdBefore = texBefore.id;
      expect(Number.isFinite(matIdBefore)).toBe(true);
      geoBefore.dispose();
      matBefore.dispose();
      texBefore.dispose();

      for (let t = 0; t < TICKS; t++) {
        world.tick = t;
        const presses: string[] = [];
        if (t % 120 === 15) presses.push(PRESS.chain);
        if (t % 180 === 40) presses.push(PRESS.knock);
        if (t % 150 === 60) presses.push(PRESS.beads);
        if (t === 300) world.room.neon.nextFlickerAt = 300;

        stepRoom(world, makeInputs(presses, t), t, ctx, "seen");
        const shutter = (t % 4) * 0.25;
        const diagnostic: FrameInfo["diagnostic"] = t === 500 ? "standins" : "none";
        drawing.draw(world, makeFrame(tier, t, shutter, null, diagnostic));

        if (CHECKPOINTS.has(t)) {
          const snap = snapshotSceneResources([stage.root, stage.scene]);
          expect(snap.geometries, `${tier} tick ${t}: zero new/replaced geometries`).toEqual(baseline.geometries);
          expect(snap.materials, `${tier} tick ${t}: zero new/replaced materials`).toEqual(baseline.materials);
          expect(snap.textures, `${tier} tick ${t}: zero new/replaced textures`).toEqual(baseline.textures);
          expect(snap.drawCalls, `${tier} tick ${t}: constant drawCalls`).toBe(baseline.drawCalls);
        }
      }

      const geoAfter = new THREE.BufferGeometry();
      const matAfter = new THREE.MeshBasicMaterial();
      const texAfter = new THREE.Texture();
      expect(geoAfter.id - geoIdBefore, `${tier}: zero transient BufferGeometry allocations over 1,000 ticks`).toBe(1);
      expect(
        (matAfter as unknown as { id: number }).id - matIdBefore,
        `${tier}: zero transient Material allocations over 1,000 ticks`,
      ).toBe(1);
      expect(texAfter.id - texIdBefore, `${tier}: zero transient Texture allocations over 1,000 ticks`).toBe(1);
      geoAfter.dispose();
      matAfter.dispose();
      texAfter.dispose();

      drawing.dispose();
    }

    // Also verify blockout buildRoom() over 1,000 ticks
    const blockStage = makeStage("rough");
    const blockCtx = makeCtx(config.seed);
    const blockDrawing = buildRoom(blockStage, blockCtx);
    const blockWorld = emptyWorld(config, config.seed);
    initRoom(blockWorld, blockCtx);

    blockDrawing.draw(blockWorld, makeFrame("rough", 0, 0));
    const blockBase = snapshotSceneResources([blockStage.root, blockStage.scene]);
    expect(blockBase.drawCalls).toBeGreaterThan(0);
    expect(blockBase.drawCalls).toBeLessThanOrEqual(120);

    for (let t = 0; t < TICKS; t++) {
      blockWorld.tick = t;
      const presses = t % 120 === 10 ? [PRESS.chain] : t % 150 === 50 ? [PRESS.beads] : [];
      stepRoom(blockWorld, makeInputs(presses, t), t, blockCtx, "seen");
      blockDrawing.draw(blockWorld, makeFrame("rough", t, (t % 4) * 0.25));
      if (CHECKPOINTS.has(t)) {
        const snap = snapshotSceneResources([blockStage.root, blockStage.scene]);
        expect(snap.geometries, `blockout tick ${t}: zero new geometries`).toEqual(blockBase.geometries);
        expect(snap.materials, `blockout tick ${t}: zero new materials`).toEqual(blockBase.materials);
        expect(snap.textures, `blockout tick ${t}: zero new textures`).toEqual(blockBase.textures);
        expect(snap.drawCalls, `blockout tick ${t}: constant drawCalls`).toBe(blockBase.drawCalls);
      }
    }

    blockDrawing.dispose();
  });
});
