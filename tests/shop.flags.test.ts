// The stand-in flags of the shop's parts (the lead's ruling B441, point 3, Dec 4, 2026). A part of the shop's
// that is listed as built has no `standIn("<id>")` or `.standIn("<id>", ...)` call left in `src/`, and the
// place that drew its plain shape when the built model was not there no longer draws one: it fails, by name.
// Twelve parts are held here: the models of the darts, the ball, the boombox, the hairspray, the flare, the bottle
// rocket, the extinguisher, the clippers and the tonic, and since Dec 15, 2026 (the lead's B8030) the roll of
// quarters, the camera and the firecrackers, whose loose quarter, print and single cracker have their model now.
// Their flags were in the table's drawer (src/scenes/table/draw.ts): the darts' written by the table's builder,
// the others by the shop's (commit 025b3c84 and the one that carries this line). The house card's flag is gone
// too: its box is the table's lit paper and its face the shop's. The table and the shop are built on one stage,
// with no browser, as in tests/shop.onecopy.test.ts.
import * as THREE from "three";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, STAND_IN_MARK } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { system as tableSystem } from "../src/scenes/table";
import { FLAGGED_PARTS } from "../src/scenes/table/draw";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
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
  quarters: "shop.item.quarters",
  camera: "shop.item.camera",
  firecrackers: "shop.item.firecrackers",
};

/** What a use makes out of a bought thing (kind, the part it is of, the name of the shop's model of it). */
const MADE: readonly { kind: string; part: string; model: string }[] = [
  { kind: "quarter", part: "shop.item.quarters", model: "shop.thing.quarter" },
  { kind: "print", part: "shop.item.camera", model: "shop.thing.print" },
  { kind: "firecracker", part: "shop.item.firecrackers", model: "shop.thing.firecracker" },
];
/** One made thing of each kind, as the table makes them (src/scenes/table/bought.ts): `data.made` and `data.from`, no `data.bought`. */
const makeTheMade = (world: World): void => {
  MADE.forEach((m, i) => void makeThing(world.things, m.kind, [-0.1 + 0.1 * i, TABLE.feltY + KINDS[m.kind].size[1] / 2, 0.1], { id: `made.${i + 1}`, where: "table", data: { made: `made.${i + 1}`, from: `bought.${i + 1}` } }));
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
  it("the twelve are parts of kinds of the buy menu, each still named by the table's drawer", () => {
    for (const [item, part] of Object.entries(BUILT)) {
      expect(BOUGHT[item], item).toBeTruthy();
      expect(KINDS[BOUGHT[item].kind].part, item).toBe(part);
      expect(FLAGGED_PARTS, part).toContain(part);
    }
  });

  it("no file of src/ calls standIn with the id of one of the twelve, nor with the house card's", () => {
    const files = sourceFiles(join(process.cwd(), "src"));
    expect(files.length).toBeGreaterThan(100);
    const left: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const part of [...Object.values(BUILT), "shop.house-card"]) if (text.includes(`standIn("${part}"`) || text.includes(`standIn('${part}'`) || text.includes(`standIn(\`${part}\``)) left.push(`${file}: ${part}`);
    }
    expect(left).toEqual([]);
  });

  it("with the shop's scene up, each of the twelve bought is drawn, nothing is thrown, and no object of the stage carries a stand-in mark of its part", async () => {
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

  it("with the shop's scene up, what a use makes (a loose quarter, a print, one cracker) is drawn once, as the shop's own model, with no mark and no shape of the table's", async () => {
    const { world, root, shop } = await build(true);
    makeTheMade(world);
    tableSystem.draw!(world, frame(1));
    shop!.draw(world, frame(1), closed, 500);
    const shopScene = root.getObjectByName("shop.scene");
    const props = shopScene?.getObjectByName("shop.active.props");
    const drawn = (props?.children ?? []).filter((c) => c.visible);
    expect(drawn.map((c) => c.userData.kind).sort()).toEqual(MADE.map((m) => m.kind).sort());
    for (const m of MADE) {
      const model = drawn.find((c) => c.userData.kind === m.kind)!;
      // The shop's own model, not the plain piece of the kind's box.
      expect(model.name, m.kind).not.toContain("plain");
      const box = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
      const want = KINDS[m.kind].size;
      for (let k = 0; k < 3; k++) expect(Math.abs(box.getComponent(k) - want[k]), `${m.kind}, side ${k}: drawn ${box.getComponent(k)}, the kind's ${want[k]}`).toBeLessThan(0.0005);
    }
    const found: string[] = [];
    root.traverse((o) => {
      if (MADE.some((m) => m.part === o.userData[STAND_IN_MARK])) found.push(`${o.name} is flagged ${o.userData[STAND_IN_MARK]}`);
      for (let up: THREE.Object3D | null = o; up; up = up.parent) if (up === shopScene) return;
      if (MADE.some((m, i) => o.name === `every ${m.kind}` || o.name === `made.${i + 1}`)) found.push(`the table's shape ${o.name}`);
    });
    expect(found).toEqual([]);
    shop!.dispose();
  });

  for (const m of MADE)
    it(`with no drawer of the shop's, a ${m.kind} a use made is not drawn as a plain shape: the table's draw fails and names ${m.part}`, async () => {
      const { world, root } = await build(false);
      makeTheMade(world);
      expect(() => tableSystem.draw!(world, frame(1))).toThrow("shop.item.");
      const only = await build(false);
      makeThing(only.world.things, m.kind, [0, TABLE.feltY + KINDS[m.kind].size[1] / 2, 0.1], { id: "made.1", where: "table", data: { made: "made.1", from: "bought.1" } });
      expect(() => tableSystem.draw!(only.world, frame(1))).toThrow(m.part);
      let shown = 0;
      for (const r of [root, only.root]) r.traverse((o) => void (o.userData[STAND_IN_MARK] === m.part && shown++));
      expect(shown, "nothing is marked as a stand-in for it").toBe(0);
    });

  it("the house card carries no stand-in mark, with the shop's scene or without it, and the shop's printed face is on the stage with it", async () => {
    for (const withTheShop of [true, false]) {
      const { world, root, shop } = await build(withTheShop);
      tableSystem.draw!(world, frame(1));
      shop?.draw(world, frame(1), closed, 500);
      expect(world.things.list.some((t) => t.kind === "house_card" && t.where !== "away"), "the card is in the room").toBe(true);
      const marked: string[] = [];
      root.traverse((o) => void (o.userData[STAND_IN_MARK] === "shop.house-card" && marked.push(o.name)));
      expect(marked, withTheShop ? "with the shop" : "without the shop").toEqual([]);
      if (shop) {
        const face = root.getObjectByName("shop.house-card.lit");
        expect(face, "the shop's face of the card").toBeTruthy();
        expect(face!.visible, "the shop's face is what is drawn").toBe(true);
        // The table's lit paper under it is not drawn a second time.
        const box = root.getObjectByName("every house_card");
        if (box) expect(box.visible, "the table's box of the card is hidden under the shop's face").toBe(false);
        shop.dispose();
      }
    }
  });
});
