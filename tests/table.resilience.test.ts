/**
 * Table & Props Pass 17 — NaN/Infinity/Corrupt-Thing Resilience & Rapid Deal/Muck/Pot Stress Audit.
 *
 * Audits `buildTable` + `system.step` + `system.draw` across both `film` and `rough` tiers
 * (GLB-backed and stand-in):
 *   1. NaN, Infinity, -Infinity, huge (1e18), and negative ticks and thing positions, rotations,
 *      velocities, angular velocities, and liquid levels — zero throws, zero non-finite GPU matrices
 *      or instanced attributes.
 *   2. Exact recovery on the very next valid tick — bit-exact identical matrices, card UV offsets,
 *      and liquid transforms against a clean control mount (zero sticky NaN or corrupted rows).
 *   3. Unknown/corrupt `thing.kind` (including prototype keys like `__proto__`/`toString`), missing
 *      optional fields (`data`, `p`, `q`), empty piles/lists, and extreme stack/bill/card counts.
 *   4. Rapid 1,000-tick deal -> flip -> muck -> pot-sweep -> reset churn with strictly zero per-tick
 *      GPU allocations (`newGeo=0`, `newMat=0`, `newTex=0`) and 52-card conservation.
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
  ROOM,
  SEAT_NAMES,
  TABLE,
  cardsOf,
  layAt,
  makeThing,
  qLying,
  system,
  thingById,
} from "../src/scenes/table";
import { CARD_UV_OFFSET_ATTR } from "../src/scenes/table/card-atlas";
import { buildTable, disposeTable } from "../src/scenes/table/draw";
import { LOADER_GLOBALS } from "./table.helpers";

const TIERS: readonly Stage["tier"][] = ["film", "rough"];
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;
const clock = clockNumbers();
const TOTAL_CHURN_TICKS = 1000;

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(95, 1, 0.05, 30),
  tier,
  standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
});

const makeCtx = (seed = 17): Ctx => ({
  config,
  clock,
  random: createRandom(seed),
});

const drawTable = (world: World): void => {
  system.draw?.(world, FRAME);
};

const TEXTURE_SLOTS = [
  "map",
  "normalMap",
  "roughnessMap",
  "metalnessMap",
  "emissiveMap",
  "aoMap",
  "alphaMap",
] as const;

interface ResourceSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
  instancedMeshes: Set<THREE.InstancedMesh>;
  instancedAttrs: Set<THREE.BufferAttribute>;
}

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

const countNew = <T>(after: Set<T>, before: Set<T>): number => {
  let n = 0;
  for (const item of after) if (!before.has(item)) n++;
  return n;
};

/** Loads shipped GLB files from public/models/table/ in Node so GLB code paths run in Vitest. */
const installShippedGlbLoader = (): (() => void) => {
  const hadWindow = "window" in globalThis;
  if (!hadWindow) (globalThis as Record<string, unknown>).window = {};
  // What three's loader asks for to read the shipped files. Without these it threw ("self is not defined"),
  // and until B441 (3) the table then fell back to plain shapes without a word: the runs named [GLB] here
  // were runs of the plain shapes. The files are read now, and a file that does not load is an error.
  const lent = Object.keys(LOADER_GLOBALS).filter((k) => !(k in globalThis));
  for (const k of lent) (globalThis as Record<string, unknown>)[k] = LOADER_GLOBALS[k];
  const spy = vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const clean = url.replace(/^\/+/, "");
    const abs = resolve(process.cwd(), "public", clean);
    const buf = readFileSync(abs);
    const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    const loader = new GLTFLoader();
    return await new Promise((res, rej) => loader.parse(ab, "", res, rej));
  });
  return () => {
    spy.mockRestore();
    for (const k of lent) delete (globalThis as Record<string, unknown>)[k];
    if (!hadWindow) delete (globalThis as Record<string, unknown>).window;
  };
};

/** Asserts every visible Object3D transform, InstancedMesh matrix, 64-bit place, and card UV offset is strictly finite. */
const assertAllSceneTransformsFinite = (root: THREE.Object3D): void => {
  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    for (const v of [
      obj.position.x,
      obj.position.y,
      obj.position.z,
      obj.quaternion.x,
      obj.quaternion.y,
      obj.quaternion.z,
      obj.quaternion.w,
      obj.scale.x,
      obj.scale.y,
      obj.scale.z,
    ]) {
      expect(Number.isFinite(v), `${obj.name} has non-finite TRS component`).toBe(true);
    }
    for (let i = 0; i < 16; i++) {
      expect(Number.isFinite(obj.matrixWorld.elements[i]), `${obj.name} matrixWorld[${i}] non-finite`).toBe(true);
    }
    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      const im = obj as THREE.InstancedMesh;
      const arr = im.instanceMatrix.array as Float32Array;
      const placeFn = im.userData.place as ((row: number) => number[]) | undefined;
      for (let r = 0; r < im.count; r++) {
        for (let k = 0; k < 16; k++) {
          expect(Number.isFinite(arr[r * 16 + k]), `${im.name} instanceMatrix[${r}][${k}] non-finite`).toBe(true);
        }
        if (placeFn) {
          const m64 = placeFn(r);
          for (let k = 0; k < 16; k++) {
            expect(Number.isFinite(m64[k]), `${im.name} place(${r})[${k}] non-finite`).toBe(true);
          }
        }
      }
      if (im.name === "every card") {
        const uvAttr = im.geometry.getAttribute(CARD_UV_OFFSET_ATTR) as THREE.InstancedBufferAttribute | undefined;
        expect(uvAttr).toBeDefined();
        if (uvAttr) {
          for (let r = 0; r < im.count; r++) {
            expect(Number.isFinite(uvAttr.getX(r)), `cardUvOffset.x[${r}] non-finite`).toBe(true);
            expect(Number.isFinite(uvAttr.getY(r)), `cardUvOffset.y[${r}] non-finite`).toBe(true);
          }
        }
      }
    }
  });
};

/** Captures a deterministic snapshot of all visible meshes' matrices and card UV offsets for bit-exact comparison. */
const captureDrawSignature = (root: THREE.Object3D): Record<string, number[]> => {
  root.updateMatrixWorld(true);
  const sig: Record<string, number[]> = {};
  root.traverse((obj) => {
    if ((obj as THREE.InstancedMesh).isInstancedMesh) {
      const im = obj as THREE.InstancedMesh;
      const placeFn = im.userData.place as ((row: number) => number[]) | undefined;
      const vals: number[] = [im.visible ? 1 : 0, im.count];
      for (let r = 0; r < im.count; r++) {
        if (placeFn) vals.push(...placeFn(r));
        else {
          const arr = im.instanceMatrix.array as Float32Array;
          for (let k = 0; k < 16; k++) vals.push(arr[r * 16 + k]);
        }
      }
      if (im.name === "every card") {
        const uvAttr = im.geometry.getAttribute(CARD_UV_OFFSET_ATTR) as THREE.InstancedBufferAttribute | undefined;
        if (uvAttr) {
          for (let r = 0; r < im.count; r++) vals.push(uvAttr.getX(r), uvAttr.getY(r));
        }
      }
      sig[`im:${im.name}`] = vals;
    } else if (obj.parent === root && obj.name && !obj.name.startsWith("table")) {
      sig[`obj:${obj.name}`] = [
        obj.visible ? 1 : 0,
        obj.position.x,
        obj.position.y,
        obj.position.z,
        obj.quaternion.x,
        obj.quaternion.y,
        obj.quaternion.z,
        obj.quaternion.w,
      ];
    }
  });
  return sig;
};

const makeView = (hands: Record<SeatName, Card[]>): TableView => {
  const seats: Record<string, unknown> = {};
  for (const s of SEAT_NAMES) {
    seats[s] = {
      cards: hands[s],
      stacks: 6,
      rolls: 1,
      bet: 0,
      folded: false,
      allIn: false,
      out: false,
    };
  }
  return {
    phase: "bet1",
    hand: 1,
    dealer: "Sal",
    order: [...SEAT_NAMES],
    turn: "You",
    pot: 0,
    seats,
  } as unknown as TableView;
};

const dealCardsFromDeck = (deck: Card[], offset: number): Record<SeatName, Card[]> => {
  const hands = {} as Record<SeatName, Card[]>;
  for (let s = 0; s < SEAT_NAMES.length; s++) {
    const seat = SEAT_NAMES[s];
    hands[seat] = [];
    for (let k = 0; k < 5; k++) {
      hands[seat].push(deck[(offset + s * 5 + k) % deck.length]);
    }
  }
  return hands;
};

afterEach(() => {
  disposeTable();
});

describe("Table & Props Pass 17 — NaN/Infinity/Corrupt-Thing Resilience & Rapid Deal/Muck/Pot Stress Audit", () => {
  for (const tier of TIERS) {
    it(`[${tier}] survives NaN/Infinity/-Infinity/1e18/negative ticks, transforms, velocities & liquid levels and recovers bit-exact on the next valid tick`, async () => {
      const ctx = makeCtx(101);

      // 1. Clean reference mount that only ever draws valid state.
      const cleanStage = makeStage(tier);
      const cleanWorld = emptyWorld(config, 101);
      system.init(cleanWorld, ctx);
      await buildTable(cleanStage, ctx);
      drawTable(cleanWorld);
      const expectedSig = captureDrawSignature(cleanStage.root);
      disposeTable();

      // 2. Stress mount that endures extreme corrupt ticks and transforms, then must recover bit-exact.
      const stressStage = makeStage(tier);
      const world = emptyWorld(config, 101);
      system.init(world, ctx);
      await buildTable(stressStage, ctx);

      // Snapshot clean state of every thing so we can restore it for the exact-recovery tick.
      const savedThings = world.things.list.map((t) => ({
        id: t.id,
        p: [...t.p] as [number, number, number],
        q: [...t.q] as [number, number, number, number],
        v: [...t.v] as [number, number, number],
        w: [...t.w] as [number, number, number],
        asleep: t.asleep,
        where: t.where,
        fill: typeof t.data.fill === "number" ? t.data.fill : undefined,
        index: t.data.index,
      }));

      const badScalars = [NaN, Infinity, -Infinity, 1e18, -1e18, -999];
      const badQuats: [number, number, number, number][] = [
        [NaN, NaN, NaN, NaN],
        [Infinity, -Infinity, 0, 1],
        [0, 0, 0, 0],
        [1e18, -1e18, 1e18, 1e18],
        [1e308, 1e308, 1e308, 1e308],
      ];

      // Poison every prop category (cards, stacks, rolls, glass, whiskey_bottle, die, ranking_card, beer_case, ashtray)
      // and step + draw across every adversarial tick value.
      for (let round = 0; round < badScalars.length; round++) {
        const bad = badScalars[round];
        const badQ = badQuats[round % badQuats.length];
        for (let i = 0; i < world.things.list.length; i++) {
          const t = world.things.list[i];
          t.p = [bad, bad, -bad];
          t.q = [...badQ];
          t.v = [bad, -bad, bad];
          t.w = [-bad, bad, -bad];
          t.asleep = i % 2 === 0; // test both sleeping and awake corrupted props
          if (typeof t.data.fill === "number") t.data.fill = bad;
          if (t.kind === "card") t.data.index = bad;
        }
        // Corrupt hand wrist poses too.
        world.hands.left.wrist.p = [bad, bad, bad];
        world.hands.left.wrist.q = [...badQ];
        world.hands.right.wrist.p = [-bad, bad, -bad];
        world.hands.right.wrist.q = [...badQ];

        // Direct draw on raw corrupted state (before step repairs anything) must never throw or emit NaN/Infinity.
        expect(() => drawTable(world)).not.toThrow();
        assertAllSceneTransformsFinite(stressStage.root);

        // Step on adversarial tick must never throw and must repair free props back to finite bounded values.
        expect(() => system.step(world, stillInputs(0, config), bad, ctx)).not.toThrow();
        for (const t of world.things.list) {
          for (const c of t.p) expect(Number.isFinite(c), `${t.id} p non-finite after step(${bad})`).toBe(true);
          for (const c of t.q) expect(Number.isFinite(c), `${t.id} q non-finite after step(${bad})`).toBe(true);
          for (const c of t.v) expect(Number.isFinite(c), `${t.id} v non-finite after step(${bad})`).toBe(true);
          for (const c of t.w) expect(Number.isFinite(c), `${t.id} w non-finite after step(${bad})`).toBe(true);
          if (typeof t.data.fill === "number") {
            expect(Number.isFinite(t.data.fill) && t.data.fill >= 0 && t.data.fill <= 1).toBe(true);
          }
        }
        expect(() => drawTable(world)).not.toThrow();
        assertAllSceneTransformsFinite(stressStage.root);
      }

      // 3. Exact recovery on the VERY NEXT valid tick: restore valid thing state and draw once.
      for (const s of savedThings) {
        const t = thingById(world.things, s.id)!;
        t.p = [...s.p];
        t.q = [...s.q];
        t.v = [...s.v];
        t.w = [...s.w];
        t.asleep = s.asleep;
        t.where = s.where;
        if (s.fill !== undefined) t.data.fill = s.fill;
        if (s.index !== undefined) t.data.index = s.index;
      }
      drawTable(world);
      assertAllSceneTransformsFinite(stressStage.root);
      const recoveredSig = captureDrawSignature(stressStage.root);
      expect(recoveredSig).toEqual(expectedSig);
    });

    it(`[${tier}] handles unknown/corrupt thing.kind, missing optional fields, empty piles, and extreme stack/bill/card counts`, async () => {
      const ctx = makeCtx(202);
      const stage = makeStage(tier);
      const world = emptyWorld(config, 202);
      system.init(world, ctx);
      await buildTable(stage, ctx);

      // A. Unknown/corrupt thing.kind & missing optional fields (including prototype property names).
      const corruptThings = [
        { id: "corrupt.unknown", kind: "nonexistent_prop", p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.proto", kind: "__proto__", p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.toString", kind: "toString", p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.constructor", kind: "constructor", p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.emptyKind", kind: "", p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.nullKind", kind: null, p: [0, TABLE.feltY, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.missingData", kind: "card", p: [0, TABLE.feltY + 0.01, 0], q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: null, where: "table", owner: null, data: undefined },
        { id: "corrupt.missingArrays", kind: "die", p: undefined, q: undefined, v: undefined, w: undefined, asleep: false, heldBy: null, where: "table", owner: null, data: {} },
        { id: "corrupt.nullEntry" } as unknown,
        null as unknown,
      ] as unknown as Thing[];

      for (const ct of corruptThings) world.things.list.push(ct);
      expect(() => drawTable(world)).not.toThrow();
      assertAllSceneTransformsFinite(stage.root);
      expect(() => system.step(world, stillInputs(1, config), 1, ctx)).not.toThrow();
      expect(() => drawTable(world)).not.toThrow();
      assertAllSceneTransformsFinite(stage.root);

      // B. Empty piles / empty thing list: zero throws, zero visible instanced meshes.
      world.things.list = [];
      expect(() => system.step(world, stillInputs(2, config), 2, ctx)).not.toThrow();
      expect(() => drawTable(world)).not.toThrow();
      assertAllSceneTransformsFinite(stage.root);
      stage.root.traverse((obj) => {
        if ((obj as THREE.InstancedMesh).isInstancedMesh) {
          const im = obj as THREE.InstancedMesh;
          expect(im.count).toBe(0);
          expect(im.visible).toBe(false);
        }
      });

      // C. Extreme stack/bill/card counts (300 stacks + 200 bills + 150 cards) beyond DEFAULT_ROOM.
      for (let i = 0; i < 300; i++) {
        const t = makeThing(world.things, "stack", [0, TABLE.feltY, 0], { id: `extreme.stack.${i}` });
        layAt(world.things, t, 0.05 * (i % 3), 0.05 * Math.floor((i % 9) / 3), qLying(0));
      }
      for (let i = 0; i < 200; i++) {
        const t = makeThing(world.things, "bill", [-0.15, TABLE.feltY, 0.05], { id: `extreme.bill.${i}` });
        layAt(world.things, t, -0.15, 0.05, qLying(0.3));
      }
      for (let i = 0; i < 150; i++) {
        const t = makeThing(world.things, "card", [0.18, TABLE.feltY, -0.05], {
          id: `extreme.card.${i}`,
          data: { index: i % 52, spot: "loose", seat: "", slot: i },
        });
        layAt(world.things, t, 0.18, -0.05, qLying(0, true));
      }

      expect(() => system.step(world, stillInputs(3, config), 3, ctx)).not.toThrow();
      expect(() => drawTable(world)).not.toThrow();
      assertAllSceneTransformsFinite(stage.root);

      // Every extreme thing stays finite and below the room ceiling.
      for (const t of world.things.list) {
        expect(Number.isFinite(t.p[0]) && Number.isFinite(t.p[1]) && Number.isFinite(t.p[2])).toBe(true);
        expect(t.p[1]).toBeLessThanOrEqual(ROOM.ceiling);
      }
      // Verify instanced meshes grew cleanly to hold all extreme counts.
      const stackMesh = stage.root.getObjectByName("every stack") as THREE.InstancedMesh;
      const billMesh = stage.root.getObjectByName("every bill") as THREE.InstancedMesh;
      const cardMesh = stage.root.getObjectByName("every card") as THREE.InstancedMesh;
      expect(stackMesh.count).toBe(300);
      expect(billMesh.count).toBe(200);
      expect(cardMesh.count).toBe(150);
    });

    for (const useGlb of [true, false]) {
      const mode = useGlb ? "GLB" : "stand-in";

      it(`[${tier}][${mode}] rapid 1,000-tick deal -> flip -> muck -> pot-sweep -> reset churn has zero per-tick GPU allocations`, async () => {
        const restoreGlb = useGlb ? installShippedGlbLoader() : null;
        try {
          const ctx = makeCtx(303);
          const stage = makeStage(tier);
          const world = emptyWorld(config, 303);
          system.init(world, ctx);
          await buildTable(stage, ctx);

          // Warm-up draw to settle any one-time alone-shape setup (e.g. ranking_card / beer_case / ashtray).
          drawTable(world);
          const baseline = snapshotResources(stage.root);

          const deck = freshDeck();
          let newGeo = 0;
          let newMat = 0;
          let newTex = 0;
          let newInstancedMesh = 0;
          let newInstancedAttr = 0;

          const CYCLE = 40; // 25 rapid full hands across 1,000 ticks
          for (let tick = 1; tick <= TOTAL_CHURN_TICKS; tick++) {
            const phase = (tick - 1) % CYCLE;
            const handIdx = Math.floor((tick - 1) / CYCLE);
            const events: GameEvent[] = [];

            if (phase === 0) {
              // Ante + start deal.
              const hands = dealCardsFromDeck(deck, handIdx * 7);
              world.game.view = makeView(hands);
              for (const seat of SEAT_NAMES) {
                events.push({ kind: "ante_paid", seat, stacks: 1 } as unknown as GameEvent);
              }
              events.push({ kind: "deal_started" } as unknown as GameEvent);
            } else if (phase === 2) {
              // Deal done -> cards fly to all 4 seats.
              events.push({ kind: "deal_done", seatsDealt: [...SEAT_NAMES] } as unknown as GameEvent);
            } else if (phase === 12) {
              // Bets/raises into the pot.
              events.push({ kind: "move", seat: "Donnie", move: "bet", stacks: 1, stacksSlidBack: 0 } as unknown as GameEvent);
              events.push({ kind: "move", seat: "Sal", move: "call", stacks: 1, stacksSlidBack: 0 } as unknown as GameEvent);
            } else if (phase === 18) {
              // Muck (fold) Vince and You.
              events.push({ kind: "move", seat: "Vince", move: "fold", stacks: 0, stacksSlidBack: 0 } as unknown as GameEvent);
              events.push({ kind: "move", seat: "You", move: "fold", stacks: 0, stacksSlidBack: 0 } as unknown as GameEvent);
            } else if (phase === 24) {
              // Flip / showdown for remaining hands.
              events.push({ kind: "hand_shown", seat: "Sal" } as unknown as GameEvent);
              events.push({ kind: "hand_shown", seat: "Donnie" } as unknown as GameEvent);
            } else if (phase === 30) {
              // Pot sweep to rotating winner.
              const winner = SEAT_NAMES[handIdx % SEAT_NAMES.length];
              events.push({ kind: "pot_pushed", to: [winner] } as unknown as GameEvent);
            } else if (phase === 36) {
              // Hand ended -> gather cards back to deck & reset.
              events.push({ kind: "hand_ended" } as unknown as GameEvent);
            }

            world.game.happenings = events;
            system.step(world, stillInputs(tick, config), tick, ctx);
            drawTable(world);

            // Check per-tick GPU allocations every tick (zero tolerance).
            const snap = snapshotResources(stage.root);
            newGeo += countNew(snap.geometries, baseline.geometries);
            newMat += countNew(snap.materials, baseline.materials);
            newTex += countNew(snap.textures, baseline.textures);
            newInstancedMesh += countNew(snap.instancedMeshes, baseline.instancedMeshes);
            newInstancedAttr += countNew(snap.instancedAttrs, baseline.instancedAttrs);

            // Sample finite transform check every 25 ticks and on the final tick.
            if (tick % 25 === 0 || tick === TOTAL_CHURN_TICKS) {
              assertAllSceneTransformsFinite(stage.root);
              expect(cardsOf(world.things).length).toBe(CARD_COUNT);
            }
          }

          expect(newGeo, "per-tick new BufferGeometry allocations").toBe(0);
          expect(newMat, "per-tick new Material allocations").toBe(0);
          expect(newTex, "per-tick new Texture allocations").toBe(0);
          expect(newInstancedMesh, "per-tick new InstancedMesh allocations").toBe(0);
          expect(newInstancedAttr, "per-tick new InstancedBufferAttribute allocations").toBe(0);
          expect(cardsOf(world.things).length).toBe(CARD_COUNT);
        } finally {
          disposeTable();
          restoreGlb?.();
        }
      });
    }
  }
});
