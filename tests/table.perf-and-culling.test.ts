/**
 * Table & Props Pass 14 — 1,000-Tick Zero-GPU-Allocation, Draw-Call Stability &
 * 360-Degree VR Frustum-Culling Audit.
 *
 * Audits `src/scenes/table/` across a 1,000-tick live gameplay loop (multi-hand deal, draw,
 * bet/raise/fold, roll break, top-up, pot transfer, loose bills, lighter/ashtray/dice/glass
 * interactions, and hand resets) on both `film` and `rough` tiers (real GLBs + stand-ins):
 *   1. Zero per-tick BufferGeometry / Material / Texture / InstancedBufferAttribute allocations
 *      during `step()` / `draw()`.
 *   2. Strictly bounded draw-call count and instanced card/stack/bill mesh counts across all
 *      1,000 ticks, with zero leaked meshes.
 *   3. 360-degree VR frustum-culling safety across 72 yaw/pitch camera headings: precomputed
 *      finite boundingBox and boundingSphere on every static/merged/prop geometry, and
 *      `frustumCulled = false` on all dynamic instanced meshes so zero visible props falsely
 *      vanish in VR.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import {
  emptyWorld,
  stillInputs,
  type Ctx,
  type FrameInfo,
  type Stage,
  type Thing,
  type World,
} from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card, GameEvent, SeatName, TableView } from "../src/game/events";
import {
  CARD_COUNT,
  SEATS,
  SEAT_NAMES,
  TABLE,
  layAt,
  makeThing,
  qAxis,
  qLying,
  qMul,
  system,
  thingById,
} from "../src/scenes/table";
import { buildTable, disposeTable } from "../src/scenes/table/draw";

const TIERS: readonly Stage["tier"][] = ["film", "rough"];
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;
const clock = clockNumbers();
const TOTAL_TICKS = 1000;

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(95, 1, 0.05, 30),
  tier,
  standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
});

const allMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
  });
  return out;
};

const isEffectivelyVisible = (obj: THREE.Object3D): boolean => {
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
};

/** Counts WebGL draw calls that Three.js will submit for the current scene graph. */
const countDrawCalls = (root: THREE.Object3D): number => {
  let calls = 0;
  root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh) return;
    const mesh = o as THREE.Mesh;
    if (!isEffectivelyVisible(mesh)) return;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) {
      const im = mesh as THREE.InstancedMesh;
      if (im.count <= 0) return;
      calls += Array.isArray(im.material) ? Math.max(1, im.geometry.groups.length) : 1;
    } else {
      calls += Array.isArray(mesh.material) ? Math.max(1, mesh.geometry.groups.length) : 1;
    }
  });
  return calls;
};

interface ResourceSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  instancedMeshes: Set<THREE.InstancedMesh>;
  instancedAttrs: Set<THREE.BufferAttribute>;
}

const TEXTURE_SLOTS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
] as const;

const snapshotResources = (root: THREE.Object3D): ResourceSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes = new Set<THREE.InstancedMesh>();
  const instancedAttrs = new Set<THREE.BufferAttribute>();
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh) {
      const im = o as THREE.InstancedMesh;
      instancedMeshes.add(im);
      instancedAttrs.add(im.instanceMatrix);
    }
    if ((o as THREE.Mesh).isMesh) {
      const m = o as THREE.Mesh;
      if (m.geometry) {
        geometries.add(m.geometry);
        for (const attr of Object.values(m.geometry.attributes)) {
          if (attr instanceof THREE.InstancedBufferAttribute) instancedAttrs.add(attr);
        }
      }
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        materials.add(mat);
        const rec = mat as unknown as Record<string, unknown>;
        for (const slot of TEXTURE_SLOTS) {
          const tex = rec[slot];
          if (tex instanceof THREE.Texture) textures.add(tex);
        }
      }
    }
  });
  return { geometries, materials, textures, instancedMeshes, instancedAttrs };
};

/** Parses a real shipped GLB from `public/models/table/` in headless Node. */
const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const abs = resolve(process.cwd(), relPath);
  const buf = readFileSync(abs);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const loader = new GLTFLoader();
  return new Promise((res, rej) => {
    loader.parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej);
  });
};

/** Stubs window + GLTFLoader.prototype.loadAsync to serve the real shipped GLBs from disk. */
const mountRealGlbLoader = (tier: Stage["tier"]) => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  const set = tier === "film" ? "film" : "rough";
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    if (url.includes("table_props.")) {
      return parseGlbFromDisk(`public/models/table/table_props.${set}.glb`) as never;
    }
    return parseGlbFromDisk(`public/models/table/table.${set}.glb`) as never;
  });
};

const makeView = (seatHands: Record<SeatName, Card[]>): TableView =>
  ({
    order: [...SEAT_NAMES],
    seats: Object.fromEntries(
      SEAT_NAMES.map((seat) => [seat, { cards: seatHands[seat].map((c) => ({ ...c })) }]),
    ),
  }) as unknown as TableView;

const deckForHand = (seed: number, handIdx: number): Card[] => {
  const deck = freshDeck();
  const stream = createRandom(seed + handIdx * 131).stream(`perf.hand.${handIdx}`);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = stream.int(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

/**
 * Drives a deterministic 1,000-tick live gameplay loop exercising:
 * - Multiple complete hands (ante -> deal -> bet/raise/call/fold -> draw swap -> showdown -> pot pull -> reset)
 * - Roll breaks & man top-ups (growing active stack count mid-game)
 * - Loose bills spawned on the felt
 * - Interactive loose props: lighter, ashtray, dice, and whiskey glasses grabbed, moved, tilted, and tossed
 */
const runThousandTickAudit = async (tier: Stage["tier"], useRealGlbs: boolean) => {
  if (useRealGlbs) mountRealGlbLoader(tier);

  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  const stage = makeStage(tier);
  await buildTable(stage, ctx);

  // Spy on every Three.js GPU-resource allocation entry point AFTER buildTable (including tick 0).
  const setAttrSpy = vi.spyOn(THREE.BufferGeometry.prototype, "setAttribute");
  const geomCloneSpy = vi.spyOn(THREE.BufferGeometry.prototype, "clone");
  const setUsageSpy = vi.spyOn(THREE.BufferAttribute.prototype, "setUsage");
  const matSetValuesSpy = vi.spyOn(THREE.Material.prototype, "setValues");
  const matCloneSpy = vi.spyOn(THREE.Material.prototype, "clone");
  const texCloneSpy = vi.spyOn(THREE.Texture.prototype, "clone");

  const inputs = stillInputs(0, config);
  const HAND_CYCLE = 200; // 5 full hands across 1,000 ticks

  let maxDrawCalls = 0;
  let minDrawCalls = Infinity;
  let maxStacks = 0;
  let maxBills = 0;
  let maxCards = 0;
  let minCards = Infinity;
  let baselineMeshCount = -1;
  let baselineRes: ResourceSnapshot | null = null;
  let billsSpawned = 0;

  // Keep references to interactive props for lighter/ashtray/dice/glass interactions.
  const findProp = (kind: string): Thing | undefined => world.things.list.find((t) => t.kind === kind);

  let currentHands: Record<SeatName, Card[]> | null = null;
  let currentDeck: Card[] = [];

  for (let tick = 0; tick < TOTAL_TICKS; tick++) {
    const handIdx = Math.floor(tick / HAND_CYCLE);
    const localTick = tick % HAND_CYCLE;
    const events: GameEvent[] = [];

    // ---- Hand lifecycle events ----
    if (localTick === 0) {
      currentDeck = deckForHand(config.seed, handIdx);
      currentHands = {
        You: currentDeck.slice(0, 5),
        Sal: currentDeck.slice(5, 10),
        Donnie: currentDeck.slice(10, 15),
        Vince: currentDeck.slice(15, 20),
      };
      world.game.view = makeView(currentHands);
      for (const seat of SEAT_NAMES) {
        events.push({ kind: "ante_paid", seat, stacks: config.game.anteStacks } as GameEvent);
      }
      events.push({ kind: "deal_started" } as GameEvent);
    } else if (localTick === 2) {
      events.push({ kind: "deal_done", tick, hand: handIdx, seatsDealt: [...SEAT_NAMES] } as unknown as GameEvent);
    } else if (localTick === 45) {
      events.push({ kind: "turn_started", seat: "Sal" } as GameEvent);
      events.push({ kind: "move", seat: "Sal", move: "bet", stacks: 2, stacksSlidBack: 0 } as GameEvent);
      events.push({ kind: "turn_started", seat: "Donnie" } as GameEvent);
      events.push({ kind: "move", seat: "Donnie", move: "call", stacks: 2, stacksSlidBack: 0 } as GameEvent);
    } else if (localTick === 60) {
      events.push({ kind: "turn_started", seat: "Vince" } as GameEvent);
      events.push({ kind: "move", seat: "Vince", move: "raise", stacks: 3, stacksSlidBack: 0 } as GameEvent);
      if (handIdx === 1) {
        // Trigger a roll break mid-game to verify stack instanced buffer never grows/allocates.
        events.push({ kind: "roll_broken" } as GameEvent);
      } else if (handIdx === 2) {
        // Trigger a man top-up mid-game.
        events.push({ kind: "man_tops_up", man: "Sal", dollars: config.game.stackValue * 4 } as GameEvent);
      }
    } else if (localTick === 85 && currentHands) {
      // Draw phase: replace 2 cards for Sal and 1 card for Donnie.
      currentHands.Sal = [currentHands.Sal[0], currentHands.Sal[1], currentHands.Sal[2], currentDeck[20], currentDeck[21]];
      currentHands.Donnie = [currentHands.Donnie[0], currentHands.Donnie[1], currentHands.Donnie[2], currentHands.Donnie[3], currentDeck[22]];
      world.game.view = makeView(currentHands);
      events.push({ kind: "cards_swapped", seat: "Sal", count: 2 } as GameEvent);
      events.push({ kind: "cards_swapped", seat: "Donnie", count: 1 } as GameEvent);
      // Spawn a couple of loose bills on the felt to exercise `every bill` instancing.
      if (billsSpawned < 8) {
        const b = makeThing(world.things, "bill", [0.05 * ((billsSpawned % 3) - 1), TABLE.feltY + 0.002, 0.04], {
          id: `bill.test.${billsSpawned}`,
        });
        layAt(world.things, b, b.p[0], b.p[2], qLying(billsSpawned * 0.4));
        billsSpawned++;
      }
    } else if (localTick === 120) {
      events.push({ kind: "move", seat: "Donnie", move: "fold", stacks: 0, stacksSlidBack: 0 } as GameEvent);
      events.push({ kind: "move", seat: "You", move: "call", stacks: 3, stacksSlidBack: 0 } as GameEvent);
    } else if (localTick === 145) {
      events.push({ kind: "hand_shown", seat: "Sal" } as GameEvent);
      events.push({ kind: "hand_shown", seat: "Vince" } as GameEvent);
      events.push({ kind: "hand_shown", seat: "You" } as GameEvent);
      const winner = SEAT_NAMES[handIdx % SEAT_NAMES.length];
      events.push({ kind: "pot_pushed", tick, hand: handIdx, to: [winner] } as unknown as GameEvent);
    } else if (localTick === 180) {
      events.push({ kind: "hand_ended" } as GameEvent);
    }

    // ---- Loose prop interactions: lighter, ashtray, dice, whiskey glass ----
    const lighter = findProp("lighter");
    const ashtray = findProp("ashtray");
    const die = findProp("die");
    const glassYou = thingById(world.things, "glass.You");

    if (localTick === 30 && lighter) {
      // Grab lighter with right hand and lift it.
      world.hands.right.holds = lighter.id;
      world.hands.right.wrist.p = [lighter.p[0], TABLE.feltY + 0.14, lighter.p[2]];
    } else if (localTick === 38 && lighter) {
      // Move and release lighter onto the felt.
      world.hands.right.wrist.p = [0.12, TABLE.feltY + 0.12, 0.24];
      world.hands.right.holds = null;
    } else if (localTick === 70 && die) {
      // Toss a die across the felt.
      world.hands.left.holds = die.id;
      world.hands.left.wrist.p = [-0.12, TABLE.feltY + 0.12, 0.26];
    } else if (localTick === 75 && die) {
      world.hands.left.wrist.p = [-0.04, TABLE.feltY + 0.14, 0.18];
      world.hands.left.holds = null;
    } else if (localTick === 105 && ashtray) {
      // Nudge ashtray slightly and release.
      world.hands.right.holds = ashtray.id;
      world.hands.right.wrist.p = [ashtray.p[0], TABLE.feltY + 0.08, ashtray.p[2]];
    } else if (localTick === 110 && ashtray) {
      world.hands.right.holds = null;
    } else if (localTick === 130 && glassYou) {
      // Lift whiskey glass and tilt slightly, then set back down upright.
      world.hands.left.holds = glassYou.id;
      world.hands.left.wrist.p = [glassYou.p[0], TABLE.feltY + 0.14, glassYou.p[2]];
      world.hands.left.wrist.q = qMul([0, 0, 0, 1], qAxis([0, 0, 1], 0.25));
    } else if (localTick === 138 && glassYou) {
      world.hands.left.wrist.q = [0, 0, 0, 1];
      world.hands.left.wrist.p = [glassYou.p[0], TABLE.feltY + 0.06, glassYou.p[2]];
      world.hands.left.holds = null;
    }

    world.game.happenings = events;
    system.step(world, inputs, tick, ctx);
    system.draw!(world, FRAME);

    // 1. Check draw-call count and instanced counts every tick.
    const calls = countDrawCalls(stage.root);
    if (calls > maxDrawCalls) maxDrawCalls = calls;
    if (calls < minDrawCalls) minDrawCalls = calls;

    const meshes = allMeshes(stage.root);
    if (tick === 0) {
      baselineMeshCount = meshes.length;
    } else {
      expect(meshes.length, `[${tier}] tick ${tick} mesh count drift`).toBe(baselineMeshCount);
    }

    const cardMesh = meshes.find((m) => m.name === "every card") as THREE.InstancedMesh;
    const stackMesh = meshes.find((m) => m.name === "every stack") as THREE.InstancedMesh;
    const billMesh = meshes.find((m) => m.name === "every bill") as THREE.InstancedMesh;

    expect(cardMesh, `[${tier}] every card missing`).toBeTruthy();
    expect(stackMesh, `[${tier}] every stack missing`).toBeTruthy();
    expect(billMesh, `[${tier}] every bill missing`).toBeTruthy();

    if (cardMesh.count > maxCards) maxCards = cardMesh.count;
    if (cardMesh.count < minCards) minCards = cardMesh.count;
    if (stackMesh.count > maxStacks) maxStacks = stackMesh.count;
    if (billMesh.count > maxBills) maxBills = billMesh.count;

    // Snapshot scene-graph resource identity on tick 0, then verify zero new/swapped resources through tick 999.
    if (tick === 0) {
      baselineRes = snapshotResources(stage.root);
    } else if (tick === TOTAL_TICKS - 1 || tick % 100 === 0) {
      const nowRes = snapshotResources(stage.root);
      for (const g of nowRes.geometries) {
        expect(baselineRes!.geometries.has(g), `[${tier}] tick ${tick}: unexpected new BufferGeometry`).toBe(true);
      }
      for (const m of nowRes.materials) {
        expect(baselineRes!.materials.has(m), `[${tier}] tick ${tick}: unexpected new Material`).toBe(true);
      }
      for (const t of nowRes.textures) {
        expect(baselineRes!.textures.has(t), `[${tier}] tick ${tick}: unexpected new Texture`).toBe(true);
      }
      for (const im of nowRes.instancedMeshes) {
        expect(baselineRes!.instancedMeshes.has(im), `[${tier}] tick ${tick}: unexpected new InstancedMesh ${im.name}`).toBe(true);
      }
      for (const attr of nowRes.instancedAttrs) {
        expect(baselineRes!.instancedAttrs.has(attr), `[${tier}] tick ${tick}: unexpected new InstancedBufferAttribute`).toBe(true);
      }
    }
  }

  // Zero GPU allocations across all 1,000 ticks (including tick 0!).
  expect(setAttrSpy, `[${tier}] BufferGeometry.setAttribute calls during 1,000 ticks`).toHaveBeenCalledTimes(0);
  expect(geomCloneSpy, `[${tier}] BufferGeometry.clone calls during 1,000 ticks`).toHaveBeenCalledTimes(0);
  expect(setUsageSpy, `[${tier}] BufferAttribute.setUsage calls during 1,000 ticks`).toHaveBeenCalledTimes(0);
  expect(matSetValuesSpy, `[${tier}] Material.setValues calls during 1,000 ticks`).toHaveBeenCalledTimes(0);
  expect(matCloneSpy, `[${tier}] Material.clone calls during 1,000 ticks`).toHaveBeenCalledTimes(0);
  expect(texCloneSpy, `[${tier}] Texture.clone calls during 1,000 ticks`).toHaveBeenCalledTimes(0);

  // Bounded draw calls and instanced mesh counts across all 1,000 ticks.
  expect(minCards).toBe(CARD_COUNT);
  expect(maxCards).toBe(CARD_COUNT);
  expect(maxStacks).toBeGreaterThan(0);
  expect(maxStacks).toBeLessThanOrEqual(128);
  expect(maxBills).toBe(billsSpawned);
  expect(maxBills).toBeLessThanOrEqual(64);
  expect(minDrawCalls).toBeGreaterThan(0);
  expect(maxDrawCalls).toBeLessThanOrEqual(useRealGlbs ? 40 : 50);

  return { stage, world, maxDrawCalls, minDrawCalls, maxStacks, maxBills, baselineMeshCount };
};

/**
 * Audits every mesh in the table & loose-props scene graph for:
 * 1. Precomputed finite boundingBox and boundingSphere on all geometries.
 * 2. `frustumCulled = false` on all dynamic InstancedMeshes.
 * 3. Zero false frustum-culls across 72 yaw/pitch VR camera headings (24 yaws x 3 pitches).
 */
const runVrFrustumCullingAudit = (root: THREE.Object3D, label: string) => {
  root.updateMatrixWorld(true);
  const meshes = allMeshes(root);
  expect(meshes.length, `${label}: expected meshes in scene`).toBeGreaterThan(0);

  // 1. Precomputed finite bounds on EVERY geometry in the scene graph + frustumCulled=false on InstancedMeshes.
  const boundViolations: string[] = [];
  for (const m of meshes) {
    const g = m.geometry;
    if (!g.boundingBox) {
      boundViolations.push(`${label}: ${m.name || m.type} missing precomputed boundingBox`);
    } else {
      const b = g.boundingBox;
      const vals = [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z];
      if (b.isEmpty() || !vals.every(Number.isFinite)) {
        boundViolations.push(`${label}: ${m.name || m.type} invalid boundingBox`);
      }
    }
    if (!g.boundingSphere) {
      boundViolations.push(`${label}: ${m.name || m.type} missing precomputed boundingSphere`);
    } else {
      const s = g.boundingSphere;
      const vals = [s.center.x, s.center.y, s.center.z, s.radius];
      if (!vals.every(Number.isFinite) || s.radius <= 0) {
        boundViolations.push(`${label}: ${m.name || m.type} invalid boundingSphere (r=${s.radius})`);
      }
    }
    // Verify precomputed bounds actually enclose every vertex of the geometry.
    const pos = g.getAttribute("position");
    if (pos && g.boundingBox && g.boundingSphere) {
      const eps = 1e-4;
      const b = g.boundingBox;
      const s = g.boundingSphere;
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        const vz = pos.getZ(i);
        if (
          vx < b.min.x - eps || vx > b.max.x + eps ||
          vy < b.min.y - eps || vy > b.max.y + eps ||
          vz < b.min.z - eps || vz > b.max.z + eps
        ) {
          boundViolations.push(`${label}: ${m.name || m.type} vertex ${i} outside boundingBox`);
          break;
        }
        const dist = Math.hypot(vx - s.center.x, vy - s.center.y, vz - s.center.z);
        if (dist > s.radius + eps) {
          boundViolations.push(`${label}: ${m.name || m.type} vertex ${i} outside boundingSphere (${dist} > ${s.radius})`);
          break;
        }
      }
    }
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      if (m.frustumCulled !== false) {
        boundViolations.push(`${label}: InstancedMesh ${m.name} must have frustumCulled=false`);
      }
    }
  }
  expect(boundViolations, `${label}: geometry bounds / instanced culling flags`).toEqual([]);

  // 2. 72 yaw/pitch VR camera headings (24 yaw steps around 360° x 3 pitch angles) from You's seated VR eye pose.
  const camera = new THREE.PerspectiveCamera(95, 1.0, 0.05, 30);
  const eyePos = new THREE.Vector3(SEATS.You.at[0], 1.18, SEATS.You.at[1]);
  camera.position.copy(eyePos);

  const yawSteps = 24;
  const pitchesRad = [(-35 * Math.PI) / 180, 0, (20 * Math.PI) / 180];
  const frustum = new THREE.Frustum();
  const projScreenMatrix = new THREE.Matrix4();
  const lookTarget = new THREE.Vector3();
  const worldBox = new THREE.Box3();
  const instMat = new THREE.Matrix4();
  const instWorldMat = new THREE.Matrix4();
  const corners = Array.from({ length: 8 }, () => new THREE.Vector3());

  const transformedBox = (localBox: THREE.Box3, matrixWorld: THREE.Matrix4, out: THREE.Box3): THREE.Box3 => {
    const { min, max } = localBox;
    corners[0].set(min.x, min.y, min.z);
    corners[1].set(min.x, min.y, max.z);
    corners[2].set(min.x, max.y, min.z);
    corners[3].set(min.x, max.y, max.z);
    corners[4].set(max.x, min.y, min.z);
    corners[5].set(max.x, min.y, max.z);
    corners[6].set(max.x, max.y, min.z);
    corners[7].set(max.x, max.y, max.z);
    out.makeEmpty();
    for (let i = 0; i < 8; i++) {
      corners[i].applyMatrix4(matrixWorld);
      out.expandByPoint(corners[i]);
    }
    return out;
  };

  let headingsTested = 0;
  let visibleChecks = 0;
  const seenMeshes = new Set<string>();
  const falseCulls: string[] = [];

  for (let yi = 0; yi < yawSteps; yi++) {
    const yaw = (yi / yawSteps) * Math.PI * 2;
    for (const pitch of pitchesRad) {
      headingsTested++;
      const cp = Math.cos(pitch);
      lookTarget.set(
        eyePos.x + Math.sin(yaw) * cp,
        eyePos.y + Math.sin(pitch),
        eyePos.z + Math.cos(yaw) * cp,
      );
      camera.lookAt(lookTarget);
      camera.updateMatrixWorld(true);
      camera.updateProjectionMatrix();
      projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(projScreenMatrix);

      for (const m of meshes) {
        if (!isEffectivelyVisible(m)) continue;
        const localBox = m.geometry.boundingBox!;

        if ((m as THREE.InstancedMesh).isInstancedMesh) {
          const im = m as THREE.InstancedMesh;
          if (im.count <= 0) continue;
          const parentWorld = im.parent ? im.parent.matrixWorld : im.matrixWorld;
          for (let r = 0; r < im.count; r++) {
            instMat.fromArray(im.instanceMatrix.array, r * 16);
            instWorldMat.multiplyMatrices(parentWorld, instMat);
            transformedBox(localBox, instWorldMat, worldBox);
            if (frustum.intersectsBox(worldBox)) {
              visibleChecks++;
              seenMeshes.add(im.name);
              if (im.frustumCulled && !frustum.intersectsObject(im)) {
                falseCulls.push(`${label}: heading=${headingsTested} instanced ${im.name}[${r}] falsely culled`);
              }
            }
          }
        } else {
          // Test actual mesh vertices in world space so circular/cylindrical AABB empty corners don't cause false positives.
          const pos = m.geometry.getAttribute("position");
          let anyVertexVisible = false;
          if (pos) {
            const step = Math.max(1, Math.floor(pos.count / 256));
            for (let i = 0; i < pos.count; i += step) {
              corners[0].set(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(m.matrixWorld);
              if (frustum.containsPoint(corners[0])) {
                anyVertexVisible = true;
                break;
              }
            }
          }
          if (anyVertexVisible) {
            visibleChecks++;
            seenMeshes.add(m.name || m.type);
            if (m.frustumCulled && !frustum.intersectsObject(m)) {
              falseCulls.push(`${label}: heading=${headingsTested} mesh ${m.name || m.type} falsely culled`);
            }
          }
        }
      }
    }
  }

  expect(headingsTested).toBe(72);
  expect(visibleChecks).toBeGreaterThan(0);
  expect(seenMeshes.size).toBeGreaterThan(10);
  expect(falseCulls, `${label}: false VR frustum culls`).toEqual([]);
};

describe("Table & Props Pass 14 — 1,000-tick zero-GPU-allocation, draw-call stability & 360° VR frustum culling", () => {
  afterEach(() => {
    disposeTable();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("uses the current transparent sort centers after a sip, a seek and a repeated draw (B10079)", async () => {
    mountRealGlbLoader("preview");
    const world = emptyWorld(config, 1987);
    const ctx: Ctx = { config, random: createRandom(1987), clock };
    system.init(world, ctx);
    const stage = makeStage("preview");
    await buildTable(stage, ctx);
    const glass = thingById(world.things, "glass.You")!;
    const bottle = thingById(world.things, "whiskey_bottle")!;
    const batches = ["every glass", "every whiskey_bottle"].map((name) => stage.root.getObjectByName(name) as THREE.InstancedMesh);
    const draw = (tick: number) => {
      glass.p = tick === 400 ? [0.238, 0.7825, 0.328] : [0, 1.0905284, 0.8424522];
      bottle.p = tick === 400 ? [0.328, 0.88, 0.199] : [0.327919, 0.88, 0.198285];
      system.draw!(world, { ...FRAME, tick, tier: "preview", shutter: 0, next: null });
      return batches.map((mesh) => {
        expect(mesh.count).toBeGreaterThan(0);
        // WebGLRenderer calculates this only once, even with frustumCulled off. Compare
        // the center it will sort by with what a first draw at this tick would have used.
        if (!mesh.boundingSphere) mesh.computeBoundingSphere();
        const sorted = mesh.boundingSphere!.center.clone();
        mesh.computeBoundingSphere();
        expect(sorted, mesh.name).toEqual(mesh.boundingSphere!.center);
        return sorted;
      });
    };
    const rest = draw(400);
    const sip = draw(6370);
    expect(sip).not.toEqual(rest);
    expect(draw(6370)).toEqual(sip);
    expect(draw(400)).toEqual(rest);
  });

  for (const tier of TIERS) {
    it(`[${tier}][GLB] 1,000-tick live gameplay: zero GPU allocations, bounded draw calls & 72-heading VR frustum culling`, async () => {
      const { stage } = await runThousandTickAudit(tier, true);
      runVrFrustumCullingAudit(stage.root, `${tier}/GLB`);
      disposeTable();
      expect(stage.root.children).toHaveLength(0);
    });

    it(`[${tier}][stand-in] 1,000-tick live gameplay: zero GPU allocations, bounded draw calls & 72-heading VR frustum culling`, async () => {
      const { stage } = await runThousandTickAudit(tier, false);
      runVrFrustumCullingAudit(stage.root, `${tier}/stand-in`);
      disposeTable();
      expect(stage.root.children).toHaveLength(0);
    });
  }
});
