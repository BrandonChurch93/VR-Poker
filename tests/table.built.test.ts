// THE TABLE'S BUILT PARTS CARRY NO STAND-IN (the lead's B441, 3, Dec 4, 2026). The parts drawn from the table's own
// models are not flagged anywhere in the table's source. In a browser a table file that does not load, or a props
// file with no model for a kind of a built part, is an error by name: no plain shape is drawn in its place. Where
// there is no browser (a test) the plain shapes are made, unflagged.
import { afterEach, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { STAND_IN_MARK, markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { KINDS, START_FILL, TABLE, kindOf, makeThing, setPictureT, system } from "../src/scenes/table";
import { buildShopScene } from "../src/shop/draw3d";
import { BEER, capPointOf, stepBeers } from "../src/scenes/table/beer";
import { BUILT_PARTS, FLAGGED_PARTS, GLASS_LOOK, WHISKEY_FIT, WHISKEY_LOOK, WHISKEY_FIT_ATTR, buildTable, disposeTable, SHOP_DRAWN_PARTS, whiskeyFitOf, whiskeyOutline } from "../src/scenes/table/draw";

const FRAME = { diagnostic: "none" } as FrameInfo;
const TABLE_PARTS = ["table.table", "table.felt", "table.rail", "table.the-line", "table.chairs", "table.side-table", "table.side-crate"];

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};
/** A browser, as far as the table's loader can tell, whose two files come from the disk; `change` may alter a file. */
const aBrowser = (change: (url: string, file: { scene: THREE.Group }) => void = () => {}) => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    const file = await parseGlbFromDisk(`public/models/table/${url.includes("table_props.") ? "table_props" : "table"}.${set}.glb`);
    change(url, file);
    return file as never;
  });
};
const stageOf = (tier: Stage["tier"]) => {
  const root = new THREE.Group();
  const stage = { scene: new THREE.Scene(), root, tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  const ctx = { clock: clockNumbers(), config } as Ctx;
  return { stage, ctx, root };
};
/**
 * The world of picture T with one more thing of every kind that T does not show, so that every kind the table
 * draws is drawn. The nine kinds whose model the shop has built are left out: the table makes no shape for them
 * and fails by name if asked to (rulings B500 (1) and B522 (5); tests/table.shopdraws.test.ts holds that side).
 */
const everyKind = () => {
  const world = emptyWorld(config, 1987);
  setPictureT(world.things);
  const shown = new Set(world.things.list.map((t) => t.kind));
  let n = 0;
  for (const kind of Object.keys(KINDS)) if (!shown.has(kind) && !SHOP_DRAWN_PARTS.has(KINDS[kind].part)) makeThing(world.things, kind, [0.6 + 0.01 * n++, 0.9, 0.8], { id: `built.${kind}` });
  return world;
};
/** The flags found under a root: the part each marked object is flagged as. */
const flagsUnder = (root: THREE.Object3D): Set<string> => {
  const out = new Set<string>();
  root.traverse((o) => void (typeof o.userData[STAND_IN_MARK] === "string" && out.add(o.userData[STAND_IN_MARK] as string)));
  return out;
};

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("the table's built parts", () => {
  it("are the 25 rows of the register the table builds, and the ranking card: none has a flag, and every kind's part is built or flagged, never both", () => {
    expect([...BUILT_PARTS].filter((id) => id.startsWith("table.thing.") || TABLE_PARTS.includes(id))).toHaveLength(25);
    // And the two cards whose box is the table's lit paper: the ranking card (the words' picture on it) and, since
    // Dec 15, 2026 (the lead's B8030, by the shop's builder), the house card (the shop's printed face over it).
    expect([...BUILT_PARTS].filter((id) => !id.startsWith("table.thing.") && !TABLE_PARTS.includes(id))).toEqual(["table.words.ranking-card", "shop.house-card"]);
    // The banded stack's row is built (Dec 15, 2026, the lead's B8030; before, "the one row of the table's that is
    // not built: a loose bill has no model yet"): a loose bill is one sheet of the stack's own model (draw.ts).
    expect(BUILT_PARTS.has("table.thing.banded-stack")).toBe(true);
    for (const id of BUILT_PARTS) expect(FLAGGED_PARTS, id).not.toContain(id);
    for (const [name, kind] of Object.entries(KINDS)) expect(BUILT_PARTS.has(kind.part) !== FLAGGED_PARTS.includes(kind.part), `${name}: ${kind.part}`).toBe(true);
  });

  it("have no stand-in call left in the table's source (what `npm run parts` reads)", () => {
    const dir = resolve(process.cwd(), "src/scenes/table");
    const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
    expect(files.length).toBeGreaterThan(10);
    for (const f of files) {
      const text = readFileSync(resolve(dir, f), "utf8");
      for (const id of BUILT_PARTS) expect(text.includes(`standIn("${id}"`), `${f}: ${id}`).toBe(false);
    }
  });

  for (const tier of ["film", "rough"] as const) {
    it(`[${tier}] the opener frees exactly one crown, the neck is open and another beer stays sealed`, async () => {
      aBrowser();
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      const w = emptyWorld(config, 2);
      const first = makeThing(w.things, "beer_bottle", [0.22, 0.86, 0.1], { id: "first", where: "table", data: { sealed: true, fill: 1 } });
      const other = makeThing(w.things, "beer_bottle", [0.42, 0.86, 0.1], { id: "other", where: "table", data: { sealed: true, fill: 1 } });
      const opener = makeThing(w.things, "bottle_opener", capPointOf(first), { where: "hand" });
      opener.heldBy = "left";
      const draw = (tick: number) => system.draw!(w, { ...FRAME, tick });
      const mesh = (name: string) => root.getObjectByName("every " + name) as THREE.InstancedMesh;
      const sealed = mesh("beer_bottle"), open = mesh("open beer_bottle"), cap = mesh("cap");
      const geometry = open.geometry;
      const material = open.material as THREE.Material;
      const firstHit = (m: THREE.InstancedMesh) => new THREE.Raycaster(new THREE.Vector3(0.001, 0.14, 0.001), new THREE.Vector3(0, -1, 0))
        .intersectObject(new THREE.Mesh(m.geometry, m.material))[0].point.y;
      const ticks = Math.max(1, Math.round(BEER.popSeconds * ctx.clock.tickHz));
      for (let i = 0; i < ticks - 1; i++) stepBeers(w, i, ctx.clock);
      draw(ticks - 2);
      expect(sealed.userData.rows).toEqual([first.id, other.id]);
      expect(open.visible).toBe(false);
      expect(cap.count).toBe(0);
      for (let i = ticks - 1; i < ticks * 2; i++) {
        stepBeers(w, i, ctx.clock);
        draw(i);
        expect(sealed.userData.rows).toEqual([other.id]);
        expect(open.userData.rows).toEqual([first.id]);
        expect(cap.count).toBe(1);
      }
      expect(open.geometry).toBe(geometry);
      expect(open.material).toBe(material);
      expect(open.material).not.toBe(sealed.material);
      expect(material.vertexColors).toBe(true);
      expect(geometry.index!.count).toBe(sealed.geometry.index!.count);
      expect(geometry.boundingBox!.max.y).toBeCloseTo(0.105, 5);
      expect(firstHit(sealed)).toBeCloseTo(0.115, 5);
      expect(firstHit(open)).toBeCloseTo(0.091, 5);
      const normals = geometry.getAttribute("normal"), tangents = geometry.getAttribute("tangent");
      for (let i = 0; i < normals.count; i++) {
        if (sealed.geometry.getAttribute("position").getY(i) < 0.104) continue;
        expect(geometry.getAttribute("uv").getY(i)).toBeGreaterThan(0.1);
        const n = new THREE.Vector3().fromBufferAttribute(normals, i);
        expect(n.length()).toBeCloseTo(1, 4);
        expect(n.dot(new THREE.Vector3().fromBufferAttribute(tangents, i))).toBeCloseTo(0, 4);
      }
      first.data.broken = true;
      draw(2 * ticks);
      expect(open.visible).toBe(false);
      expect(sealed.userData.rows).toEqual([other.id]);
      const disposed = [vi.spyOn(geometry, "dispose"), vi.spyOn(material, "dispose")];
      disposeTable();
      for (const spy of disposed) expect(spy).toHaveBeenCalledOnce();
    });

    it(`[${tier}] a broken purchase is only shards until it is cleared`, async () => {
      aBrowser();
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      vi.stubGlobal("window", { location: { search: "" } });
      const shop = buildShopScene(stage, ctx, { createCanvas: () => null });
      const w = emptyWorld(config, 2);
      const drinks = ["beer_bottle", "glass", "whiskey_bottle"].map((kind, i) => {
        const id = "bought." + (i + 1);
        return makeThing(w.things, kind, [i * 0.2, 0.86, 0.1], { id, where: "table", data: { bought: id } });
      });
      const draw = (tick: number) => {
        w.tick = tick;
        const frame = { ...FRAME, tick };
        system.draw!(w, frame);
        shop.draw(w, frame, { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
        return root.getObjectByName("table.thing.broken.clusters")!.userData.rows.map((x: { id: string }) => x.id);
      };
      expect(draw(1)).toEqual([]);
      expect(shop.activePropsGroup.children).toHaveLength(3);
      for (const t of drinks) Object.assign(t.data, { broken: true, brokeTick: 2 });
      expect(draw(2)).toEqual(drinks.map(t => t.id));
      expect(shop.activePropsGroup.children).toHaveLength(0);
      for (const t of drinks) t.where = "away";
      expect(draw(200)).toEqual([]);
      expect(shop.activePropsGroup.children).toHaveLength(0);
      shop.dispose();
      disposeTable();
      expect(root.userData.tableDrawsBrokenVessels).toBeUndefined();
    });

    it(`[${tier}] the same loaded bowl for all three, a complete authored nut per debit, no second shop copy`, async () => {
      aBrowser((url, file) => {
        if (!url.includes("table_props.")) return;
        const bowl = file.scene.getObjectByName("tablethingpeanut-bowl")!;
        expect(bowl.position.toArray()).toEqual([0, 0, 0]);
        expect(bowl.quaternion.toArray()).toEqual([0, 0, 0, 1]);
        expect(bowl.scale.toArray()).toEqual([1, 1, 1]);
      });
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      vi.stubGlobal("window", { location: { search: "" } });
      const shop = buildShopScene(stage, ctx, { createCanvas: () => null });
      const world = emptyWorld(config, 2);
      const side = makeThing(world.things, "peanut_bowl", [0.816, 0.8, 0.896], { id: "peanut_bowl" });
      const offer = makeThing(world.things, "peanut_bowl", [0.16, 0.85, 0.19], { id: "bowl.Vince", where: "air", data: { peanutsLeft: 1 } });
      const bought = makeThing(world.things, "peanut_bowl", [0.22, 0.765, 0.13], { id: "bought.1", data: { bought: "bought.1", item: "peanuts" } });
      const draw = () => {
        system.draw!(world, FRAME);
        shop.draw(world, FRAME, { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null }, 500);
      };
      draw();
      const mesh = root.getObjectByName("every peanut_bowl") as THREE.InstancedMesh;
      expect(mesh.userData.rows).toEqual([side.id, offer.id, bought.id]);
      expect(mesh.count).toBe(3);
      expect(shop.activePropsGroup.children).toHaveLength(0);
      const g = mesh.geometry;
      const p = g.getAttribute("position");
      const cuts = () => g.getAttribute("bowlVertexCount") as THREE.InstancedBufferAttribute;
      const full = config.shop.peanutsPerBowl;
      const hull = tier === "film" ? 319 : 209;
      const nut = tier === "film" ? 91 : 63;
      expect(p.count).toBe(hull + nut * full);
      const indices = g.index!.array;
      // The first block is a centred, 128 x 50 mm vessel. No triangle
      // straddles two blocks, so a cutoff never leaves a torn shell.
      let start = 0;
      for (let i = 0; i <= full; i++) {
        const lo = i === 0 ? 0 : hull + nut * (i - 1);
        const hi = hull + nut * i;
        const count = i === 0 ? (tier === "film" ? 448 : 288) : (tier === "film" ? 120 : 80);
        const vertices = new Set(indices.slice(start, start + 3 * count));
        start += 3 * count;
        expect(vertices.size).toBe(hi - lo);
        expect([Math.min(...vertices), Math.max(...vertices)]).toEqual([lo, hi - 1]);
        const box = new THREE.Box3();
        for (const v of vertices) box.expandByPoint(new THREE.Vector3().fromBufferAttribute(p, v));
        if (!i) {
          expect(box.getCenter(new THREE.Vector3()).length()).toBeLessThan(1e-6);
          expect(box.max.x).toBeCloseTo(0.064, 6);
          expect(box.max.y).toBeCloseTo(0.025, 6);
        } else {
          expect(box.getSize(new THREE.Vector3()).length()).toBeLessThan(0.045);
        }
      }
      expect(start).toBe(indices.length);
      for (let left = full; left >= 0; left--) {
        bought.data.peanutsLeft = left;
        draw();
        expect(Array.from(cuts().array.slice(0, 3))).toEqual([p.count, hull + nut, hull + nut * left]);
      }
      const last = cuts().version;
      draw();
      expect(cuts().version).toBe(last);
      offer.where = "away";
      delete bought.data.peanutsLeft;
      draw();
      expect(mesh.userData.rows).toEqual([side.id, bought.id]);
      expect(cuts().getX(1)).toBe(p.count);
      for (let i = 0; i < 10; i++) makeThing(world.things, "peanut_bowl", [0, 1, 0], { data: { peanutsLeft: i } });
      draw();
      expect(mesh.count).toBe(12);
      expect(cuts().getX(11)).toBe(hull + 9 * nut);
      const materials = [mesh.material, mesh.customDepthMaterial!, mesh.customDistanceMaterial!].flat();
      expect(materials).toHaveLength(3);
      const programs = [THREE.ShaderLib.standard, THREE.ShaderLib.depth, THREE.ShaderLib.distance];
      materials.forEach((mat, i) => {
        const shader = { vertexShader: programs[i].vertexShader };
        mat.onBeforeCompile(shader as never, null as never);
        expect(shader.vertexShader).toContain("float(gl_VertexID) >= bowlVertexCount");
      });
      const disposed = materials.map(mat => vi.spyOn(mat, "dispose"));
      shop.dispose();
      disposeTable();
      for (const spy of disposed) expect(spy).toHaveBeenCalledOnce();
      expect(root.userData.tableDrawsPeanutBowls).toBeUndefined();
    });

    it(`[${tier}] in a browser, with the two files loaded, flag nothing: only the parts that are not built are marked`, async () => {
      aBrowser();
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      system.draw!(everyKind(), FRAME);
      const flags = flagsUnder(root);
      for (const id of flags) expect(BUILT_PARTS.has(id), id).toBe(false);
      // The loose bill is no stand-in any more (Dec 15, 2026): it is a sheet of the stack's model, in the stack's paper.
      expect(flags.has("table.thing.banded-stack")).toBe(false);
      const bills = root.getObjectByName("every bill") as THREE.InstancedMesh | undefined;
      const stacks = root.getObjectByName("every stack") as THREE.InstancedMesh | undefined;
      expect(bills, "the bills' shape").toBeTruthy();
      expect(stacks, "the stacks' shape").toBeTruthy();
      expect(bills!.material, "a bill is drawn in the stack's own paper").toBe(stacks!.material);
      bills!.geometry.computeBoundingBox();
      stacks!.geometry.computeBoundingBox();
      const tall = (g: THREE.BufferGeometry): number => g.boundingBox!.max.y - g.boundingBox!.min.y;
      const wide = (g: THREE.BufferGeometry): number => g.boundingBox!.max.x - g.boundingBox!.min.x;
      console.log(`[built] ${tier}: a bill is drawn ${(tall(bills!.geometry) * 1000).toFixed(2)} mm thick and ${(wide(bills!.geometry) * 1000).toFixed(1)} mm long, the stack ${(tall(stacks!.geometry) * 1000).toFixed(2)} and ${(wide(stacks!.geometry) * 1000).toFixed(1)}`);
      expect(wide(bills!.geometry)).toBeCloseTo(wide(stacks!.geometry), 9);
      expect(tall(bills!.geometry)).toBeCloseTo(tall(stacks!.geometry) / 6, 9);
      expect(bills!.geometry.getAttribute("position").count).toBe(stacks!.geometry.getAttribute("position").count);
    });

    it(`[${tier}] in a browser, a table file that does not load is an error that names the files, and no plain shape is drawn`, async () => {
      vi.stubGlobal("window", {});
      vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async () => {
        throw new Error("404 on purpose");
      });
      const { stage, ctx, root } = stageOf(tier);
      await expect(buildTable(stage, ctx)).rejects.toThrow(`models/table/table.${tier}.glb`);
      await expect(buildTable(stage, ctx)).rejects.toThrow(`models/table/table_props.${tier}.glb`);
      await expect(buildTable(stage, ctx)).rejects.toThrow("404 on purpose");
      expect(root.children).toHaveLength(0);
    });

    it(`[${tier}] in a browser, a props file with no model for a built part's kind is an error that names the part`, async () => {
      aBrowser((url, file) => {
        if (!url.includes("table_props.")) return;
        const dice = file.scene.getObjectByName("tablethingdice") ?? file.scene.children.find((c) => c.name.replace(/[^a-z]/g, "") === "tablethingdice");
        expect(dice, "the props file's dice").toBeTruthy();
        dice!.removeFromParent();
      });
      const { stage, ctx } = stageOf(tier);
      // The shape of a kind is made when the table is built or at the kind's first thing: either is where it fails.
      const buildAndDraw = async () => {
        await buildTable(stage, ctx);
        system.draw!(everyKind(), FRAME);
      };
      await expect(buildAndDraw()).rejects.toThrow("table.thing.dice");
    });
  }

  it("where there is no browser, are plain shapes with no flag (a test reads places off them; nothing is drawn)", async () => {
    const { stage, ctx, root } = stageOf("rough");
    await buildTable(stage, ctx);
    system.draw!(everyKind(), FRAME);
    expect(root.getObjectByName("table (plain shapes, no browser)")).toBeTruthy();
    const flags = flagsUnder(root);
    for (const id of flags) expect(BUILT_PARTS.has(id), id).toBe(false);
    // (Before Dec 15, 2026 the loose bill's plain box was flagged here as the banded stack's stand-in.)
    expect(flags.has("table.thing.banded-stack")).toBe(false);
    // The shapes are there all the same: the drum, the felt and one shape for every card.
    expect(root.getObjectByName("every card")).toBeTruthy();
    expect(root.getObjectByName("every glass")).toBeTruthy();
  });
});

// THE WHISKEY REACHES ITS VESSEL'S WALL AND NEVER PASSES IT (the lead's B598, 1, Dec 5, 2026: before, a plug 0.77 of
// the glass's width with a clear band under it). The outline the vertex program draws (`whiskeyOutline`, the same
// sum) is held against the models of the glass and the bottle, cut level every 1.5 mm, toward every side the
// whiskey's own model has a corner on.
describe("the whiskey is fitted to its vessel", () => {
  /** A model's mesh by the letters of its name, with its place in the file applied. */
  const meshOf = (scene: THREE.Group, letters: string): THREE.BufferGeometry => {
    let found: THREE.Mesh | null = null;
    scene.updateMatrixWorld(true);
    scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.name.replace(/[^a-z]/g, "").startsWith(letters) && !found) found = o as THREE.Mesh; });
    expect(found, letters).toBeTruthy();
    return found!.geometry.clone().applyMatrix4(found!.matrixWorld);
  };
  /** How far from the upright axis the model's outside is, at height `y`, toward `angle`: its triangles cut level. */
  const wallOf = (g: THREE.BufferGeometry) => {
    const p = g.getAttribute("position");
    const index = g.getIndex()!;
    return (y: number, angle: number): number => {
      const ux = Math.cos(angle), uz = Math.sin(angle);
      let far = 0;
      for (let i = 0; i < index.count; i += 3) {
        const cut: [number, number][] = [];
        for (let e = 0; e < 3; e++) {
          const a = index.getX(i + e), b = index.getX(i + ((e + 1) % 3));
          const ya = p.getY(a), yb = p.getY(b);
          if ((ya - y) * (yb - y) > 0 || ya === yb) continue;
          const t = (y - ya) / (yb - ya);
          cut.push([p.getX(a) + t * (p.getX(b) - p.getX(a)), p.getZ(a) + t * (p.getZ(b) - p.getZ(a))]);
        }
        if (cut.length < 2) continue;
        // The ray from the axis toward `angle` against the cut's stretch.
        const [a, b] = cut;
        const dx = b[0] - a[0], dz = b[1] - a[1];
        const den = ux * dz - uz * dx;
        if (Math.abs(den) < 1e-12) continue;
        const along = (a[0] * dz - a[1] * dx) / den;
        const on = (a[0] * uz - a[1] * ux) / den;
        if (along > far && on >= -1e-6 && on <= 1 + 1e-6) far = along;
      }
      return far;
    };
  };

  for (const tier of ["film", "rough"] as const) {
    // The lead's B598 (2), Dec 5, 2026: V1's tumbler narrows to its foot (0.76 of the rim as drawn from the seat,
    // where the foot is the farther; 0.81 in the model), has a lip 0.053 of its width across and a solid base
    // 0.17 of its height. Before: foot 0.87 of the rim, lip 3.6 mm.
    it(`[${tier}] the glass narrows to its foot (0.81 of the rim), its lip is 4.6 mm across and its solid base 0.18 of its height`, async () => {
      aBrowser();
      const { scene } = await parseGlbFromDisk(`public/models/table/table_props.${tier}.glb`);
      const glass = meshOf(scene, "tablethingwhiskeyglass");
      const p = glass.getAttribute("position");
      glass.computeBoundingBox();
      const low = glass.boundingBox!.min.y, tall = glass.boundingBox!.max.y - low;
      expect(tall).toBeCloseTo(0.085, 4);
      const wall = wallOf(glass);
      // Toward a corner of the model's ring (the film file has 32, the rough 18; both have one at angle 0).
      const foot = wall(low + 0.0026, 0), rim = wall(low + tall - 0.0021, 0);
      expect(rim).toBeCloseTo(0.039, 3);
      expect(foot / rim, "foot over rim").toBeGreaterThan(0.79);
      expect(foot / rim, "foot over rim").toBeLessThan(0.83);
      // The lip: at the very top the glass's corners lie on one ring, 2.3 mm inside the rim's outside; 2 mm under
      // the top the wall is 4.6 mm thick (its outside at the rim, its inside 4.6 mm nearer the axis).
      let inner = Infinity, outer = 0, floor = Infinity;
      for (let i = 0; i < p.count; i++) {
        const r = Math.hypot(p.getX(i), p.getZ(i)), up = p.getY(i) - low;
        if (Math.abs(up - (tall - 0.002)) < 1e-4) { inner = Math.min(inner, r); outer = Math.max(outer, r); }
        // The inner floor: the corners near the axis that are not on the underside.
        if (r < 0.02 && up > 0.001) floor = Math.min(floor, up);
      }
      expect(outer - inner, "the lip, across").toBeCloseTo(0.0046, 4);
      expect(floor / tall, "the solid base over the height").toBeGreaterThan(0.16);
      expect(floor / tall, "the solid base over the height").toBeLessThan(0.19);
      expect(floor).toBeCloseTo(WHISKEY_FIT.glass.floor, 4);
      expect(WHISKEY_FIT.glass.round.footR / WHISKEY_FIT.glass.round.rimR).toBeCloseTo(foot / rim, 2);
    });

    it(`[${tier}] the outline the whiskey is drawn to lies inside the outer wall of the glass and of the bottle, no more than 2.5 mm from it, from its bottom to the tallest it is drawn`, async () => {
      aBrowser(); // the file's pictures are read as a browser reads them
      const { scene } = await parseGlbFromDisk(`public/models/table/table_props.${tier}.glb`);
      const liquid = meshOf(scene, "tablethingliquid").getAttribute("position");
      // The whiskey's model is the unit column: its side one unit from the axis, its ends half a unit up and down.
      const angles = new Set<number>();
      let low = Infinity, high = -Infinity, heelRing = 0;
      for (let i = 0; i < liquid.count; i++) {
        const r = Math.hypot(liquid.getX(i), liquid.getZ(i));
        low = Math.min(low, liquid.getY(i));
        high = Math.max(high, liquid.getY(i));
        if (Math.abs(liquid.getY(i) + 0.47) < 1e-4) heelRing++;
        expect(r, `[${tier}] nothing of the column is wider than its side`).toBeLessThanOrEqual(1 + 1e-5);
        // The side's corners (the caps have corners nearer the axis too).
        if (liquid.getY(i) < 0.4 && r > 0.999) {
          angles.add(Math.round(Math.atan2(liquid.getZ(i), liquid.getX(i)) * 1e4) / 1e4);
        }
      }
      expect(low).toBeCloseTo(-0.5, 5);
      expect(high).toBeCloseTo(0.5, 5);
      expect(heelRing).toBeGreaterThanOrEqual(angles.size);
      expect(angles.size).toBe(tier === "film" ? 32 : 18);

      const least: Record<string, number> = {};
      const most: Record<string, number> = {};
      for (const [kindName, letters] of [["glass", "tablethingwhiskeyglass"], ["whiskey_bottle", "tablethingwhiskeybottle"]] as const) {
        const fit = whiskeyFitOf(kindName)!;
        const tall = kindOf(kindName).size[1];
        const wall = wallOf(meshOf(scene, letters));
        least[kindName] = Infinity;
        most[kindName] = 0;
        let narrowest = Infinity;
        for (let up = 0; up <= fit.most + 1e-9; up += 0.0015) {
          for (const angle of angles) {
            const out = whiskeyOutline(fit, up, angle);
            const glass = wall(-tall / 2 + fit.bottom + up, angle);
            const room = glass - out;
            least[kindName] = Math.min(least[kindName], room);
            most[kindName] = Math.max(most[kindName], room);
            narrowest = Math.min(narrowest, out / glass);
            expect(room, `[${tier}] ${kindName}: the whiskey ${Math.round(up * 1000)} mm up is ${(room * 1000).toFixed(2)} mm inside the wall`).toBeGreaterThan(0.0002);
            expect(room, `[${tier}] ${kindName}: the whiskey ${Math.round(up * 1000)} mm up is ${(room * 1000).toFixed(2)} mm short of the wall`).toBeLessThan(0.0025);
          }
          // Between two of its corners the whiskey's side is straight: three points of each such stretch are inside too.
          const round = [...angles].sort((a, b) => a - b);
          for (let i = 0; i < round.length; i++) {
            const a = round[i], b = round[(i + 1) % round.length];
            const ra = whiskeyOutline(fit, up, a), rb = whiskeyOutline(fit, up, b);
            for (const t of [0.25, 0.5, 0.75]) {
              const x = ra * Math.cos(a) * (1 - t) + rb * Math.cos(b) * t, z = ra * Math.sin(a) * (1 - t) + rb * Math.sin(b) * t;
              const room = wall(-tall / 2 + fit.bottom + up, Math.atan2(z, x)) - Math.hypot(x, z);
              least[kindName] = Math.min(least[kindName], room);
              expect(room, `[${tier}] ${kindName}: between two corners, ${Math.round(up * 1000)} mm up`).toBeGreaterThan(0.0002);
            }
          }
        }
        // Before: 0.77 of the glass's width. Now nowhere under 0.93 of the vessel's.
        expect(narrowest, `[${tier}] ${kindName}`).toBeGreaterThan(0.93);
        // A full vessel's whiskey stops where the wall turns in; the first fill of each is under that.
        expect(START_FILL[kindName] * tall).toBeLessThan(fit.bottom + fit.most);
      }
      console.log(`[${tier}] MEASURED the whiskey's side inside its vessel's outer wall, mm: glass ${(least.glass * 1000).toFixed(2)} to ${(most.glass * 1000).toFixed(2)}, bottle ${(least.whiskey_bottle * 1000).toFixed(2)} to ${(most.whiskey_bottle * 1000).toFixed(2)}`);
    });

    it(`[${tier}] each whiskey drawn carries its vessel's fit: it begins just over the foot, an upright glass's is unturned, and one that leans keeps the plain column`, async () => {
      aBrowser();
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      const world = emptyWorld(config, 1987);
      setPictureT(world.things);
      system.draw!(world, FRAME);
      const mesh = root.getObjectByName("every liquid") as THREE.InstancedMesh;
      const rows = mesh.userData.rows as string[];
      const fits = () => mesh.geometry.getAttribute(WHISKEY_FIT_ATTR) as THREE.InstancedBufferAttribute;
      const place = (row: number): number[] => (mesh.userData.place as (r: number) => number[])(row);
      for (const [id, kindName] of [["glass.You", "glass"], ["glass.Sal", "glass"], ["whiskey_bottle", "whiskey_bottle"]] as const) {
        const row = rows.indexOf(`${id} liquid`);
        expect(row, id).toBeGreaterThanOrEqual(0);
        const fit = whiskeyFitOf(kindName)!;
        expect(fits().getX(row)).toBeCloseTo(fit.shape, 4);
        expect(fits().getY(row)).toBeCloseTo(fit.heel, 6);
        expect(fits().getZ(row)).toBeCloseTo(fit.heelScale, 6);
        expect(fits().getW(row)).toBeCloseTo(fit.floor, 6);
        const m = place(row);
        expect(m[0]).toBeCloseTo(fit.rad, 6);
        // No clear band under it: its bottom is `bottom` over the felt (2 to 3 mm), its top at the fill.
        expect(m[13] - m[5] / 2 - TABLE.feltY).toBeCloseTo(fit.bottom, 6);
        expect(fit.bottom).toBeLessThanOrEqual(0.003);
        expect(m[13] + m[5] / 2 - TABLE.feltY).toBeCloseTo(START_FILL[kindName] * kindOf(kindName).size[1], 6);
      }
      // A glass and the bottle have fits of different signs: a slope, and a rounded square.
      expect(whiskeyFitOf("glass")!.shape).toBeGreaterThan(0);
      expect(whiskeyFitOf("whiskey_bottle")!.shape).toBeLessThan(0);
      expect(whiskeyFitOf("ashtray")).toBe(null);
      // A glass that leans: the plain column, all four numbers 0, narrower than the fitted one.
      const sal = world.things.list.find((t) => t.id === "glass.Sal")!;
      sal.q = [Math.sin(0.2), 0, 0, Math.cos(0.2)];
      system.draw!(world, FRAME);
      const leaning = (mesh.userData.rows as string[]).indexOf("glass.Sal liquid");
      expect(leaning).toBeGreaterThanOrEqual(0);
      expect([fits().getX(leaning), fits().getY(leaning), fits().getZ(leaning), fits().getW(leaning)]).toEqual([0, 0, 0, 0]);
      expect(place(leaning)[0]).toBeLessThan(whiskeyFitOf("glass")!.rad);
    });
  }
});

describe("the glass over the whiskey is clear glass, not a brown film", () => {
  it("the tumbler's and the bottle's thin wall take no more than 0.2 off any colour behind them, and cover it 0.3 or less", () => {
    for (const kindName of ["glass", "whiskey_bottle"] as const) {
      const look = GLASS_LOOK[kindName];
      const [r, g, b] = look.tint;
      console.log(`MEASURED ${kindName}: tint ${r}, ${g}, ${b}; widest gap ${(Math.max(r, g, b) - Math.min(r, g, b)).toFixed(2)}; thin wall's cover ${look.body}`);
      expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeLessThanOrEqual(0.2);
      expect(Math.min(r, g, b)).toBeGreaterThanOrEqual(0.8);
      expect(look.body).toBeLessThanOrEqual(0.3);
    }
  });
});

describe("the whiskey falls from pale to amber", () => {
  it("its level top is paler and more see-through at the far edge than toward the eye, and its wall glows over the inner floor", () => {
    const w = WHISKEY_LOOK;
    console.log(`MEASURED top ${w.top.join(", ")}; far ${w.topFar.join(", ")}; cover far ${w.coverFar}; core ${w.core.join(", ")}; glow ${w.glow.join(", ")}`);
    for (let c = 0; c < 3; c++) {
      expect(w.topFar[c]).toBeGreaterThan(w.top[c]);
      expect(w.glow[c]).toBeGreaterThan(w.core[c]);
    }
    // Paler, not only brighter: green and blue rise by more than red does.
    expect(w.topFar[1] / w.top[1]).toBeGreaterThan(w.topFar[0] / w.top[0]);
    expect(w.topFar[2] / w.top[2]).toBeGreaterThan(w.topFar[0] / w.top[0]);
    expect(w.coverFar).toBeLessThan(0.92);
    expect(w.coverFar).toBeGreaterThanOrEqual(0.5);
  });

  // The lead's B736 (2a, 2b), Dec 5, 2026: the glass's foot is a thick solid base, about a fifth of its height, and
  // the whiskey's wall is lit amber, brighter toward the foot. The foot's paint (prop_textures.py, FOOT_PAINT.topV)
  // covers the whiskey's lowest part, so the glow must reach well over the paint or it is not seen at all.
  it("the glass's painted foot is 0.2 to 0.3 of its height, the whiskey's glow reaches a centimetre and more over it, and the wall is not darkest under its top", () => {
    const w = WHISKEY_LOOK;
    const paint = readFileSync(resolve(process.cwd(), "pipeline/blender/table/prop_textures.py"), "utf8");
    const topV = Number(/"topV":\s*([0-9.]+)/.exec(paint)?.[1]);
    expect(Number.isFinite(topV)).toBe(true);
    // The glass's profile: v 0.18 at its inner floor (15.5 mm up), 0.01194 of v a millimetre over it; the glass is 85 mm tall.
    const paintTopM = (15.5 + (topV - 0.18) / 0.01194) / 1000;
    const overFloorM = paintTopM - WHISKEY_FIT.glass.floor;
    console.log(`MEASURED the foot's paint ends ${(paintTopM * 1000).toFixed(1)} mm up (${(paintTopM / 0.085).toFixed(3)} of the glass), ${(overFloorM * 1000).toFixed(1)} mm over the inner floor; the glow reaches ${(w.glowTall * 1000).toFixed(0)} mm over it; under ${w.under} over ${(w.underTall * 1000).toFixed(0)} mm`);
    expect(paintTopM / 0.085).toBeGreaterThanOrEqual(0.2);
    expect(paintTopM / 0.085).toBeLessThanOrEqual(0.3);
    expect(w.glowTall - overFloorM).toBeGreaterThanOrEqual(0.01);
    expect(w.under).toBeGreaterThan(0);
    expect(w.under).toBeLessThanOrEqual(1);
    expect(w.underTall).toBeGreaterThan(0);
    for (let c = 0; c < 3; c++) expect(w.side[c]).toBeGreaterThan(w.core[c]);
  });
});
