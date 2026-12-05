// The stand-in flags of the shop's parts (the lead's ruling B441, point 3, Dec 4, 2026). A part of the shop's
// that is listed as built has no `standIn("<id>")` or `.standIn("<id>", ...)` call left in `src/`, and the
// place that drew its plain shape when the built model was not there no longer draws one: it fails, by name.
// Nine parts are held here: the models of the darts, the ball, the boombox, the hairspray, the flare, the bottle
// rocket, the extinguisher, the clippers and the tonic. Their flags were in the table's drawer
// (src/scenes/table/draw.ts): the darts' written by the table's builder, the other eight by the shop's (commit
// 025b3c84). The table and the shop are built on one stage, with no browser, as in tests/shop.onecopy.test.ts.
import * as THREE from "three";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, STAND_IN_MARK } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { system as tableSystem } from "../src/scenes/table";
import { FLAGGED_PARTS } from "../src/scenes/table/draw";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { tableStandIn } from "./shop.things-helper";

/** The items of the menu whose model is listed as built and whose flag is taken out, and each one's part. */
const BUILT: Record<string, string> = {
  darts: "shop.item.darts",
  ball: "shop.item.ball",
  boombox: "shop.item.boombox",
  hairspray: "shop.item.hairspray",
  flare: "shop.item.flare",
  bottle_rocket: "shop.item.bottle-rocket",
  extinguisher: "shop.item.extinguisher",
  clippers: "shop.item.clippers",
  tonic: "shop.item.tonic",
};

const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;

const build = async (withTheShop: boolean) => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  tableSystem.init(world, ctx);
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await tableSystem.build!(stage, ctx);
  const shop = withTheShop ? buildShopScene(stage, ctx, { createCanvas: () => null }) : null;
  return { world, root, shop };
};

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? sourceFiles(path) : /\.(ts|tsx|mjs|js)$/.test(name) ? [path] : [];
  });

describe("the stand-in flags of the shop's built parts are gone, and nothing stands in for a built model silently", () => {
  it("the nine are parts of kinds of the buy menu, each still named by the table's drawer", () => {
    for (const [item, part] of Object.entries(BUILT)) {
      expect(BOUGHT[item], item).toBeTruthy();
      expect(KINDS[BOUGHT[item].kind].part, item).toBe(part);
      expect(FLAGGED_PARTS, part).toContain(part);
    }
  });

  it("no file of src/ calls standIn with the id of one of the nine", () => {
    const files = sourceFiles(join(process.cwd(), "src"));
    expect(files.length).toBeGreaterThan(100);
    const left: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const part of Object.values(BUILT)) if (text.includes(`standIn("${part}"`) || text.includes(`standIn('${part}'`) || text.includes(`standIn(\`${part}\``)) left.push(`${file}: ${part}`);
    }
    expect(left).toEqual([]);
  });

  it("with the shop's scene up, each of the nine bought is drawn, nothing is thrown, and no object of the stage carries a stand-in mark of its part", async () => {
    const { world, root, shop } = await build(true);
    world.shop.bought = Object.keys(BUILT).map((item, i) => ({ uid: `bought.${i + 1}`, item, tick: i }));
    tableStandIn(world);
    tableSystem.draw!(world, frame(1));
    shop!.draw(world, frame(1), closed, 500);
    const marked: string[] = [];
    root.traverse((o) => void (Object.values(BUILT).includes(o.userData[STAND_IN_MARK] as string) && marked.push(`${o.name}: ${o.userData[STAND_IN_MARK]}`)));
    expect(marked).toEqual([]);
    const props = root.getObjectByName("shop.scene")?.getObjectByName("shop.active.props");
    // One model for each thing: three for the darts.
    const drawn = (props?.children ?? []).filter((c) => c.visible).map((c) => c.userData.item as string);
    expect([...new Set(drawn)].sort()).toEqual(Object.keys(BUILT).sort());
    expect(drawn).toHaveLength(Object.keys(BUILT).reduce((n, item) => n + BOUGHT[item].count, 0));
    shop!.dispose();
  });

  for (const [item, part] of Object.entries(BUILT))
    it(`with no drawer of the shop's, a bought ${item} is not drawn as a plain shape: the table's draw fails and names ${part}`, async () => {
      const { world, root } = await build(false);
      world.shop.bought = [{ uid: "bought.1", item, tick: 0 }];
      tableStandIn(world);
      expect(() => tableSystem.draw!(world, frame(1))).toThrow(part);
      let shown = 0;
      root.traverse((o) => void (o.userData[STAND_IN_MARK] === part && shown++));
      expect(shown, "nothing is marked as a stand-in for it").toBe(0);
      // And no shape was made for it before the failure: neither the one shape of its kind nor one of its own.
      const kind = BOUGHT[item].kind;
      const made: string[] = [];
      root.traverse((o) => void ((o.name === `every ${kind}` || world.things.list.some((t) => t.kind === kind && t.id === o.name)) && made.push(o.name)));
      expect(world.things.list.some((t) => t.kind === kind), "the thing is in the room").toBe(true);
      expect(made, "no shape of the table's stands in the scene for it").toEqual([]);
    });

  it("a part not listed as built keeps its flag and its plain shape with no drawer of the shop's: the camera, the roll of quarters, the firecrackers", async () => {
    const { world, root } = await build(false);
    world.shop.bought = [{ uid: "bought.1", item: "camera", tick: 0 }, { uid: "bought.2", item: "quarters", tick: 1 }, { uid: "bought.3", item: "firecrackers", tick: 2 }];
    tableStandIn(world);
    tableSystem.draw!(world, frame(1));
    const marks = new Set<string>();
    root.traverse((o) => void (typeof o.userData[STAND_IN_MARK] === "string" && marks.add(o.userData[STAND_IN_MARK] as string)));
    for (const part of ["shop.item.camera", "shop.item.quarters", "shop.item.firecrackers"]) expect([...marks], part).toContain(part);
  });
});
