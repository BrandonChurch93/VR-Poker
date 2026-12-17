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
// THE LIGHTER SINCE ITS LID TURNS (B8141 / B8163, src/scenes/table/lighterdraw.ts; these rows by the lead's B10214,
// Dec 17, 2026: "Verify active hinge and lamp support rather than dropping coverage"). A lighter is no longer a row
// of the shape "every lighter": draw.ts hands each one to the hinged drawer, a slot `lighter.N` under
// "table.thing.lighter.hinged" with a mesh "lighter.body" and a mesh "lighter.lid" turned about the hinge. The
// four other kinds are read as before, row for row. The lighter is read where it is drawn now: one shown slot a
// lighter under its own id, both meshes shown and casting into the lamp's pass by themselves on every frame, at
// rest too (they are NOT in the caster: step (b)'s saving does not hold for this one kind, and the rows below
// count its draws so), nothing of it drawn a second time from "every lighter", and the lid turned by `data.open`.
const CAST_THROUGH = KINDS.filter((k) => k !== "lighter");
const HINGED = "table.thing.lighter.hinged";
const HINGED_MESHES = ["lighter.body", "lighter.lid"];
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
/** The hinged lighters as drawn: each shown slot with its two meshes. */
const lightersOf = (root: THREE.Object3D): { slot: THREE.Object3D; body: THREE.Mesh; lid: THREE.Mesh }[] => {
  const group = root.getObjectByName(HINGED);
  if (!group) return [];
  return group.children.filter((c) => shown(c)).map((slot) => ({ slot, body: slot.getObjectByName("lighter.body") as THREE.Mesh, lid: slot.getObjectByName("lighter.lid") as THREE.Mesh }));
};
/** The lamp's draws that are a hinged lighter's. */
const hingedDraws = (draws: readonly string[]): string[] => draws.filter((n) => HINGED_MESHES.includes(n));
/** The draws a mesh is in the lamp's pass, as `lampDraws` counts them. */
const drawsOfMesh = (m: THREE.Mesh): number => (Array.isArray(m.material) ? Math.max(1, m.geometry.groups.length || m.material.length) : 1);
/**
 * The hinged lighter held to the world on this frame: one shown slot a lighter, under its id; both meshes shown,
 * casting by themselves and not through the caster; in the lamp's pass once for each material; and none drawn
 * from "every lighter" as well. Gives the lighter's draws in the lamp's pass.
 */
const holdLighters = (root: THREE.Object3D, world: World, draws: readonly string[], when: string): number => {
  const things = thingsOf(world, "lighter");
  const drawn = lightersOf(root);
  expect(things.length, `${when}: lighters in the world`).toBeGreaterThan(0);
  expect(drawn.map((d) => String(d.slot.userData.thingId)).sort(), `${when}: one shown slot a lighter, under its id`).toEqual(things.map((t) => String(t.id)).sort());
  let asked = 0;
  for (const d of drawn) for (const m of [d.body, d.lid]) {
    expect(m, `${when}: ${d.slot.name}`).toBeInstanceOf(THREE.Mesh);
    expect(shown(m), `${when}: ${m.name} is shown`).toBe(true);
    expect(m.castShadow, `${when}: ${m.name} casts by itself`).toBe(true);
    expect(m.userData.castsThrough, `${when}: ${m.name} is not the caster's`).toBeUndefined();
    expect(m.geometry.getAttribute("position").count, `${when}: ${m.name} has a shape`).toBeGreaterThan(0);
    asked += drawsOfMesh(m);
  }
  expect(hingedDraws(draws).length, `${when}: the lighter's draws of the lamp's pass`).toBe(asked);
  expect(asked).toBeGreaterThan(0);
  const every = root.getObjectByName("every lighter") as THREE.InstancedMesh | undefined;
  expect(every ? every.count : 0, `${when}: no lighter is drawn from "every lighter" as well`).toBe(0);
  expect(draws, `${when}: "every lighter" is no draw of the lamp's pass`).not.toContain("every lighter");
  return asked;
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
    for (const kind of CAST_THROUGH) {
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
    // The lighter, where it is drawn now: by itself in the lamp's pass at rest, and not in the caster.
    const own = holdLighters(t.root, t.world, draws, "at rest");
    for (const name of HINGED_MESHES) expect(said.names, `${name} is not among the caster's`).not.toContain(name);
    console.log(`MEASURED rough, picture T at rest, no page: the lamp's pass of the table ${draws.length} draws: ${draws.join(", ")}; the caster ${casterTriangles(t.root)} triangles, of them ${CAST_THROUGH.reduce((n, k) => n + trianglesOf(shapeOf(t.root, k)), 0)} of the four kinds drawn in instances (${rows.join("; ")}); the hinged lighter ${own} draws of its own at rest (step (b) had it in the caster: 0 draws)`);
  });

  it("with the five asked off (?tableRestInCaster=none) the lamp's pass is 4 draws more, one for each kind drawn in instances; the hinged lighter's own draws are the same either way", async () => {
    const now = await built("rough");
    const with5 = lampDraws(now.root);
    const trianglesNow = casterTriangles(now.root);
    const five = CAST_THROUGH.reduce((n, k) => n + trianglesOf(shapeOf(now.root, k)), 0);
    const lighterWith = holdLighters(now.root, now.world, with5, "the five in the caster");
    now.dispose();
    const t = await built("rough", "?tableRestInCaster=none");
    dispose = t.dispose;
    const draws = lampDraws(t.root);
    console.log(`MEASURED rough, picture T at rest: the lamp's pass of the table ${with5.length} draws; with the five asked off ${draws.length}`);
    expect(draws.length).toBe(with5.length + CAST_THROUGH.length);
    for (const kind of CAST_THROUGH) {
      expect(draws).toContain(`every ${kind}`);
      expect(shapeOf(t.root, kind).userData.castsThrough).toBeUndefined();
    }
    expect(holdLighters(t.root, t.world, draws, "the five asked off"), "the lighter's own draws with the five asked off").toBe(lighterWith);
    // The same triangles are drawn into the lamp's pass either way: what left the kinds' own draws is in the caster.
    expect(trianglesNow - casterTriangles(t.root)).toBe(five);
  });

  it("every corner of every one of the four kinds drawn in instances is in the caster where the thing lies", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const corners = cornersOf(t.root);
    const rows: string[] = [];
    for (const kind of CAST_THROUGH) {
      const read = missing(t.root, shapeOf(t.root, kind), corners);
      expect(read.asked).toBeGreaterThan(0);
      expect(read.missing, `every ${kind}: corners not in the caster within 0.01 mm, of ${read.asked}`).toBe(0);
      rows.push(`${kind} ${read.asked}`);
    }
    console.log(`MEASURED rough: the corners of the four kinds found in the caster within 0.01 mm of where each thing lies: ${rows.join(", ")}; none missing`);
  });

  it("one of a kind in a hand: the kind's shape casts by itself, one draw more, and is out of the caster; let lie again, it is back", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const before = lampDraws(t.root);
    const atRest = casterTriangles(t.root);
    for (const kind of CAST_THROUGH) {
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
      for (const other of CAST_THROUGH) if (other !== kind) expect(missing(t.root, shapeOf(t.root, other), corners).missing, `${kind} in a hand: ${other}'s corners`).toBe(0);
      thing.where = "table";
      thing.p = [thing.p[0], thing.p[1] - 0.2, thing.p[2]];
      t.draw();
      expect(lampDraws(t.root), `${kind} let lie`).toEqual(before);
      expect(casterTriangles(t.root)).toBe(atRest);
      expect(missing(t.root, m, cornersOf(t.root)).missing, `${kind} let lie: its corners`).toBe(0);
    }
    // The lighter in a hand: its slot goes with it, it casts by itself as at rest (no draw more, none less), and
    // the caster and the four kinds in it are as they were.
    const lighter = thingsOf(t.world, "lighter")[0]!;
    const slot = (): THREE.Object3D => lightersOf(t.root).find((d) => d.slot.userData.thingId === lighter.id)!.slot;
    const was = slot().getWorldPosition(new THREE.Vector3());
    lighter.where = "hand";
    lighter.p = [lighter.p[0], lighter.p[1] + 0.2, lighter.p[2]];
    t.draw();
    const up = slot().getWorldPosition(new THREE.Vector3());
    expect(Math.abs(up.y - was.y - 0.2), "the lighter in a hand: its slot is 200 mm up with it").toBeLessThan(1e-6);
    expect(Math.hypot(up.x - was.x, up.z - was.z), "the lighter in a hand: not moved aside").toBeLessThan(1e-6);
    expect(lampDraws(t.root), "the lighter in a hand: the lamp's pass as at rest").toEqual(before);
    holdLighters(t.root, t.world, lampDraws(t.root), "the lighter in a hand");
    expect(casterTriangles(t.root), "the lighter in a hand: the caster as at rest").toBe(atRest);
    for (const other of CAST_THROUGH) expect(missing(t.root, shapeOf(t.root, other), cornersOf(t.root)).missing, `the lighter in a hand: ${other}'s corners`).toBe(0);
    lighter.where = "table";
    lighter.p = [lighter.p[0], lighter.p[1] - 0.2, lighter.p[2]];
    t.draw();
    expect(slot().getWorldPosition(new THREE.Vector3()).distanceTo(was), "the lighter let lie: its slot is back").toBeLessThan(1e-6);
    expect(lampDraws(t.root), "the lighter let lie").toEqual(before);
    expect(casterTriangles(t.root)).toBe(atRest);
  });

  it("the lighter's lid is turned by data.open: shut at rest, open only on `true`, about the hinge, casting either way", async () => {
    const t = await built("rough");
    dispose = t.dispose;
    const { LIGHTER_SHUT_RAD } = await import("../src/scenes/table/lighterdraw");
    const lighter = thingsOf(t.world, "lighter")[0]! as { id: string; data?: Record<string, unknown> };
    const drawn = () => lightersOf(t.root).find((d) => d.slot.userData.thingId === lighter.id)!;
    const rowsOf = (): { id: string; open: boolean; lidRad: number }[] => t.root.getObjectByName(HINGED)!.userData.rows as { id: string; open: boolean; lidRad: number }[];
    const boxOf = (m: THREE.Mesh): THREE.Box3 => { t.root.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(m); };
    const before = lampDraws(t.root);
    const atRest = casterTriangles(t.root);
    // Shut: nothing says open.
    expect(lighter.data?.open, "picture T's lighter says nothing of open").toBeUndefined();
    expect(drawn().lid.rotation.z, "shut: the lid's turn about the hinge").toBeCloseTo(LIGHTER_SHUT_RAD, 9);
    expect(LIGHTER_SHUT_RAD).toBeCloseTo((-116 * Math.PI) / 180, 12);
    expect(drawn().slot.userData.open).toBe(false);
    expect(rowsOf()).toEqual([{ id: lighter.id, open: false, lidRad: LIGHTER_SHUT_RAD }]);
    const hinge = drawn().lid.position.clone();
    const shutBox = boxOf(drawn().lid);
    const bodyBox = boxOf(drawn().body);
    // Open.
    lighter.data = { ...(lighter.data ?? {}), open: true };
    t.draw();
    expect(drawn().lid.rotation.z, "open: the lid's turn").toBe(0);
    expect(drawn().slot.userData.open).toBe(true);
    expect(rowsOf()).toEqual([{ id: lighter.id, open: true, lidRad: 0 }]);
    expect(drawn().lid.position.distanceTo(hinge), "the lid turns about the same hinge").toBe(0);
    const openBox = boxOf(drawn().lid);
    const moved = openBox.getCenter(new THREE.Vector3()).distanceTo(shutBox.getCenter(new THREE.Vector3()));
    expect(moved * 1000, "the lid's middle moved between shut and open, mm").toBeGreaterThan(5);
    expect(boxOf(drawn().body).equals(bodyBox), "the case does not move with the lid").toBe(true);
    expect(lampDraws(t.root), "open: the lamp's pass as shut").toEqual(before);
    holdLighters(t.root, t.world, lampDraws(t.root), "open");
    expect(casterTriangles(t.root), "open: the caster as shut").toBe(atRest);
    // Anything but `true` is shut.
    for (const not of ["true", 1, null, false]) {
      lighter.data = { ...(lighter.data ?? {}), open: not };
      t.draw();
      expect(drawn().lid.rotation.z, `data.open ${JSON.stringify(not)}: shut`).toBeCloseTo(LIGHTER_SHUT_RAD, 9);
      expect(drawn().slot.userData.open).toBe(false);
    }
    expect(boxOf(drawn().lid).equals(shutBox), "shut again: the lid where it was").toBe(true);
    console.log(`MEASURED rough, picture T: the lighter's lid shut at ${((LIGHTER_SHUT_RAD * 180) / Math.PI).toFixed(1)} degrees about the hinge at (${hinge.toArray().map((x) => (x * 1000).toFixed(1)).join(", ")}) mm of its case, open at 0; its middle moves ${(moved * 1000).toFixed(1)} mm between the two; ${hingedDraws(before).length} draws of the lamp's pass either way`);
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
    for (const kind of CAST_THROUGH) expect(missing(t.root, shapeOf(t.root, kind), cornersOf(t.root)).missing, `${kind} after the keys were put elsewhere`).toBe(0);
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
    for (const kind of CAST_THROUGH) {
      expect(draws).toContain(`every ${kind}`);
      expect(shapeOf(t.root, kind).userData.castsThrough).toBeUndefined();
    }
    holdLighters(t.root, t.world, draws, "film");
  });
});
