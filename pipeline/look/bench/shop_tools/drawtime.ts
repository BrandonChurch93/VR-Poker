// THE SHOP'S OWN DRAW, TIMED (the lead's B1191, point 2). A bench tool; no part of `npm test`.
//   npx tsx --import ./pipeline/look/bench/shop_tools/ttf-hook.mjs pipeline/look/bench/shop_tools/drawtime.ts [draws, 20000]
// (the hook: the card's drawer takes its two faces as Vite does, `.ttf?url`, which tsx alone cannot read.)
// The time of `drawer.draw()` of src/shop/draw3d.ts (the shop's part of a frame before three.js draws it: the bought
// things put where the world has them, the one shadow shape, the one still shape) with 21 things at rest on the
// felt, the rough tier, the one still shape "off" against "own". No picture is drawn and nothing is sent to a card:
// this is node on the machine that runs it, not the page and not a headset. In rounds, the two in turn; the middle
// round's mean is given, and the least. Prints one JSON object.
import * as THREE from "three";
import { execFileSync } from "node:child_process";
import { config } from "../../../../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../../../../src/core/world";
import { SHOP_ITEMS } from "../../../../src/shop/catalog";
import { buildShopScene, type ShopSceneDrawer } from "../../../../src/shop/draw3d";
import type { HouseCardState } from "../../../../src/shop/menu";
import { STILL_SHAPE_NAME, type OneStillShape } from "../../../../src/shop/roughthing";
import { tableStandIn } from "../../../../tests/shop.things-helper";

const draws = Math.max(100, Number(process.argv[2] ?? "20000"));
const ctx = { config } as unknown as Ctx;
const frame = (n: number): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const built = (still: OneStillShape): { stage: Stage; drawer: ShopSceneDrawer; world: World } => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier: "rough", standIn: () => {} } as unknown as Stage;
  const drawer = buildShopScene(stage, ctx, { oneStillShape: still });
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.shop.bought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 10 + i }));
  tableStandIn(world);
  for (let i = 0; i < 200; i++) drawer.draw(world, frame(i + 1), closed, 500);
  return { stage, drawer, world };
};
const sets = { off: built("off"), own: built("own") };
const rounds = 11;
const per = Math.max(1, Math.round(draws / rounds));
const got: Record<"off" | "own", number[]> = { off: [], own: [] };
let n = 1000;
for (let r = 0; r < rounds; r++) {
  for (const word of ["off", "own"] as const) {
    const { drawer, world } = sets[word];
    const t0 = process.hrtime.bigint();
    for (let i = 0; i < per; i++) drawer.draw(world, frame(n++), closed, 500);
    got[word].push(Number(process.hrtime.bigint() - t0) / 1e6 / per);
  }
}
const mid = (xs: number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const r5 = (x: number): number => Math.round(x * 1e5) / 1e5;
const shape = sets.own.stage.scene.getObjectByName(STILL_SHAPE_NAME) as THREE.Mesh | undefined;
const git = (...argv: string[]): string => execFileSync("git", argv, { encoding: "utf8" }).trim();
console.log(JSON.stringify({
  commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""),
  what: "ms of one drawer.draw() of the shop with 21 things at rest, the rough tier, in node (no picture drawn); a mean of a round's draws",
  node: process.version,
  drawsARound: per,
  rounds,
  things: sets.own.world.things.list.filter((t) => t.where !== "away" && t.data.bought).length,
  oneStillShape: shape ? { things: shape.userData.things, made: shape.userData.made, madeWithOffIs: sets.off.stage.scene.getObjectByName(STILL_SHAPE_NAME) ? "there" : "not built" } : null,
  off: { middle: r5(mid(got.off)), least: r5(Math.min(...got.off)), most: r5(Math.max(...got.off)) },
  own: { middle: r5(mid(got.own)), least: r5(Math.min(...got.own)), most: r5(Math.max(...got.own)) },
}, null, 1));
