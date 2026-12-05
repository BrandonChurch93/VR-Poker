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
import { KINDS, makeThing, setPictureT, system } from "../src/scenes/table";
import { BUILT_PARTS, FLAGGED_PARTS, buildTable, disposeTable, SHOP_DRAWN_PARTS } from "../src/scenes/table/draw";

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
  it("are the 24 rows of the register the table builds, and the ranking card: none has a flag, and every kind's part is built or flagged, never both", () => {
    expect([...BUILT_PARTS].filter((id) => id.startsWith("table.thing.") || TABLE_PARTS.includes(id))).toHaveLength(24);
    expect([...BUILT_PARTS].filter((id) => !id.startsWith("table.thing.") && !TABLE_PARTS.includes(id))).toEqual(["table.words.ranking-card"]);
    // The one row of the table's that is not built: a loose bill has no model yet.
    expect(BUILT_PARTS.has("table.thing.banded-stack")).toBe(false);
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
    it(`[${tier}] in a browser, with the two files loaded, flag nothing: only the parts that are not built are marked`, async () => {
      aBrowser();
      const { stage, ctx, root } = stageOf(tier);
      await buildTable(stage, ctx);
      system.draw!(everyKind(), FRAME);
      const flags = flagsUnder(root);
      for (const id of flags) expect(BUILT_PARTS.has(id), id).toBe(false);
      // What is still a stand-in is still marked: the loose bill, and the shop's things with no model.
      expect(flags.has("table.thing.banded-stack")).toBe(true);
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
    expect(flags.has("table.thing.banded-stack")).toBe(true);
    // The shapes are there all the same: the drum, the felt and one shape for every card.
    expect(root.getObjectByName("every card")).toBeTruthy();
    expect(root.getObjectByName("every glass")).toBeTruthy();
  });
});
