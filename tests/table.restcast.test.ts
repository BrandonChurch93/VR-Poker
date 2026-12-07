// THE MONEY, THE KEYS, THE LIGHTER AND THE DICE AT REST CAST THROUGH THE TABLE'S ONE CASTER (the lead's B1295 (2),
// step (b), Dec 5, 2026; src/scenes/table/farcast.ts and draw.ts). Rough tier only.
//
// Before: each of the five kinds (banded stacks, rolls, keys, lighter, dice), drawn in instances from one shape,
// was one draw of its own in the lamp's shadow pass. Now, while EVERY thing drawn from a kind's shape lies at
// rest, each one's corners are written into `table.caster` at its place and the kind's own shape casts nothing;
// while one of the kind is in a hand, in the air, with a man or moved by the world, the shape casts by itself as
// before and is out of the caster.
//
// This file builds the table from the real files with no page (as tests/table.far.test.ts does) and reads the
// shapes that would be drawn into the lamp's pass, the caster's triangles and the caster's corners. Nothing is
// drawn; the frame's own count can only be read on a page. Not run in a headset.
// It fails on the code before: the five kinds cast by themselves at rest.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";

type Tier = "rough" | "film";
const FRAME = { diagnostic: "none" } as FrameInfo;
/** Step (b)'s five kinds. */
const KINDS = ["stack", "roll", "keys", "lighter", "die"];
const CASTER = "table.caster";

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};

/** The table built on a tier from the files on disk, picture T's things at rest, drawn once. `search` is the page's address. */
const built = async (tier: Tier, search = ""): Promise<{ root: THREE.Object3D; world: World; draw: () => void; dispose: () => void }> => {
  vi.resetModules();
  vi.stubGlobal("window", { location: { search } });
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    return parseGlbFromDisk(`public/models/table/${url.includes("table_props.") ? "table_props" : "table"}.${set}.glb`) as never;
  });
  const table = await import("../src/scenes/table");
  const drawer = await import("../src/scenes/table/draw");
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier, standIn: (id: string, object: THREE.Object3D) => markStandIn(id, object) } as Stage;
  const ctx = { clock: clockNumbers(), config } as Ctx;
  const world = emptyWorld(config, 1987);
  table.setPictureT(world.things);
  await drawer.buildTable(stage, ctx);
  const draw = (): void => table.system.draw?.(world, FRAME);
  draw();
  return { root, world, draw, dispose: drawer.disposeTable };
};

const shown = (o: THREE.Object3D): boolean => {
  for (let x: THREE.Object3D | null = o; x; x = x.parent) if (!x.visible) return false;
  return true;
};
/** The shapes the lamp's pass would draw, by name, once for each material of a shape. */
const lampDraws = (root: THREE.Object3D): string[] => {
  const out: string[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.castShadow || !shown(m)) return;
    if ((m as THREE.InstancedMesh).isInstancedMesh && (m as THREE.InstancedMesh).count <= 0) return;
    const n = Array.isArray(m.material) ? Math.max(1, m.geometry.groups.length || m.material.length) : 1;
    for (let i = 0; i < n; i++) out.push(m.name);
  });
  return out.sort();
};
const casterOf = (root: THREE.Object3D): THREE.Mesh => root.getObjectByName(CASTER) as THREE.Mesh;
/** The triangles the caster holds on this frame: its draw range inside the lamp's pass. */
const casterTriangles = (root: THREE.Object3D): number => {
  const c = casterOf(root);
  (c.onBeforeShadow as unknown as () => void)();
  const n = c.geometry.drawRange.count / 3;
  (c.onAfterShadow as unknown as () => void)();
  return n;
};
const shapeOf = (root: THREE.Object3D, kind: string): THREE.InstancedMesh => root.getObjectByName(`every ${kind}`) as THREE.InstancedMesh;
const trianglesOf = (m: THREE.InstancedMesh): number => ((m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count) / 3) * m.count;
/** Every shape that says its shadow is the caster's, and the triangles they hold (a shape drawn in instances: each row's). */
const through = (root: THREE.Object3D): { names: string[]; triangles: number } => {
  const names: string[] = [];
  let triangles = 0;
  root.traverse((o) => {
    const m = o as THREE.InstancedMesh;
    if (!m.isMesh || m.userData.castsThrough !== CASTER) return;
    names.push(m.name);
    triangles += ((m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute("position").count) / 3) * (m.isInstancedMesh ? m.count : 1);
  });
  return { names: names.sort(), triangles };
};
/** The caster's corners in use, under the stage's root, each rounded to 0.01 mm. */
const cornersOf = (root: THREE.Object3D): Set<string> => {
  const c = casterOf(root);
  (c.onBeforeShadow as unknown as () => void)();
  const n = c.geometry.drawRange.count;
  (c.onAfterShadow as unknown as () => void)();
  const index = c.geometry.index as THREE.BufferAttribute;
  const p = c.geometry.getAttribute("position");
  const out = new Set<string>();
  for (let i = 0; i < n; i++) {
    const k = index.getX(i);
    out.add(`${Math.round(p.getX(k) * 1e5)},${Math.round(p.getY(k) * 1e5)},${Math.round(p.getZ(k) * 1e5)}`);
  }
  return out;
};
/** How many corners of a shape's rows are not among the caster's (each row's corners carried to its place under the stage's root), and how many were asked. */
const missing = (root: THREE.Object3D, m: THREE.InstancedMesh, corners: Set<string>): { asked: number; missing: number } => {
  root.updateWorldMatrix(true, true);
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(m.matrixWorld);
  const p = m.geometry.getAttribute("position");
  const row = new THREE.Matrix4();
  const v = new THREE.Vector3();
  let asked = 0;
  let miss = 0;
  const near = (x: number, y: number, z: number): boolean => {
    // The caster keeps 32-bit numbers: a corner on a rounding edge may fall in the next 0.01 mm.
    for (const dx of [0, -1, 1]) for (const dy of [0, -1, 1]) for (const dz of [0, -1, 1]) if (corners.has(`${x + dx},${y + dy},${z + dz}`)) return true;
    return false;
  };
  for (let r = 0; r < m.count; r++) {
    m.getMatrixAt(r, row);
    row.premultiply(toRoot);
    for (let j = 0; j < p.count; j++) {
      v.fromBufferAttribute(p, j).applyMatrix4(row);
      asked++;
      if (!near(Math.round(v.x * 1e5), Math.round(v.y * 1e5), Math.round(v.z * 1e5))) miss++;
    }
  }
  return { asked, missing: miss };
};
const thingsOf = (world: World, kind: string) => world.things.list.filter((t) => t && typeof t === "object" && t.kind === kind && t.where !== "away");

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  dispose = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("rough: the money, the keys, the lighter and the dice at rest cast through the table's one caster (B1295 2, step b)", () => {
  it("picture T at rest: none of the five kinds is a draw of the lamp's pass, each says its shadow is the caster's, and the caster holds every triangle of every one", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    const said = through(t.root);
    const rows: string[] = [];
    for (const kind of KINDS) {
      const m = shapeOf(t.root, kind);
      expect(m, `every ${kind}`).toBeTruthy();
      expect(m.count, `every ${kind}: the things drawn from it`).toBe(thingsOf(t.world, kind).length);
      expect(m.count).toBeGreaterThan(0);
      expect(draws, `every ${kind} at rest is no draw of the lamp's pass`).not.toContain(`every ${kind}`);
      expect(m.castShadow, `every ${kind} casts nothing of its own`).toBe(false);
      expect(m.userData.castsThrough, `every ${kind} says whose its shadow is`).toBe(CASTER);
      rows.push(`${kind} ${m.count} at ${trianglesOf(m) / m.count} triangles`);
    }
    const caster = casterOf(t.root);
    expect(caster.castShadow && caster.visible, "the caster is seen and casts").toBe(true);
    expect(casterTriangles(t.root), `the caster's triangles against the sum of ${said.names.join(", ")}`).toBe(said.triangles);
    console.log(`MEASURED rough, picture T at rest, no page: the lamp's pass of the table ${draws.length} draws: ${draws.join(", ")}; the caster ${casterTriangles(t.root)} triangles, of them ${KINDS.reduce((n, k) => n + trianglesOf(shapeOf(t.root, k)), 0)} of the five kinds (${rows.join("; ")})`);
  });

  it("with the five asked off (?tableRestInCaster=none) the lamp's pass is 5 draws more: the count before the change", async () => {
    const now = await built("rough");
    const with5 = lampDraws(now.root);
    const trianglesNow = casterTriangles(now.root);
    const five = KINDS.reduce((n, k) => n + trianglesOf(shapeOf(now.root, k)), 0);
    now.dispose();
    const t = await built("rough", "?tableRestInCaster=none");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    console.log(`MEASURED rough, picture T at rest: the lamp's pass of the table ${with5.length} draws; with the five asked off ${draws.length}`);
    expect(draws.length).toBe(with5.length + KINDS.length);
    for (const kind of KINDS) {
      expect(draws).toContain(`every ${kind}`);
      expect(shapeOf(t.root, kind).userData.castsThrough).toBeUndefined();
    }
    // The same triangles are drawn into the lamp's pass either way: what left the kinds' own draws is in the caster.
    expect(trianglesNow - casterTriangles(t.root)).toBe(five);
  });

  it("every corner of every one of the five kinds is in the caster where the thing lies", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const corners = cornersOf(t.root);
    const rows: string[] = [];
    for (const kind of KINDS) {
      const read = missing(t.root, shapeOf(t.root, kind), corners);
      expect(read.asked).toBeGreaterThan(0);
      expect(read.missing, `every ${kind}: corners not in the caster within 0.01 mm, of ${read.asked}`).toBe(0);
      rows.push(`${kind} ${read.asked}`);
    }
    console.log(`MEASURED rough: the corners of the five kinds found in the caster within 0.01 mm of where each thing lies: ${rows.join(", ")}; none missing`);
  });

  it("one of a kind in a hand: the kind's shape casts by itself, one draw more, and is out of the caster; let lie again, it is back", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const before = lampDraws(t.root);
    const atRest = casterTriangles(t.root);
    for (const kind of KINDS) {
      const m = shapeOf(t.root, kind);
      const thing = thingsOf(t.world, kind)[0]!;
      const own = trianglesOf(m);
      thing.where = "hand";
      thing.p = [thing.p[0], thing.p[1] + 0.2, thing.p[2]];
      t.draw();
      expect(lampDraws(t.root), `${kind} in a hand: its shape casts`).toContain(`every ${kind}`);
      expect(lampDraws(t.root).length, `${kind} in a hand: one draw more`).toBe(before.length + 1);
      expect(m.castShadow).toBe(true);
      expect(m.userData.castsThrough).toBeUndefined();
      expect(atRest - casterTriangles(t.root), `${kind} in a hand: the caster is less by the kind's triangles`).toBe(own);
      // The others are where they were, corner for corner.
      const corners = cornersOf(t.root);
      for (const other of KINDS) if (other !== kind) expect(missing(t.root, shapeOf(t.root, other), corners).missing, `${kind} in a hand: ${other}'s corners`).toBe(0);
      thing.where = "table";
      thing.p = [thing.p[0], thing.p[1] - 0.2, thing.p[2]];
      t.draw();
      expect(lampDraws(t.root), `${kind} let lie`).toEqual(before);
      expect(casterTriangles(t.root)).toBe(atRest);
      expect(missing(t.root, m, cornersOf(t.root)).missing, `${kind} let lie: its corners`).toBe(0);
    }
  });

  it("a stack the world moves is out of the caster from its first moving tick to the tick it sleeps, and is in it again where it came to lie", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const things = await import("../src/scenes/table/things");
    const { footprintOf, gapBetween } = await import("../src/scenes/table/landing");
    const clock = clockNumbers();
    const before = lampDraws(t.root);
    const atRest = casterTriangles(t.root);
    for (const kind of ["stack", "roll", "die"]) {
      const m = shapeOf(t.root, kind);
      const thing = thingsOf(t.world, kind)[0]!;
      const from = [...thing.p];
      things.wake(thing);
      // Along the rail's line, the way that leads off from the ranking card: its stroke is clear of the two
      // cards (the lead's B1502, 1, Dec 6, 2026: "Move each row's stroke clear of the cards; both bars stay as
      // they are"; a die flicked the other way would end on the ranking card and goes back by B1480, 2:
      // tests/table.rideover.test.ts holds that).
      const far = Math.hypot(thing.p[0], thing.p[2]) || 1;
      const ranking = t.world.things.list.find((g) => g.kind === "ranking_card")!;
      const off = -thing.p[2] * (thing.p[0] - ranking.p[0]) + thing.p[0] * (thing.p[2] - ranking.p[2]) >= 0 ? 1 : -1;
      thing.v = [(-thing.p[2] / far) * 0.5 * off, 0, (thing.p[0] / far) * 0.5 * off];
      const lowCards = t.world.things.list.filter((g) => g.kind === "ranking_card" || g.kind === "house_card").map((g) => footprintOf(g));
      let nearestCardMm = Infinity;
      let ticks = 0;
      let moving = 0;
      do {
        things.stepFreeThings(t.world.things, clock, ticks);
        ticks++;
        t.draw();
        for (const card of lowCards) nearestCardMm = Math.min(nearestCardMm, gapBetween(footprintOf(thing), card) * 1000);
        if (!thing.asleep) {
          moving++;
          expect(lampDraws(t.root), `tick ${ticks}: the moving ${kind} casts by itself`).toContain(`every ${kind}`);
          expect(m.userData.castsThrough, `tick ${ticks}: the moving ${kind}`).toBeUndefined();
        }
      } while (!thing.asleep && ticks < 600);
      const went = Math.hypot(thing.p[0] - from[0], thing.p[2] - from[2]);
      expect(thing.asleep, `the ${kind} sleeps again`).toBe(true);
      expect(moving).toBeGreaterThan(0);
      expect(nearestCardMm, `the ${kind}'s stroke is clear of the two cards: its outline's nearest to one on any tick, mm`).toBeGreaterThanOrEqual(5);
      expect(went * 1000, `the ${kind} went somewhere`).toBeGreaterThan(5);
      expect(lampDraws(t.root), `the ${kind} asleep: the lamp's pass as before`).toEqual(before);
      expect(casterTriangles(t.root)).toBe(atRest);
      expect(missing(t.root, m, cornersOf(t.root)).missing, `the ${kind} asleep ${(went * 1000).toFixed(1)} mm on: its corners are in the caster where it lies now`).toBe(0);
      console.log(`MEASURED rough: a ${kind} pushed at 0.5 m/s went ${(went * 1000).toFixed(1)} mm in ${moving} moving ticks, out of the caster for those, in it again on tick ${ticks}`);
    }
  });

  it("a thing put somewhere else while it sleeps is written again where it lies, and a frame with nothing changed writes nothing", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const caster = casterOf(t.root);
    const version = (): number => (caster.geometry.getAttribute("position") as THREE.BufferAttribute).version;
    const v0 = version();
    t.draw();
    t.draw();
    expect(version(), "two more frames with nothing changed: the caster's corners are not handed over again").toBe(v0);
    const keys = thingsOf(t.world, "keys")[0]!;
    keys.p = [keys.p[0] + 0.03, keys.p[1], keys.p[2] - 0.02];
    t.draw();
    expect(version(), "the keys put 36 mm away: written once").toBe(v0 + 1);
    expect(missing(t.root, shapeOf(t.root, "keys"), cornersOf(t.root)).missing).toBe(0);
    for (const kind of KINDS) expect(missing(t.root, shapeOf(t.root, kind), cornersOf(t.root)).missing, `${kind} after the keys were put elsewhere`).toBe(0);
    // What one writing costs here, in Node on this machine (not a headset): 200 writings, the keys put to and fro.
    const started = performance.now();
    for (let i = 0; i < 200; i++) {
      keys.p = [keys.p[0] + (i % 2 === 0 ? 0.01 : -0.01), keys.p[1], keys.p[2]];
      t.draw();
    }
    const withWrite = (performance.now() - started) / 200;
    const started2 = performance.now();
    for (let i = 0; i < 200; i++) t.draw();
    const without = (performance.now() - started2) / 200;
    expect(version()).toBe(v0 + 201);
    console.log(`MEASURED in Node on this machine (Headset: UNKNOWN): the table's draw step ${without.toFixed(3)} ms a frame with nothing changed, ${withWrite.toFixed(3)} ms a frame with the keys moved and the caster written again from the five kinds on`);
  });

  it("film: no caster is built and the five kinds cast by themselves", async () => {
    const t = await built("film");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    expect(t.root.getObjectByName(CASTER)).toBeUndefined();
    for (const kind of KINDS) {
      expect(draws).toContain(`every ${kind}`);
      expect(shapeOf(t.root, kind).userData.castsThrough).toBeUndefined();
    }
  });
});
