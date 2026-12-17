/**
 * Table & Props Pass 15 — `film <-> rough` Tier-Switch Rebuild Disposal &
 * Full-Engine Card/Pot Conservation Audit.
 *
 * 1. Audits `src/scenes/table/` across 4 consecutive `film -> rough -> film -> rough`
 *    build -> animated 200-tick draw -> `dispose()` rebuild cycles (both real shipped GLBs
 *    and stand-in mode):
 *    - `dispose()` detaches every table/prop child from the parent `THREE.Scene`, releases
 *      100% of owned `BufferGeometry`/`Material`/`Texture`/`InstancedMesh` instances with
 *      zero leaks, and is idempotent on double-dispose.
 *    - Static prop anchors (`ashtray`, `lighter`, `glass.*`, `money.*`, `house_card`,
 *      `ranking_card`) match identically between `film` and `rough` tiers and across rebuilds.
 * 2. Runs a multi-hand playthrough through the real `createEngine` / `makeSystems` stack:
 *    - Strict 52-card uniqueness/conservation (zero duplicate card IDs on table at any tick).
 *    - Non-negative finite pot & bankroll sums (both `world.things` and `world.game.view`).
 *    - Zero felt/rail penetrations across all deals, swaps, and showdowns.
 *    - Bit-exact two-run determinism.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { makeSystems } from "../src/core/systems";
import {
  emptyWorld,
  stillInputs,
  type Ctx,
  type FrameInfo,
  type Stage,
  type Thing,
} from "../src/core/world";
import { freshDeck, indexOf } from "../src/game/cards";
import type { Card, GameEvent, SeatName, TableView } from "../src/game/events";
import {
  CARD_COUNT,
  SEAT_NAMES,
  TABLE,
  cardsOf,
  groundAt,
  kindOf,
  moneyOf,
  potOf,
  qTurn,
  spotOf,
  system,
  undersideOf,
  worthOf,
} from "../src/scenes/table";
import { buildTable, disposeTable } from "../src/scenes/table/draw";

const LONG = 180_000;
vi.setConfig({ testTimeout: LONG });

const REBUILD_SEQUENCE: readonly Stage["tier"][] = ["film", "rough", "film", "rough"];
const TICKS_PER_CYCLE = 200;
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;
const clock = clockNumbers();

const TEXTURE_SLOTS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
  "bumpMap",
  "envMap",
  "lightMap",
  "specularMap",
  "clearcoatMap",
  "clearcoatNormalMap",
  "clearcoatRoughnessMap",
  "sheenColorMap",
  "sheenRoughnessMap",
  "transmissionMap",
  "thicknessMap",
  "iridescenceMap",
  "iridescenceThicknessMap",
  "specularColorMap",
  "specularIntensityMap",
] as const;

interface SceneResources {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  instancedMeshes: Set<THREE.InstancedMesh>;
}

const collectSceneResources = (root: THREE.Object3D): SceneResources => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes = new Set<THREE.InstancedMesh>();
  root.traverse((obj) => {
    if (obj instanceof THREE.InstancedMesh) instancedMeshes.add(obj);
    if (obj instanceof THREE.Mesh) {
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        materials.add(m);
        const rec = m as unknown as Record<string, unknown>;
        for (const slot of TEXTURE_SLOTS) {
          const tex = rec[slot];
          if (tex instanceof THREE.Texture) textures.add(tex);
        }
      }
    }
  });
  return { geometries, materials, textures, instancedMeshes };
};

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const abs = resolve(process.cwd(), relPath);
  const buf = readFileSync(abs);
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const loader = new GLTFLoader();
  return new Promise((res, rej) => {
    loader.parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej);
  });
};

const mountRealGlbLoader = () => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    if (url.includes("table_props.")) {
      return parseGlbFromDisk(`public/models/table/table_props.${set}.glb`) as never;
    }
    return parseGlbFromDisk(`public/models/table/table.${set}.glb`) as never;
  });
};

interface AnchorPose {
  p: [number, number, number];
  q: [number, number, number, number];
}

const isTrackedStaticAnchor = (id: string): boolean =>
  id === "ashtray" ||
  id === "lighter" ||
  id.startsWith("glass.") ||
  id.startsWith("stack.") ||
  id.startsWith("roll.") ||
  id === "house_card" ||
  id === "ranking_card";

/** Extracts rendered world-local transforms for every named prop in the table scene graph (both standalone and instanced). */
const extractRenderedAnchors = (root: THREE.Object3D): Map<string, AnchorPose> => {
  const out = new Map<string, AnchorPose>();
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scale = new THREE.Vector3();

  root.traverseVisible((obj) => {
    if (obj instanceof THREE.InstancedMesh) {
      const rows = obj.userData.rows as string[] | undefined;
      const place = obj.userData.place as ((row: number) => number[]) | undefined;
      if (!rows || !place) return;
      for (let i = 0; i < obj.count; i++) {
        const id = rows[i];
        if (!id || !isTrackedStaticAnchor(id)) continue;
        mat.fromArray(place(i));
        mat.decompose(pos, quat, scale);
        out.set(id, {
          p: [pos.x, pos.y, pos.z],
          q: [quat.x, quat.y, quat.z, quat.w],
        });
      }
      return;
    }
    // The hinged lighter's reusable slot is named lighter.0, not the
    // thing it currently holds. Measure that root, not either local mesh.
    const id = obj.userData.thingId ?? obj.name;
    if (typeof id === "string" && isTrackedStaticAnchor(id)) {
      if (id === "lighter") {
        expect(out.has(id), "only one visible lighter").toBe(false);
        for (const part of ["lighter.body", "lighter.lid"]) {
          const mesh = obj.getObjectByName(part);
          expect(mesh, part).toBeInstanceOf(THREE.Mesh);
          expect(mesh!.visible, part).toBe(true);
        }
      }
      out.set(id, {
        p: [obj.position.x, obj.position.y, obj.position.z],
        q: [obj.quaternion.x, obj.quaternion.y, obj.quaternion.z, obj.quaternion.w],
      });
    }
  });
  return out;
};

const makeView = (seatHands: Record<SeatName, Card[]>): TableView =>
  ({
    order: [...SEAT_NAMES],
    seats: Object.fromEntries(
      SEAT_NAMES.map((seat) => [seat, { cards: seatHands[seat].map((c) => ({ ...c })) }]),
    ),
  }) as unknown as TableView;

const deckForCycle = (seed: number, cycleIdx: number): Card[] => {
  const deck = freshDeck();
  const stream = createRandom(seed + cycleIdx * 173).stream(`tier.cycle.${cycleIdx}`);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = stream.int(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

const maxFootprintRadius = (t: Thing): number => {
  const k = kindOf(t.kind);
  if (k.shape === "disc" && t.kind !== "roll" && t.kind !== "keys") {
    return Math.hypot(t.p[0], t.p[2]) + Math.max(k.size[0], k.size[2]) / 2;
  }
  const hx = k.size[0] / 2;
  const hz = k.size[2] / 2;
  let maxR = 0;
  for (const dx of [-hx, hx]) {
    for (const dz of [-hz, hz]) {
      const [rx, , rz] = qTurn(t.q, [dx, 0, dz]);
      maxR = Math.max(maxR, Math.hypot(t.p[0] + rx, t.p[2] + rz));
    }
  }
  return maxR;
};

const runFourCycleTierSwitchAudit = async (useRealGlbs: boolean) => {
  const disposedGeoms = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  const disposedTexs = new Set<THREE.Texture>();
  const disposedInstanced = new Set<THREE.InstancedMesh>();

  const origGeomDispose = THREE.BufferGeometry.prototype.dispose;
  const origMatDispose = THREE.Material.prototype.dispose;
  const origTexDispose = THREE.Texture.prototype.dispose;
  const origInstDispose = THREE.InstancedMesh.prototype.dispose;

  vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
    disposedGeoms.add(this);
    return origGeomDispose.call(this);
  });
  vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (this: THREE.Material) {
    disposedMats.add(this);
    return origMatDispose.call(this);
  });
  vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (this: THREE.Texture) {
    disposedTexs.add(this);
    return origTexDispose.call(this);
  });
  vi.spyOn(THREE.InstancedMesh.prototype, "dispose").mockImplementation(function (this: THREE.InstancedMesh) {
    disposedInstanced.add(this);
    return origInstDispose.call(this);
  });

  if (useRealGlbs) mountRealGlbLoader();

  // Shared parent THREE.Scene across all 4 tier-switch rebuild cycles.
  const parentScene = new THREE.Scene();
  const stageRoot = new THREE.Group();
  stageRoot.name = "table-stage-root";
  parentScene.add(stageRoot);

  const baselineAnchors = new Map<string, AnchorPose>();
  const inputs = stillInputs(0, config);

  for (let cycle = 0; cycle < REBUILD_SEQUENCE.length; cycle++) {
    const tier = REBUILD_SEQUENCE[cycle];
    const world = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    system.init(world, ctx);

    const stage: Stage = {
      root: stageRoot,
      scene: parentScene,
      camera: new THREE.PerspectiveCamera(65, 1, 0.05, 30),
      tier,
      standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
    };

    await buildTable(stage, ctx);

    // Tick 0 draw: capture static prop anchors before gameplay moves money into the pot.
    system.draw!(world, FRAME);

    const anchors = extractRenderedAnchors(stageRoot);
    // Verify all expected static anchor families are present.
    expect(anchors.has("ashtray"), `cycle ${cycle} (${tier}): missing ashtray`).toBe(true);
    expect(anchors.has("lighter"), `cycle ${cycle} (${tier}): missing lighter`).toBe(true);
    expect(anchors.has("house_card"), `cycle ${cycle} (${tier}): missing house_card`).toBe(true);
    expect(anchors.has("ranking_card"), `cycle ${cycle} (${tier}): missing ranking_card`).toBe(true);
    for (const seat of SEAT_NAMES) {
      expect(anchors.has(`glass.${seat}`), `cycle ${cycle} (${tier}): missing glass.${seat}`).toBe(true);
      const seatMoney = [...anchors.keys()].filter(
        (id) => id.startsWith(`stack.${seat}.`) || id.startsWith(`roll.${seat}.`),
      );
      expect(seatMoney.length, `cycle ${cycle} (${tier}): missing money.${seat}`).toBeGreaterThan(0);
    }

    if (cycle === 0) {
      for (const [id, pose] of anchors) baselineAnchors.set(id, pose);
    } else {
      expect([...anchors.keys()].sort()).toEqual([...baselineAnchors.keys()].sort());
      for (const [id, base] of baselineAnchors) {
        const cur = anchors.get(id)!;
        for (let i = 0; i < 3; i++) {
          expect(cur.p[i], `cycle ${cycle} (${tier}) anchor ${id} p[${i}] mismatch`).toBeCloseTo(base.p[i], 6);
        }
        // Quaternions q and -q represent the same orientation; compare absolute dot product.
        const dot = Math.abs(
          cur.q[0] * base.q[0] + cur.q[1] * base.q[1] + cur.q[2] * base.q[2] + cur.q[3] * base.q[3],
        );
        expect(dot, `cycle ${cycle} (${tier}) anchor ${id} quaternion mismatch`).toBeCloseTo(1, 6);
      }
    }

    // Drive 200 animated ticks (ante -> deal -> turn/bet -> draw swap -> showdown -> pot push -> reset).
    const deck = deckForCycle(config.seed, cycle);
    const hands: Record<SeatName, Card[]> = {
      You: deck.slice(0, 5),
      Sal: deck.slice(5, 10),
      Donnie: deck.slice(10, 15),
      Vince: deck.slice(15, 20),
    };

    for (let tick = 0; tick < TICKS_PER_CYCLE; tick++) {
      const events: GameEvent[] = [];
      if (tick === 0) {
        world.game.view = makeView(hands);
        events.push({ kind: "deal_started", tick, hand: cycle + 1 } as GameEvent);
      } else if (tick === 2) {
        for (const seat of SEAT_NAMES) {
          events.push({ kind: "ante_paid", tick, hand: cycle + 1, seat, stacks: 1, dollars: 10 } as GameEvent);
        }
        events.push({ kind: "deal_done", tick, hand: cycle + 1, seatsDealt: [...SEAT_NAMES] } as GameEvent);
      } else if (tick === 55) {
        events.push({ kind: "turn_started", tick, hand: cycle + 1, seat: "Sal" } as GameEvent);
        events.push({
          kind: "move",
          tick,
          hand: cycle + 1,
          seat: "Sal",
          move: "bet",
          stacks: 2,
          dollars: 20,
          stacksSlidBack: 0,
        } as GameEvent);
      } else if (tick === 95) {
        hands.You = [hands.You[0], hands.You[1], deck[20], deck[21], deck[22]];
        world.game.view = makeView(hands);
        events.push({ kind: "cards_swapped", tick, hand: cycle + 1, seat: "You", count: 3 } as GameEvent);
      } else if (tick === 145) {
        for (const seat of SEAT_NAMES) {
          events.push({ kind: "hand_shown", tick, hand: cycle + 1, seat } as GameEvent);
        }
      } else if (tick === 165) {
        events.push({ kind: "pot_pushed", tick, hand: cycle + 1, to: ["You"] } as GameEvent);
      } else if (tick === 185) {
        events.push({ kind: "hand_ended", tick, hand: cycle + 1 } as GameEvent);
      }

      world.tick = tick;
      world.game.happenings = events;
      system.step(world, inputs, tick, ctx);
      system.draw!(world, FRAME);
    }

    // Verify non-moving static anchors (ashtray, lighter, glass.*, house_card, ranking_card) stayed rock-solid through all 200 animated ticks.
    const postAnimAnchors = extractRenderedAnchors(stageRoot);
    for (const [id, base] of baselineAnchors) {
      if (id.startsWith("stack.") || id.startsWith("roll.")) continue;
      const cur = postAnimAnchors.get(id);
      expect(cur, `cycle ${cycle} (${tier}) post-200-tick anchor ${id} missing`).toBeDefined();
      for (let i = 0; i < 3; i++) {
        expect(cur!.p[i], `cycle ${cycle} (${tier}) post-200-tick anchor ${id} p[${i}] drifted`).toBeCloseTo(base.p[i], 6);
      }
    }

    // Collect every GPU resource live in the scene graph before disposal.
    const live = collectSceneResources(parentScene);
    const tableRoot = stageRoot.children[0];
    const mountDispose = tableRoot?.userData.dispose as (() => void) | undefined;
    expect(typeof mountDispose).toBe("function");
    expect(live.geometries.size).toBeGreaterThan(0);
    expect(live.materials.size).toBeGreaterThan(0);
    expect(live.textures.size).toBeGreaterThan(0);
    expect(live.instancedMeshes.size).toBeGreaterThan(0);

    // Dispose and verify complete detachment from parent THREE.Scene + 100% resource release.
    disposeTable();

    expect(stageRoot.children, `cycle ${cycle} (${tier}): stageRoot still has children after dispose`).toHaveLength(0);
    // Parent scene should only contain the empty stageRoot container, with zero table/prop descendants.
    expect(parentScene.children).toEqual([stageRoot]);
    let remainingMeshes = 0;
    parentScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) remainingMeshes++;
    });
    expect(remainingMeshes, `cycle ${cycle} (${tier}): meshes remain in parentScene after dispose`).toBe(0);

    for (const g of live.geometries) {
      expect(disposedGeoms.has(g), `cycle ${cycle} (${tier}): leaked geometry ${g.type}`).toBe(true);
    }
    for (const m of live.materials) {
      expect(disposedMats.has(m), `cycle ${cycle} (${tier}): leaked material ${m.type}`).toBe(true);
    }
    for (const t of live.textures) {
      expect(disposedTexs.has(t), `cycle ${cycle} (${tier}): leaked texture`).toBe(true);
    }
    for (const im of live.instancedMeshes) {
      expect(disposedInstanced.has(im), `cycle ${cycle} (${tier}): leaked instancedMesh ${im.name}`).toBe(true);
    }

    // Double-dispose (via both disposeTable and root.userData.dispose) is idempotent and drawing after dispose is a safe no-op with zero GPU allocations.
    const countsBefore = {
      g: disposedGeoms.size,
      m: disposedMats.size,
      t: disposedTexs.size,
      im: disposedInstanced.size,
    };
    const setAttrAfterDispose = vi.spyOn(THREE.BufferGeometry.prototype, "setAttribute");
    expect(() => disposeTable()).not.toThrow();
    expect(() => mountDispose?.()).not.toThrow();
    expect(() => system.draw!(world, FRAME)).not.toThrow();
    expect(setAttrAfterDispose).not.toHaveBeenCalled();
    setAttrAfterDispose.mockRestore();
    expect(stageRoot.children).toHaveLength(0);
    expect(disposedGeoms.size).toBe(countsBefore.g);
    expect(disposedMats.size).toBe(countsBefore.m);
    expect(disposedTexs.size).toBe(countsBefore.t);
    expect(disposedInstanced.size).toBe(countsBefore.im);
  }
};

describe("Pass 15: film <-> rough tier-switch rebuild disposal & anchor parity", () => {
  afterEach(() => {
    disposeTable();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("4 consecutive film -> rough -> film -> rough rebuild cycles (real shipped GLBs): zero leaks, clean detach, idempotent dispose & identical anchors", async () => {
    await runFourCycleTierSwitchAudit(true);
  });

  it("4 consecutive film -> rough -> film -> rough rebuild cycles (stand-in mode): zero leaks, clean detach, idempotent dispose & identical anchors", async () => {
    await runFourCycleTierSwitchAudit(false);
  });
});

describe("Pass 15: full-engine multi-hand card/pot conservation, clearance & determinism", () => {
  it("multi-hand playthrough through createEngine/makeSystems maintains 52-card conservation, valid pot/bankrolls, zero felt/rail penetrations, and bit-exact determinism", () => {
    const SEED = 1987;
    const TARGET_HANDS = 3;
    const MAX_TICKS = 90_000;

    const makeRun = () => {
      const set = makeSystems();
      const engine = createEngine({
        seed: SEED,
        mode: "capture",
        preset: "night.first",
        config,
        systems: set.systems,
        autoplay: true,
      });
      return { set, engine };
    };

    const runA = makeRun();
    const seenEvents = new Set<string>();
    const handEndTicks: number[] = [];
    const handEndSnapshotsA: string[] = [];
    const violations: string[] = [];
    let railAsked = 0;
    let railLeftOut = 0;
    let railLeftOutWide = 0;
    let railLeftOutLeast = Infinity;
    const railLeftOutBy = new Map<string, number>();
    const recordViolation = (msg: string) => {
      if (violations.length < 50) violations.push(msg);
    };
    let handsCompleted = 0;

    while (handsCompleted < TARGET_HANDS && runA.engine.world.tick < MAX_TICKS) {
      runA.engine.step(1);
      const world = runA.engine.world;
      const tick = world.tick;

      for (const e of world.game.happenings) {
        seenEvents.add(e.kind);
        if (e.kind === "hand_ended") {
          handsCompleted++;
          handEndTicks.push(tick);
          handEndSnapshotsA.push(JSON.stringify(world));
        }
      }

      // 1. Strict 52-card uniqueness and conservation at EVERY tick.
      const cards = cardsOf(world.things);
      if (cards.length !== CARD_COUNT) {
        recordViolation(`tick ${tick}: card count drifted from 52 (${cards.length})`);
      }

      const cardIds = new Set<string>();
      const cardIndices = new Set<number>();
      for (const c of cards) {
        if (cardIds.has(c.id)) recordViolation(`tick ${tick}: duplicate card id ${c.id}`);
        cardIds.add(c.id);
        const idx = Number(c.data.index);
        if (!Number.isInteger(idx) || idx < 0 || idx >= CARD_COUNT) {
          recordViolation(`tick ${tick}: invalid card index ${idx}`);
        }
        if (cardIndices.has(idx)) recordViolation(`tick ${tick}: duplicate card index ${idx}`);
        cardIndices.add(idx);
      }

      // Game view seat cards must also be mutually disjoint across all seats.
      const view = world.game.view;
      if (view) {
        const viewCardIndices = new Set<number>();
        for (const seat of SEAT_NAMES) {
          const seatView = view.seats[seat];
          if (!Number.isFinite(seatView.dollars) || seatView.dollars < 0) {
            recordViolation(`tick ${tick}: invalid ${seat} dollars ${seatView.dollars}`);
          }
          if (!Number.isFinite(seatView.stacks) || seatView.stacks < 0) {
            recordViolation(`tick ${tick}: invalid ${seat} stacks ${seatView.stacks}`);
          }
          for (const card of seatView.cards) {
            const idx = indexOf(card);
            if (viewCardIndices.has(idx)) recordViolation(`tick ${tick}: duplicate card ${idx} in game view`);
            viewCardIndices.add(idx);
          }
        }
        if (!Number.isFinite(view.potStacks) || view.potStacks < 0) {
          recordViolation(`tick ${tick}: invalid potStacks ${view.potStacks}`);
        }
        if (!Number.isFinite(view.potDollars) || view.potDollars < 0) {
          recordViolation(`tick ${tick}: invalid potDollars ${view.potDollars}`);
        }
      }

      // 2. Non-negative finite pot & bankroll sums in world.things.
      const potWorth = worthOf(potOf(world.things));
      if (!Number.isFinite(potWorth) || potWorth < 0) {
        recordViolation(`tick ${tick}: invalid table pot worth ${potWorth}`);
      }
      for (const seat of SEAT_NAMES) {
        const seatWorth = worthOf(moneyOf(world.things, seat));
        if (!Number.isFinite(seatWorth) || seatWorth < 0) {
          recordViolation(`tick ${tick}: invalid table ${seat} worth ${seatWorth}`);
        }
      }

      // 3. Zero felt/rail penetrations and finite transforms across all deals, swaps, and showdowns.
      for (const t of world.things.list) {
        if (
          !Number.isFinite(t.p[0]) ||
          !Number.isFinite(t.p[1]) ||
          !Number.isFinite(t.p[2]) ||
          !Number.isFinite(t.q[0]) ||
          !Number.isFinite(t.q[1]) ||
          !Number.isFinite(t.q[2]) ||
          !Number.isFinite(t.q[3]) ||
          !Number.isFinite(t.v[0]) ||
          !Number.isFinite(t.v[1]) ||
          !Number.isFinite(t.v[2]) ||
          !Number.isFinite(t.w[0]) ||
          !Number.isFinite(t.w[1]) ||
          !Number.isFinite(t.w[2])
        ) {
          recordViolation(`tick ${tick}: non-finite transform on ${t.id}`);
        }

        if (t.kind === "card" && t.data.path) {
          const under = undersideOf(t);
          if (under < TABLE.feltY - 1e-6) {
            recordViolation(`tick ${tick}: flying/sliding card ${t.id} sank below felt (${under} < ${TABLE.feltY})`);
          }
        }

        if (t.where === "table" && !t.data.path && t.heldBy === null) {
          const g = groundAt(t.p[0], t.p[2]);
          if (t.kind === "card" || t.kind === "stack" || t.kind === "bill" || t.kind === "roll") {
            const under = undersideOf(t);
            if (under < TABLE.feltY - 1e-6) {
              recordViolation(`tick ${tick}: ${t.id} (${t.kind}) sank below felt (${under} < ${TABLE.feltY})`);
            }
            // "clips rail" is asked of every such thing over the felt, at any height (a pile's upper stacks and
            // the deck's upper cards too), but ONE: a man's card on its way between his hand and his row
            // (`data.fanUp` is a number: cards.ts, `stepFanWays`) whose underside is at or over the rail's top
            // (`TABLE.railRise` over the felt). It is the world's `table` thing from the tick it is laid, and on
            // a tick his body steps it stands that tick at the hand's end of the way, 0.26 m over the felt,
            // where it cannot meet the rail. What is left out is counted and held to be that and nothing else
            // (the lead's B1013 (2), Dec 5, 2026).
            const onItsWayOverTheRail = t.kind === "card" && typeof t.data.fanUp === "number" && under >= TABLE.feltY + TABLE.railRise;
            if (g.name === "felt") {
              if (!onItsWayOverTheRail) railAsked += 1;
              else {
                railLeftOut += 1;
                railLeftOutLeast = Math.min(railLeftOutLeast, under - TABLE.feltY);
                const what = `${t.kind}, spot=${spotOf(t)}, seat=${String(t.data.seat)}`;
                railLeftOutBy.set(what, (railLeftOutBy.get(what) ?? 0) + 1);
                if (maxFootprintRadius(t) > TABLE.feltRadius + 1e-6) railLeftOutWide += 1;
              }
            }
            if (g.name === "felt" && !onItsWayOverTheRail) {
              const r = maxFootprintRadius(t);
              if (r > TABLE.feltRadius + 1e-6) {
                recordViolation(
                  `tick ${tick}: ${t.id} (${t.kind}, spot=${spotOf(t)}) clips rail (${r.toFixed(4)} > ${TABLE.feltRadius})`,
                );
              }
            }
          } else if (t.kind === "glass") {
            const under = undersideOf(t);
            if (under < TABLE.feltY - 1e-6) {
              recordViolation(`tick ${tick}: glass ${t.id} sank below felt (${under} < ${TABLE.feltY})`);
            }
            const r = maxFootprintRadius(t);
            if (r > TABLE.feltRadius + 1e-6) {
              recordViolation(`tick ${tick}: glass ${t.id} clips rail (${r.toFixed(4)} > ${TABLE.feltRadius})`);
            }
          }
        }
      }
    }

    expect(violations).toEqual([]);
    console.log(
      `MEASURED "clips rail": asked of ${railAsked} steps of a card, stack, bill or roll over the felt, at any height; left out ${railLeftOut} steps of a man's card on its way between hand and row with its underside at or over the rail's top (${(TABLE.railRise * 1000).toFixed(0)} mm over the felt), the lowest ${railLeftOut ? (railLeftOutLeast * 1000).toFixed(1) : "-"} mm over the felt, ${railLeftOutWide} of them wider than the felt; by kind: ${[...railLeftOutBy].map(([k, n]) => `${k}: ${n}`).join("; ") || "none"}. Before the way's mend (cba25d3f) all ${railAsked + railLeftOut} were asked.`,
    );
    // What is left out is a man's card on its way, nothing else; and the check is not asked of nothing.
    for (const what of railLeftOutBy.keys()) expect(what, "a thing left out of the rail's check").toMatch(/^card, spot=(fan|row), seat=(Sal|Vince|Donnie)$/);
    expect(railAsked, "steps asked of the rail").toBeGreaterThan(1_000_000);
    expect(railLeftOut, "steps left out of the rail's check").toBeLessThan(1000);

    expect(handsCompleted).toBe(TARGET_HANDS);
    expect(seenEvents.has("deal_done")).toBe(true);
    expect(seenEvents.has("pot_pushed")).toBe(true);
    expect(seenEvents.has("hand_ended")).toBe(true);
    // Ensure at least one draw swap occurred across the 3-hand run.
    expect(seenEvents.has("cards_swapped")).toBe(true);

    // 4. Bit-exact two-run determinism across the entire multi-hand playthrough.
    const runB = makeRun();
    let prevTick = 0;
    for (let i = 0; i < handEndTicks.length; i++) {
      const target = handEndTicks[i];
      runB.engine.step(target - prevTick);
      prevTick = target;
      expect(JSON.stringify(runB.engine.world)).toBe(handEndSnapshotsA[i]);
    }
    expect(runB.engine.world.tick).toBe(runA.engine.world.tick);
    expect(JSON.stringify(runB.engine.world)).toBe(JSON.stringify(runA.engine.world));
  });
});
