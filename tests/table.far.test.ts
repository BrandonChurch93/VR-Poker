// The table's lamp's pass on the rough tier (the lead's rulings B886 and B967, Dec 5, 2026; src/scenes/table/farcast.ts).
// Written by the table's packer; the unit is the table's builder's.
//
// What was MEASURED on the page (rough, 1280 by 720, hand.before-draw frame 33, join 4a1e7ed3): the table drew 19
// times into the lamp's shadow picture. With what never moves in one caster (`table.caster`) and the cap, the
// matchbook, the bottle opener and the cigar cutter casting nothing while they lie at rest: 8. With the peanut
// bowls and the cigar box at rest out of it too (B1045 (1)): 6.
//
// This file builds the table from the real files with no page and counts the shapes that would be drawn into the
// lamp's pass (shown, `castShadow`, once for each material of the shape): 6 or fewer as it stands, and more than
// 8 with both asked off, so the first test fails without the change. The frame's own count (100 or fewer) can
// only be read on a page: tests/table.far.browser.test.ts.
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
const REST_KINDS = ["cap", "matchbook", "bottle_opener", "cigar_cutter", "peanut_bowl", "cigar_box"];
/** The speed, m/s, that slides each thing about 50 mm over the table by the world's own step (MEASURED in the test's own line). */
const PUSH: Record<string, number> = { ashtray: 0.73, cap: 0.64, peanut_bowl: 0.7, cigar_box: 0.7 };

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};

/** The table built on a tier from the files on disk, picture T's things at rest (less the house card), drawn once. `search` is the page's address. */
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
  // Picture T lays a house card on the felt, which the table then draws; the page's hand.before-draw frame has none
  // drawn by the table (MEASURED: no line `every house_card` in far_count.mjs's count of that frame). Taken away
  // here so the things are the frame's kinds.
  for (const t of world.things.list) if (t && typeof t === "object" && t.kind === "house_card") t.where = "away";
  await drawer.buildTable(stage, ctx);
  const draw = (): void => table.system.draw?.(world, FRAME);
  draw();
  // The stage's root: the table's group and, beside it, the caster.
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
    const n = Array.isArray(m.material) ? Math.max(1, m.geometry.groups.length || m.material.length) : 1;
    for (let i = 0; i < n; i++) out.push(m.name);
  });
  return out.sort();
};
/** The triangles the caster holds on this frame: its draw range inside the lamp's pass. */
const casterTriangles = (root: THREE.Object3D): number => {
  const c = root.getObjectByName("table.caster") as THREE.Mesh;
  (c.onBeforeShadow as unknown as () => void)();
  const n = c.geometry.drawRange.count / 3;
  (c.onAfterShadow as unknown as () => void)();
  return n;
};
const thingOf = (world: World, kind: string) => world.things.list.find((t) => t && typeof t === "object" && t.kind === kind)!;

let dispose: (() => void) | null = null;
afterEach(() => {
  dispose?.();
  dispose = null;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the table's lamp's pass on the rough tier (B886, B967)", () => {
  it("as it stands: 6 draws or fewer, one of them the caster, and the six kinds of B967 and B1045 cast nothing at rest", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    console.log(`MEASURED rough, picture T at rest, no page: the lamp's pass of the table ${draws.length} draws: ${draws.join(", ")}; the caster ${casterTriangles(t.root)} triangles`);
    expect(draws.length).toBeLessThanOrEqual(6);
    expect(draws).toContain("table.caster");
    for (const kind of REST_KINDS) expect(draws, `every ${kind} at rest`).not.toContain(`every ${kind}`);
    // The keys and the lighter keep their shadow (B967, 2b). Since B1295 (2), step (b), it is drawn by the caster
    // while they lie at rest (tests/table.restcast.test.ts); before, each was a draw of its own here.
    for (const kind of ["keys", "lighter"]) {
      const shape = t.root.getObjectByName(`every ${kind}`) as THREE.Mesh;
      expect(shape.castShadow || shape.userData.castsThrough === "table.caster", `the ${kind} keep their shadow, their own or the caster's`).toBe(true);
    }
    const caster = t.root.getObjectByName("table.caster") as THREE.Mesh;
    // Outside the lamp's pass the caster's draw range is past the end of its index: the main pass makes no draw of it.
    expect(caster.geometry.drawRange.start).toBeGreaterThan((caster.geometry.index as THREE.BufferAttribute).count);
    expect(caster.geometry.drawRange.count).toBe(0);
    expect(casterTriangles(t.root)).toBeGreaterThan(5000);
  });

  it("with both asked off (?tableOneCaster=0&tableRestNoShadow=none) it is more than 8: the count before the change", async () => {
    const t = await built("rough", "?tableOneCaster=0&tableRestNoShadow=none");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    console.log(`MEASURED rough, both asked off: the lamp's pass of the table ${draws.length} draws`);
    expect(draws.length).toBeGreaterThan(8);
    expect(t.root.getObjectByName("table.caster")).toBeUndefined();
    for (const kind of REST_KINDS) expect(draws).toContain(`every ${kind}`);
  });

  it("a kind casts again while one of it is in a hand, and a lifted ashtray leaves the caster and casts by itself", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const atRest = casterTriangles(t.root);
    const cap = thingOf(t.world, "cap");
    cap.where = "hand";
    t.draw();
    expect(lampDraws(t.root)).toContain("every cap");
    cap.where = "table";
    t.draw();
    expect(lampDraws(t.root)).not.toContain("every cap");

    const before = lampDraws(t.root).length;
    const ashtray = thingOf(t.world, "ashtray");
    ashtray.where = "hand";
    ashtray.p = [ashtray.p[0], ashtray.p[1] + 0.2, ashtray.p[2]];
    t.draw();
    const lifted = casterTriangles(t.root);
    console.log(`MEASURED rough: the caster ${atRest} triangles with the ashtray at rest, ${lifted} with it in a hand; the lamp's pass ${before} draws at rest, ${lampDraws(t.root).length} lifted`);
    expect(lifted).toBeLessThan(atRest);
    expect(lampDraws(t.root).length).toBe(before + 1);
    ashtray.where = "table";
    ashtray.p = [ashtray.p[0], ashtray.p[1] - 0.2, ashtray.p[2]];
    t.draw();
    expect(casterTriangles(t.root)).toBe(atRest);
    expect(lampDraws(t.root).length).toBe(before);
  });

  it("a thing the world itself moves is not at rest: a pushed ashtray is out of the caster from the first moving tick to the tick it sleeps; a pushed cap, peanut bowl and cigar box cast for as long", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const things = await import("../src/scenes/table/things");
    const clock = clockNumbers();
    const atRest = casterTriangles(t.root);
    const before = lampDraws(t.root);
    for (const kind of ["ashtray", "cap", "peanut_bowl", "cigar_box"]) {
      const thing = thingOf(t.world, kind);
      const from = [...thing.p];
      // A push by the world's own step: woken with a speed along the table, then stepped a tick at a time.
      // Toward -x, away from the ranking card: the table's rule (slipOffCard) slides a thing that slows over the card back off it,
      // and an ashtray pushed toward +x ended 2.1 mm from where it began.
      things.wake(thing);
      thing.v = [-PUSH[kind], 0, 0];
      let ticks = 0;
      let moving = 0;
      do {
        things.stepFreeThings(t.world.things, clock, ticks);
        ticks++;
        t.draw();
        if (!thing.asleep) {
          moving++;
          if (kind === "ashtray") {
            expect(casterTriangles(t.root), `tick ${ticks}: the moving ashtray is out of the caster`).toBeLessThan(atRest);
            expect(lampDraws(t.root).length, `tick ${ticks}: the moving ashtray casts by itself, one draw more`).toBe(before.length + 1);
          } else expect(lampDraws(t.root), `tick ${ticks}: the moving ${kind} casts`).toContain(`every ${kind}`);
        }
      } while (!thing.asleep && ticks < 600);
      const went = Math.hypot(thing.p[0] - from[0], thing.p[2] - from[2]);
      console.log(`MEASURED rough: a ${kind} pushed at ${PUSH[kind]} m/s went ${(went * 1000).toFixed(1)} mm in ${moving} moving ticks and slept on tick ${ticks}`);
      expect(thing.asleep, `the ${kind} sleeps again`).toBe(true);
      expect(moving).toBeGreaterThan(0);
      expect(went * 1000, `the ${kind} was pushed about 50 mm`).toBeGreaterThan(40);
      expect(went * 1000).toBeLessThan(60);
      // On the tick it sleeps (the draw above was that tick's): back as it was.
      expect(casterTriangles(t.root), `the ${kind} asleep: the caster whole again`).toBe(atRest);
      expect(lampDraws(t.root)).toEqual(before);
    }
  });

  it("film: no caster is built and the six kinds cast at rest", async () => {
    const t = await built("film");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    expect(t.root.getObjectByName("table.caster")).toBeUndefined();
    for (const kind of REST_KINDS) expect(draws).toContain(`every ${kind}`);
  });
});
