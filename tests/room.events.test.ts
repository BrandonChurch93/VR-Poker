// Room Pass 12 State-Machine, Prop-Event Wiring & Night-Reset Audit:
// - Lamp pull-chain toggle (hand pinch, CHAIN_THING hold, rapid PRESS.chain, swing decay, lamp-out propagation)
// - Wall phone & cradle visual/transform integrity and lamp-level wiring across room events (zero NaN/floating)
// - Ceiling fan on/off transitions, phase/turn accounting, and shutter interpolation
// - Neon sign flicker/buzz state and bead curtain sway/displacement under room events
// - Full night-reset / fresh-night state & visual restoration across nights on both rough and film tiers
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, look } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import {
  CHAIN_THING,
  PRESS,
  SOUND,
  beads,
  beadsAt,
  bedGain,
  door,
  fanTurnTicks,
  initRoom,
  lampPlaces,
  lampState,
  neonAt,
  places,
  shell,
  stepRoom,
  ticksOf,
  timing,
} from "../src/scenes/room";
import {
  buildRoomShapes,
  lightRecordFile,
  loadShapes,
  shapeFile,
  type LightRecord,
  type ShapeSet,
} from "../src/scenes/room/shapes";

const TIERS: readonly ShapeSet[] = ["rough", "film"];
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

const makeLooseThing = (id: string, p: Vec3, v: Vec3, opts: Partial<Pick<Thing, "asleep" | "heldBy">> = {}): Thing => ({
  id,
  kind: "card",
  p: [...p] as Vec3,
  q: [0, 0, 0, 1],
  v: [...v] as Vec3,
  w: [0, 0, 0],
  asleep: opts.asleep ?? false,
  heldBy: opts.heldBy ?? null,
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

const collectLampUniforms = (root: THREE.Object3D): Map<string, number[]> => {
  const result = new Map<string, number[]>();
  const seen = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (seen.has(mat)) continue;
      seen.add(mat);
      const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (!u) continue;
      for (const key of LAMP_LEVEL_UNIFORM_KEYS) {
        if (key in u && typeof u[key].value === "number") {
          const arr = result.get(key) ?? [];
          arr.push(u[key].value as number);
          result.set(key, arr);
        }
      }
    }
  });
  return result;
};

const collectNeonUniforms = (root: THREE.Object3D): number[] => {
  const values: number[] = [];
  const seen = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      if (seen.has(mat)) continue;
      seen.add(mat);
      const u = (mat as unknown as { uniforms?: Record<string, { value: unknown }> }).uniforms;
      if (u && "neonLevel" in u && typeof u.neonLevel.value === "number") {
        values.push(u.neonLevel.value as number);
      }
    }
  });
  return values;
};

const assertTransformsFinite = (root: THREE.Object3D, label: string): void => {
  root.traverse((obj) => {
    const { position: p, rotation: r, scale: s, quaternion: q } = obj;
    for (const v of [p.x, p.y, p.z, r.x, r.y, r.z, s.x, s.y, s.z, q.x, q.y, q.z, q.w]) {
      if (!Number.isFinite(v)) throw new Error(`${label}:${obj.name || obj.type}: non-finite transform`);
    }
    const inst = obj as THREE.InstancedMesh;
    if (inst.isInstancedMesh && inst.instanceMatrix) {
      for (let i = 0; i < inst.instanceMatrix.array.length; i++) {
        if (!Number.isFinite(inst.instanceMatrix.array[i])) {
          throw new Error(`${label}:${obj.name}: non-finite instanceMatrix[${i}]`);
        }
      }
    }
  });
};

const snapshotInstanceMatrices = (mesh: THREE.InstancedMesh): number[] => Array.from(mesh.instanceMatrix.array);

const buildFixture = async (tier: ShapeSet, seed = config.seed) => {
  const stage = makeStage(tier);
  const ctx = makeCtx(seed);
  const shapes = await shapesOf(tier);
  const light = { record: recordOf(tier), map: new THREE.Texture() };
  const drawing = buildRoomShapes(stage, ctx, shapes, light);
  const world = emptyWorld(config, seed);
  initRoom(world, ctx);
  return { stage, ctx, drawing, world };
};

describe("room Pass 12: state machine, prop-event wiring & night-reset audit", () => {
  it("audits lamp pull-chain hand/press toggles, rapid pulls, swing decay, and lamp-out propagation on rough and film", async () => {
    for (const tier of TIERS) {
      const { stage, ctx, drawing, world } = await buildFixture(tier);
      const hz = ctx.clock.tickHz;
      const T = timing.lamp;
      let tick = 0;

      // 1. Hand pinch grab -> pull past pullM -> disarm -> lift under rearmM -> pull again -> release
      const restHandle = lampPlaces(world.room).handle;
      world.hands.right.tracked = true;
      world.hands.right.holds = null;
      world.hands.right.pinch = T.pinchOn + 0.1;
      world.hands.right.wrist.p = [...restHandle] as Vec3;

      // Tick 0: grabs chain, no pull yet
      stepRoom(world, makeInputs([], tick), tick, ctx, "all");
      tick += 1;
      expect(world.room.lamp.chainHeldBy, `${tier}: grab by right hand`).toBe("right");
      expect(world.room.lamp.chainPull).toBe(0);
      expect(world.room.lamp.chainArmed).toBe(true);
      expect(world.room.lamp.on).toBe(true);

      // Tick 1: pull down past pullM -> toggles lamp off, disarms, emits lamp.chain & bed.neon set
      world.sound.events = [];
      world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.pullM - 0.01, restHandle[2]];
      stepRoom(world, makeInputs([], tick), tick, ctx, "all");
      tick += 1;
      expect(world.room.lamp.on, `${tier}: lamp toggled off`).toBe(false);
      expect(world.room.lamp.pulls).toBe(1);
      expect(world.room.lamp.chainArmed).toBe(false);
      expect(world.room.lamp.chainPull).toBeGreaterThanOrEqual(T.pullM);
      expect(lampState(world.room).light).toBe("dimming");
      expect(world.sound.events.some((s) => s.id === SOUND.lampChain)).toBe(true);
      const neonSetOff = world.sound.events.find((s) => s.id === SOUND.neonBed && s.action === "set");
      expect(neonSetOff, `${tier}: neon bed gain rises on lamp-off`).toBeDefined();
      expect(neonSetOff?.gain).toBeCloseTo(1, 6);

      // Tick 2: holding further down must NOT double-trigger while disarmed
      world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.maxPullM - 0.05, restHandle[2]];
      stepRoom(world, makeInputs([], tick), tick, ctx, "all");
      tick += 1;
      expect(world.room.lamp.pulls).toBe(1);
      expect(world.room.lamp.chainPull).toBeCloseTo(T.maxPullM, 9);

      // Tick 3: lift above rearmM -> rearms chain (advance past lamp.chain cooldown so second pull toggles)
      world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.rearmM * 0.5, restHandle[2]];
      for (let w = 0; w < 10; w++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
      }
      expect(world.room.lamp.chainArmed).toBe(true);

      // Pull down again -> toggles lamp back on with its lamp.chain click
      world.hands.right.wrist.p = [restHandle[0], restHandle[1] - T.pullM - 0.01, restHandle[2]];
      stepRoom(world, makeInputs([], tick), tick, ctx, "all");
      tick += 1;
      expect(world.room.lamp.on).toBe(true);
      expect(world.room.lamp.pulls).toBe(2);

      // Release pinch -> lets go, resets chain state, kicks swing, emits lamp.swing
      world.sound.events = [];
      world.hands.right.pinch = T.pinchOff - 0.1;
      stepRoom(world, makeInputs([], tick), tick, ctx, "all");
      tick += 1;
      expect(world.room.lamp.chainHeldBy).toBeNull();
      expect(world.room.lamp.chainPull).toBe(0);
      expect(world.room.lamp.chainArmed).toBe(true);
      expect(world.room.lamp.swingSpeed).not.toBe(0);
      expect(world.sound.events.some((s) => s.id === SOUND.lampSwing)).toBe(true);

      // 2. CHAIN_THING hold lifecycle via left hand (advance past lamp.chain cooldown)
      world.hands.right.tracked = false;
      world.hands.right.wrist.p = [0, 0, 0];
      for (let w = 0; w < 10; w++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
        tick += 1;
      }
      world.hands.left.tracked = true;
      world.hands.left.holds = CHAIN_THING;
      world.hands.left.pinch = 0;
      world.hands.left.wrist.p = [restHandle[0], restHandle[1], restHandle[2]];
      stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
      tick += 1;
      expect(world.room.lamp.chainHeldBy).toBe("left");
      world.hands.left.wrist.p = [restHandle[0], restHandle[1] - T.pullM - 0.01, restHandle[2]];
      stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
      tick += 1;
      expect(world.room.lamp.pulls).toBe(3);
      expect(world.room.lamp.on).toBe(false);
      world.hands.left.holds = null;
      stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
      tick += 1;
      expect(world.room.lamp.chainHeldBy).toBeNull();
      world.hands.left.tracked = false;
      world.hands.left.wrist.p = [0, 0, 0];

      // 3. Rapid repeated PRESS.chain pulls: every pull that toggles lamp.on must also emit lamp.chain (M163 1d)
      const pullsBeforeRapid = world.room.lamp.pulls;
      const chainSoundsBeforeRapid = world.sound.events.filter((e) => e.id === SOUND.lampChain).length;
      for (let i = 0; i < 25; i++) {
        stepRoom(world, makeInputs([PRESS.chain], tick), tick, ctx, "seen");
        tick += 1;
        expect(world.room.lamp.level).toBeGreaterThanOrEqual(0);
        expect(world.room.lamp.level).toBeLessThanOrEqual(1);
        expect(Math.abs(world.room.lamp.swing)).toBeLessThanOrEqual(T.maxSwing + 1e-9);
        expect(Math.abs(world.room.lamp.swingZ)).toBeLessThanOrEqual(T.maxSwing + 1e-9);
        drawing.draw(world, makeFrame(tier, tick, 0.5));
        assertTransformsFinite(stage.root, `${tier}:rapid-pull:${i}`);
      }
      const rapidPullDelta = world.room.lamp.pulls - pullsBeforeRapid;
      const rapidClickDelta = world.sound.events.filter((e) => e.id === SOUND.lampChain).length - chainSoundsBeforeRapid;
      expect(rapidPullDelta).toBeGreaterThan(0);
      expect(rapidPullDelta).toBe(rapidClickDelta);

      // 4. Lamp-out state propagation: ensure lamp is OFF and ramp all the way to 0
      for (let w = 0; w < 10; w++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
      }
      if (world.room.lamp.on) {
        stepRoom(world, makeInputs([PRESS.chain], tick), tick, ctx, "all");
        tick += 1;
      }
      const dimTicks = ticksOf(T.dimSeconds, hz) + 4;
      for (let i = 0; i < dimTicks; i++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
      }
      expect(world.room.lamp.on).toBe(false);
      expect(world.room.lamp.level).toBe(0);
      expect(lampState(world.room).light).toBe("off");
      expect(bedGain(SOUND.neonBed, world.room)).toBeCloseTo(1, 9);

      drawing.draw(world, makeFrame(tier, tick));
      const offUniforms = collectLampUniforms(stage.root);
      // With B1064 merged room draws, fan rod + beads rail share uLampLevel (replacing uRailLampLevel),
      // and on rough room.phone.cradle is merged into room.phone (replacing uCradleLampLevel).
      const minLampUniforms = tier === "rough" ? LAMP_LEVEL_UNIFORM_KEYS.length - 2 : LAMP_LEVEL_UNIFORM_KEYS.length - 1;
      expect(offUniforms.size).toBeGreaterThanOrEqual(minLampUniforms);
      for (const [key, vals] of offUniforms) {
        for (const v of vals) expect(v, `${tier}:${key} at lamp-out`).toBe(0);
      }

      // 5. Swing decay after a knock: must settle cleanly to exact rest (0, 0)
      stepRoom(world, makeInputs([PRESS.knock], tick), tick, ctx, "seen");
      tick += 1;
      expect(lampState(world.room).swinging).toBe(true);
      const maxDecayTicks = hz * 60;
      let settled = false;
      for (let i = 0; i < maxDecayTicks; i++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
        tick += 1;
        if (!lampState(world.room).swinging) {
          settled = true;
          break;
        }
      }
      expect(settled, `${tier}: lamp swing decays to rest`).toBe(true);
      expect(world.room.lamp.swing).toBe(0);
      expect(world.room.lamp.swingSpeed).toBe(0);
      expect(world.room.lamp.swingZ).toBe(0);
      expect(world.room.lamp.swingZSpeed).toBe(0);

      drawing.draw(world, makeFrame(tier, tick));
      const swingingGroup = stage.root.getObjectByName("room.lamp.swinging")!;
      expect(Math.abs(swingingGroup.rotation.x)).toBe(0);
      expect(Math.abs(swingingGroup.rotation.z)).toBe(0);

      drawing.dispose();
    }
  });

  it("audits wall phone and cradle alignment, grounding, lamp-level wiring, and transform stability across room events on rough and film", async () => {
    const phoneRow = places.find((p) => p.id === "phone");
    expect(phoneRow).toBeDefined();

    for (const tier of TIERS) {
      const { stage, ctx, drawing, world } = await buildFixture(tier);
      const phoneGroup = drawing.parts["room.phone"];
      expect(phoneGroup, `${tier}: room.phone part group`).toBeDefined();

      let phoneMesh: THREE.Mesh | undefined;
      stage.root.traverse((c) => {
        if (!phoneMesh && (c as THREE.Mesh).isMesh && c.name.split("+").includes("room.phone")) {
          phoneMesh = c as THREE.Mesh;
        }
      });
      const cradleMesh = phoneGroup.children.find((c) => (c as THREE.Mesh).isMesh && c.name === "room.phone.cradle") as
        | THREE.Mesh
        | undefined;
      expect(phoneMesh, `${tier}: room.phone mesh`).toBeDefined();
      if (tier === "rough") {
        expect(cradleMesh, `${tier}: cradle merged into room.phone`).toBeUndefined();
        expect(phoneMesh!.geometry.getAttribute("aPhoneCradle")).toBeDefined();
      } else {
        expect(cradleMesh, `${tier}: room.phone.cradle mesh`).toBeDefined();
      }

      // Draw at initial rest (lamp on)
      drawing.draw(world, makeFrame(tier, 0));
      stage.root.updateMatrixWorld(true);
      assertTransformsFinite(phoneGroup, `${tier}:phone-init`);

      let phoneBox: THREE.Box3;
      const propTag = phoneMesh!.geometry.getAttribute("aRoomProp") as THREE.BufferAttribute | undefined;
      if (propTag) {
        // Merged baked-props mesh: isolate room.phone vertices (aRoomProp == 7).
        phoneMesh!.updateWorldMatrix(true, false);
        const pos = phoneMesh!.geometry.getAttribute("position") as THREE.BufferAttribute;
        const v = new THREE.Vector3();
        phoneBox = new THREE.Box3();
        for (let i = 0; i < pos.count; i++) {
          if (Math.round(propTag.getX(i)) !== 7) continue;
          v.fromBufferAttribute(pos, i).applyMatrix4(phoneMesh!.matrixWorld);
          phoneBox.expandByPoint(v);
        }
      } else {
        phoneBox = new THREE.Box3().setFromObject(phoneMesh!);
      }
      expect(phoneBox.isEmpty()).toBe(false);
      // Grounded on back wall (shell.zBack) with no floating gap
      expect(Math.abs(phoneBox.min.z - shell.zBack)).toBeLessThan(0.06);

      if (cradleMesh) {
        // Cradle sits at phoneRow.at and hugs the wall phone (zero floating/detachment)
        expect(cradleMesh.position.x).toBeCloseTo(phoneRow!.at[0], 6);
        expect(cradleMesh.position.y).toBeCloseTo(phoneRow!.at[1], 6);
        expect(cradleMesh.position.z).toBeCloseTo(phoneRow!.at[2], 6);

        const cradleBox = new THREE.Box3().setFromObject(cradleMesh);
        expect(cradleBox.isEmpty()).toBe(false);
        expect(cradleBox.intersectsBox(phoneBox), `${tier}: cradle hugs phone mesh`).toBe(true);
        expect(cradleBox.min.x).toBeGreaterThanOrEqual(phoneBox.min.x - 0.05);
        expect(cradleBox.max.x).toBeLessThanOrEqual(phoneBox.max.x + 0.05);
        expect(cradleBox.min.y).toBeGreaterThanOrEqual(phoneBox.min.y - 0.05);
        expect(cradleBox.max.y).toBeLessThanOrEqual(phoneBox.max.y + 0.05);
      }

      const baselinePhonePos = phoneMesh!.position.clone();
      const baselineCradlePos = cradleMesh?.position.clone() ?? null;
      const baselineCradleRot = cradleMesh?.rotation.clone() ?? null;

      const phoneLampUniform = cradleMesh
        ? (cradleMesh.material as unknown as { uniforms: { uCradleLampLevel: { value: number } } }).uniforms.uCradleLampLevel
        : (phoneMesh!.material as unknown as { uniforms: { lampLevel: { value: number } } }).uniforms.lampLevel;
      expect(phoneLampUniform.value).toBe(1);

      // Trigger lamp-off, lamp-knock, bead sway, fan off, neon flicker, and standins diagnostic
      const hz = ctx.clock.tickHz;
      let tick = 0;
      stepRoom(world, makeInputs([PRESS.chain, PRESS.knock, PRESS.beads], tick), tick, ctx, "all");
      tick += 1;
      world.room.fan.on = false;
      for (let i = 0; i < ticksOf(timing.lamp.dimSeconds, hz) + 2; i++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
      }
      drawing.draw(world, makeFrame(tier, tick, 0.4, null, "standins"));
      assertTransformsFinite(phoneGroup, `${tier}:phone-standins`);
      drawing.draw(world, makeFrame(tier, tick, 0.4, null, "none"));
      assertTransformsFinite(phoneGroup, `${tier}:phone-dark`);
      expect(phoneLampUniform.value).toBe(0);

      // Toggle lamp back on and verify cradle lamp uniform restores to 1 with zero transform drift
      stepRoom(world, makeInputs([PRESS.chain], tick), tick, ctx, "all");
      tick += 1;
      for (let i = 0; i < ticksOf(timing.lamp.brightenSeconds, hz) + 2; i++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
      }
      drawing.draw(world, makeFrame(tier, tick));
      expect(phoneLampUniform.value).toBe(1);
      expect(phoneMesh!.position.distanceTo(baselinePhonePos)).toBe(0);
      if (cradleMesh && baselineCradlePos && baselineCradleRot) {
        expect(cradleMesh.position.distanceTo(baselineCradlePos)).toBe(0);
        expect(cradleMesh.rotation.x).toBe(baselineCradleRot.x);
        expect(cradleMesh.rotation.y).toBe(baselineCradleRot.y);
        expect(cradleMesh.rotation.z).toBe(baselineCradleRot.z);
      }

      drawing.dispose();
    }
  });

  it("audits ceiling fan on/off transitions, turn accounting, and shutter interpolation on rough and film", async () => {
    for (const tier of TIERS) {
      const { stage, ctx, drawing, world } = await buildFixture(tier);
      const hz = ctx.clock.tickHz;
      const turnTicks = fanTurnTicks(hz);
      const rotor = stage.root.getObjectByName("room.fan.rotor")!;
      expect(rotor, `${tier}: room.fan.rotor`).toBeDefined();

      // 1. Run ON for 2 full turns + 15 ticks in "all" mode
      let tick = 0;
      let fanTickSounds = 0;
      for (let i = 0; i < turnTicks * 2 + 15; i++) {
        world.sound.events = [];
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
        fanTickSounds += world.sound.events.filter((s) => s.id === SOUND.fanTick).length;
        expect(world.room.fan.angle).toBeGreaterThanOrEqual(0);
        expect(world.room.fan.angle).toBeLessThan(TAU);
      }
      expect(world.room.fan.turns).toBe(2);
      expect(world.room.fan.phase).toBe(15);
      expect(fanTickSounds).toBe(2);

      // Shutter interpolation while ON advances rotor.rotation.y smoothly
      drawing.draw(world, makeFrame(tier, tick, 0));
      const rotShutter0 = rotor.rotation.y;
      drawing.draw(world, makeFrame(tier, tick, 0.5, world));
      const rotShutterHalf = rotor.rotation.y;
      expect(rotShutterHalf).toBeCloseTo(rotShutter0 + (world.room.fan.speed * 0.5) / hz, 9);

      // 2. Turn fan OFF: phase, angle, turns freeze and zero fan.tick rows emit
      world.room.fan.on = false;
      const frozenPhase = world.room.fan.phase;
      const frozenAngle = world.room.fan.angle;
      const frozenTurns = world.room.fan.turns;
      let offTickSounds = 0;
      for (let i = 0; i < turnTicks * 2; i++) {
        world.sound.events = [];
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
        offTickSounds += world.sound.events.filter((s) => s.id === SOUND.fanTick).length;
      }
      expect(world.room.fan.phase).toBe(frozenPhase);
      expect(world.room.fan.angle).toBe(frozenAngle);
      expect(world.room.fan.turns).toBe(frozenTurns);
      expect(offTickSounds).toBe(0);

      // While OFF, shutter > 0 must NOT advance rotor.rotation.y
      drawing.draw(world, makeFrame(tier, tick, 0.75, world));
      expect(rotor.rotation.y).toBe(frozenAngle);

      // 3. Turn fan back ON: resumes seamlessly from frozen phase/turns
      world.room.fan.on = true;
      const remaining = turnTicks - frozenPhase;
      let resumeTickSounds = 0;
      for (let i = 0; i < remaining; i++) {
        world.sound.events = [];
        stepRoom(world, makeInputs([], tick), tick, ctx, "all");
        tick += 1;
        resumeTickSounds += world.sound.events.filter((s) => s.id === SOUND.fanTick).length;
      }
      expect(world.room.fan.turns).toBe(frozenTurns + 1);
      expect(world.room.fan.phase).toBe(0);
      expect(resumeTickSounds).toBe(1);

      // 4. Speed scaling / ramp check across shutter
      const nominalSpeed = world.room.fan.speed;
      for (const factor of [0, 0.25, 0.5, 1, 2]) {
        world.room.fan.speed = nominalSpeed * factor;
        drawing.draw(world, makeFrame(tier, tick, 0.5, world));
        expect(Number.isFinite(rotor.rotation.y)).toBe(true);
        expect(rotor.rotation.y).toBeCloseTo(world.room.fan.angle + (world.room.fan.speed * 0.5) / hz, 9);
      }

      drawing.dispose();
    }
  });

  it("audits neon sign flicker/buzz state and bead curtain sway/displacement under room events on rough and film", async () => {
    for (const tier of TIERS) {
      const { stage, ctx, drawing, world } = await buildFixture(tier);
      const hz = ctx.clock.tickHz;

      // --- Neon flicker & buzz ---
      const flickerTick = world.room.neon.nextFlickerAt;
      expect(flickerTick).toBeGreaterThan(0);

      // Jump directly to flickerTick (keeping lamp on at full level)
      world.sound.events = [];
      stepRoom(world, makeInputs([], flickerTick), flickerTick, ctx, "seen");
      expect(world.room.neon.flickerFrom).toBe(flickerTick + 1);
      expect(world.room.neon.flickerUntil).toBeGreaterThan(flickerTick + 1);
      expect(world.room.neon.nextFlickerAt).toBeGreaterThan(world.room.neon.flickerUntil);
      expect(world.room.neon.level).toBeCloseTo(1 - timing.neon.depth, 6);
      expect(world.sound.events.some((s) => s.id === SOUND.neonFlicker && s.at?.[0] === neonAt[0])).toBe(true);

      // Rendered neon uniforms & tubeGlow reflect the stutter drop
      drawing.draw(world, makeFrame(tier, flickerTick + 1));
      const stutterUniforms = collectNeonUniforms(stage.root);
      expect(stutterUniforms.length).toBeGreaterThan(0);
      for (const v of stutterUniforms) expect(v).toBeCloseTo(1 - timing.neon.depth, 6);

      // Pull lamp off mid-stutter: stutter depth scales down with lamp.level and buzz gain rises
      let tick = flickerTick + 1;
      stepRoom(world, makeInputs([PRESS.chain], tick), tick, ctx, "seen");
      tick += 1;
      for (let i = 0; i < ticksOf(timing.lamp.dimSeconds, hz) + 2; i++) {
        stepRoom(world, makeInputs([], tick), tick, ctx, "seen");
        tick += 1;
      }
      expect(world.room.lamp.level).toBe(0);
      expect(world.room.neon.level).toBe(1);
      expect(bedGain(SOUND.neonBed, world.room)).toBeCloseTo(1, 9);

      // Even past nextFlickerAt, no new neon flicker starts while lamp is off
      const blockedFlickerTick = world.room.neon.nextFlickerAt;
      world.sound.events = [];
      stepRoom(world, makeInputs([], blockedFlickerTick), blockedFlickerTick, ctx, "seen");
      expect(world.room.neon.level).toBe(1);
      expect(world.sound.events.some((s) => s.id === SOUND.neonFlicker)).toBe(false);

      // Turning neon off zeroes neon.level and tubeGlow dims to tubeWhenOff
      world.room.neon.on = false;
      stepRoom(world, makeInputs([], blockedFlickerTick + 1), blockedFlickerTick + 1, ctx, "seen");
      expect(world.room.neon.level).toBe(0);
      drawing.draw(world, makeFrame(tier, blockedFlickerTick + 2));
      for (const v of collectNeonUniforms(stage.root)) expect(v).toBe(0);
      const tubeMesh = stage.root.getObjectByName("room.neon-sign.tube") as THREE.Mesh;
      const tubeBase = new THREE.Color(look.lightGroups.neon.tube);
      const tubeMat = tubeMesh.material as THREE.MeshBasicMaterial;
      expect(tubeMat.color.r).toBeCloseTo(tubeBase.r * look.lightGroups.neon.tubeWhenOff, 5);

      // --- Bead curtain sway/displacement ---
      const curtain = stage.root.getObjectByName("room.beads.strands") as THREE.InstancedMesh;
      const rail = (stage.root.getObjectByName("room.beads.rail") ??
        stage.root.getObjectByName("room.fan+room.beads.rail")) as THREE.Mesh;
      expect(curtain).toBeDefined();
      expect(curtain.count).toBe(beads.strands);
      expect(rail).toBeDefined();

      // Snapshot rest matrices
      world.room.beads.swing = 0;
      world.room.beads.swingSpeed = 0;
      world.room.beads.touched = false;
      world.room.beads.nextStirAt = 100000;
      drawing.draw(world, makeFrame(tier, 0));
      const restMatrices = snapshotInstanceMatrices(curtain);
      const restRailPos = rail.position.clone();

      // 1. PRESS.beads displaces curtain and emits beads.click on leading edge only
      world.sound.events = [];
      stepRoom(world, makeInputs([PRESS.beads], 10), 10, ctx, "seen");
      expect(world.room.beads.swing).not.toBe(0);
      expect(world.room.beads.touched).toBe(true);
      expect(world.sound.events.filter((s) => s.id === SOUND.beadsClick).length).toBe(1);

      // Sustained press on next tick does NOT double-emit beads.click
      world.sound.events = [];
      stepRoom(world, makeInputs([PRESS.beads], 11), 11, ctx, "seen");
      expect(world.sound.events.filter((s) => s.id === SOUND.beadsClick).length).toBe(0);

      drawing.draw(world, makeFrame(tier, 12));
      const swayedMatrices = snapshotInstanceMatrices(curtain);
      expect(swayedMatrices).not.toEqual(restMatrices);
      expect(rail.position.distanceTo(restRailPos)).toBe(0);
      assertTransformsFinite(drawing.parts["room.beads"], `${tier}:beads-sway`);

      // 2. Heavy repeated presses clamp cleanly at +-timing.beads.maxSwing
      for (let i = 0; i < 40; i++) {
        stepRoom(world, makeInputs([PRESS.beads], 12 + i), 12 + i, ctx, "seen");
        expect(Math.abs(world.room.beads.swing)).toBeLessThanOrEqual(timing.beads.maxSwing + 1e-9);
      }

      // 3. Decay back to exact rest (0, 0) restores every InstancedMesh strand matrix bit-for-bit
      let t = 60;
      let beadsSettled = false;
      for (let i = 0; i < hz * 30; i++) {
        stepRoom(world, makeInputs([], t), t, ctx, "seen");
        t += 1;
        if (world.room.beads.swing === 0 && world.room.beads.swingSpeed === 0) {
          beadsSettled = true;
          break;
        }
      }
      expect(beadsSettled, `${tier}: beads decay to rest`).toBe(true);
      drawing.draw(world, makeFrame(tier, t));
      expect(snapshotInstanceMatrices(curtain)).toEqual(restMatrices);

      // 4. Loose awake unheld thing passing through doorway pushes beads; asleep/held thing does not
      world.things.list = [
        makeLooseThing("card.asleep", [beadsAt[0], door.height * 0.5, beadsAt[2]], [0, 0, 2], { asleep: true }),
        makeLooseThing("card.held", [beadsAt[0], door.height * 0.5, beadsAt[2]], [0, 0, 2], { heldBy: "left" }),
      ];
      stepRoom(world, makeInputs([], t), t, ctx, "seen");
      t += 1;
      expect(world.room.beads.swing).toBe(0);

      world.sound.events = [];
      world.things.list = [
        makeLooseThing("card.fly", [beadsAt[0], door.height * 0.5, beadsAt[2]], [0, 0, 2.5]),
      ];
      stepRoom(world, makeInputs([], t), t, ctx, "seen");
      t += 1;
      expect(world.room.beads.swing).toBeGreaterThan(0);
      expect(world.sound.events.some((s) => s.id === SOUND.beadsClick)).toBe(true);
      world.things.list = [];

      // 5. Draught at nextStirAt kicks swingSpeed and reschedules nextStirAt
      const stirAt = 100000;
      world.room.beads.swing = 0;
      world.room.beads.swingSpeed = 0;
      world.room.beads.touched = false;
      world.sound.events = [];
      stepRoom(world, makeInputs([], stirAt), stirAt, ctx, "seen");
      expect(world.room.beads.swingSpeed).not.toBe(0);
      expect(world.room.beads.nextStirAt).toBeGreaterThan(stirAt);
      expect(world.sound.events.some((s) => s.id === SOUND.beadsClick && s.gain === 0.35)).toBe(true);

      drawing.dispose();
    }
  });

  it("restores full fresh-night state and visuals with zero stale timers or angles across night resets on rough and film", async () => {
    for (const tier of TIERS) {
      const seedA = config.seed;
      const seedB = config.seed + 777;
      const { stage, ctx: ctx1, drawing, world } = await buildFixture(tier, seedA);

      // Capture clean Night 1 baseline at tick 0 and after 300 ticks
      const baselineRoomTick0 = structuredClone(world.room);
      drawing.draw(world, makeFrame(tier, 0, 0, null, "none", seedA));
      const swingingGroup = stage.root.getObjectByName("room.lamp.swinging")!;
      const rotor = stage.root.getObjectByName("room.fan.rotor")!;
      const pull = drawing.parts["room.lamp-chain"].children[0]!;
      const curtain = stage.root.getObjectByName("room.beads.strands") as THREE.InstancedMesh;
      const baselineCurtain = snapshotInstanceMatrices(curtain);
      const baselineUniforms = collectLampUniforms(stage.root);

      const freshWorld = emptyWorld(config, seedA);
      const freshCtx = makeCtx(seedA);
      initRoom(freshWorld, freshCtx);
      for (let t = 0; t < 300; t++) stepRoom(freshWorld, makeInputs([], t), t, freshCtx, "all");
      const baselineRoomTick300 = structuredClone(freshWorld.room);

      // Heavily dirty Night 1 state: pulls, knocks, lamp off, fan off mid-turn, beads mid-sway,
      // neon mid-flicker & off, marks populated, chain held
      const fanOffTick = fanTurnTicks(ctx1.clock.tickHz) + 10;
      const dirtyTicks = Math.max(180, fanOffTick + 30);
      world.room.marks.push({ kind: "spill", at: [0.1, 0.75, 0.1], size: 0.08, tick: 12 });
      for (let t = 0; t < dirtyTicks; t++) {
        const presses: string[] = [];
        if (t === 5 || t === 15 || t === 25) presses.push(PRESS.chain);
        if (t === 10 || t === 20) presses.push(PRESS.knock);
        if (t === 15 || t === 30) presses.push(PRESS.beads);
        if (t === fanOffTick) world.room.fan.on = false;
        if (t === 80) world.room.neon.on = false;
        stepRoom(world, makeInputs(presses, t), t, ctx1, "all");
      }
      world.room.lamp.chainHeldBy = "right";
      world.room.lamp.chainPull = 0.05;
      world.room.lamp.chainArmed = false;
      world.room.lamp.touched = true;
      world.room.neon.flickerFrom = 42;
      world.room.neon.flickerUntil = 999;
      drawing.draw(world, makeFrame(tier, 180, 0.5, null, "none", seedA));

      // Verify Night 1 is genuinely dirty before reset
      expect(world.room.lamp.pulls).toBeGreaterThan(0);
      expect(world.room.lamp.on).toBe(false);
      expect(world.room.fan.on).toBe(false);
      expect(world.room.fan.turns).toBeGreaterThan(0);
      expect(world.room.neon.on).toBe(false);
      expect(world.room.marks.length).toBe(1);

      // Night 2 reset with same seed on the SAME world & SAME mounted RoomDrawing
      const freshEmpty = emptyWorld(config, seedA);
      world.hands = freshEmpty.hands;
      world.things = freshEmpty.things;
      world.sound.events = [];
      const ctx2 = makeCtx(seedA);
      initRoom(world, ctx2);

      // Bit-exact match to fresh Night 1 at tick 0
      expect(world.room, `${tier}: night-2 reset matches fresh tick-0 room`).toEqual(baselineRoomTick0);

      drawing.draw(world, makeFrame(tier, 0, 0, null, "none", seedA));
      assertTransformsFinite(stage.root, `${tier}:night-2-tick-0`);
      expect(Math.abs(swingingGroup.rotation.x)).toBe(0);
      expect(Math.abs(swingingGroup.rotation.z)).toBe(0);
      expect(rotor.rotation.y).toBe(0);
      expect(pull.position.y).toBeCloseTo(lampPlaces(world.room).handle[1], 6);
      expect(snapshotInstanceMatrices(curtain)).toEqual(baselineCurtain);
      expect(collectLampUniforms(stage.root)).toEqual(baselineUniforms);

      // Stepping Night 2 forward 300 ticks must match fresh Night 1 bit-for-bit (zero timer drift)
      for (let t = 0; t < 300; t++) stepRoom(world, makeInputs([], t), t, ctx2, "all");
      expect(world.room, `${tier}: night-2 300-tick trajectory matches fresh night`).toEqual(baselineRoomTick300);

      // Night 3 reset with a different seed: zero stale dynamic state, fresh seeded timers
      const ctx3 = makeCtx(seedB);
      world.seed = seedB;
      initRoom(world, ctx3);
      expect(world.room.lamp.on).toBe(true);
      expect(world.room.lamp.level).toBe(1);
      expect(world.room.lamp.swing).toBe(0);
      expect(world.room.lamp.swingZ).toBe(0);
      expect(world.room.lamp.pulls).toBe(0);
      expect(world.room.lamp.chainHeldBy).toBeNull();
      expect(world.room.fan.on).toBe(true);
      expect(world.room.fan.phase).toBe(0);
      expect(world.room.fan.turns).toBe(0);
      expect(world.room.fan.angle).toBe(0);
      expect(world.room.beads.swing).toBe(0);
      expect(world.room.beads.swingSpeed).toBe(0);
      expect(world.room.neon.on).toBe(true);
      expect(world.room.neon.level).toBe(1);
      expect(world.room.neon.flickerFrom).toBe(0);
      expect(world.room.neon.flickerUntil).toBe(0);
      expect(world.room.marks).toEqual([]);
      expect(world.room.radio.pieceId).toBeNull();

      drawing.dispose();
    }
  });
});
