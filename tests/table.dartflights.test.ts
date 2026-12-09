// THE DARTS OF ONE ORDER, AS THEY ARE DRAWN, ARE 1 MM APART OR MORE WHERE THE TABLE LAYS THEM (the lead's
// B4819 (1), Dec 9, 2026). The rule: a place the table gives a thing is given by the outline of what is drawn,
// never by a smaller number.
// What was there (MEASURED on 26d2d379 by the second table builder, B4796 (5)): the table lays the three darts
// of an order side by side, each a step of the kind's breadth and SERVE.besideM from the next (bought.ts,
// `memberStep`): 12 + 8 = 20.0 mm. The shop draws each dart with flights 22.0 mm across. So each flight stood
// 2.0 mm in its neighbour.
// How it is read here. Nothing of the shop's is copied: the shop's own drawer (`buildShopScene`, as
// tests/shop.things3d.test.ts uses it) draws the three darts of one order where the table's `memberStep` puts
// them, in the turn the table gives a landing (`landingQ`), and every corner of each drawn model is read in
// the room. Seen from above, the outline of a drawn dart is the hull of its corners.
//   1. The kind's breadth (src/scenes/table/kinds.ts) is no less than the breadth of the dart as drawn.
//   2. No two drawn darts of the order are nearer than 1 mm, in every turn tried.
// No browser: the scene's own objects are read.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { boughtIds, memberStep } from "../src/scenes/table/bought";
import { BOUGHT, kindOf } from "../src/scenes/table/kinds";
import { gapBetween, hullOf, landingQ } from "../src/scenes/table/landing";
import { TABLE, type Flat } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";

/** No two drawn darts of one order nearer than this (the lead's B4819 (1)). */
const APART_LEAST_M = 0.001;
/** The turns an order is laid in here: none, and three that are of no axis. */
const TURNS = [0, 0.6, -1.2, Math.PI / 2];
/** The middle of the order on the felt: the reading does not depend on it. */
const MIDDLE: Flat = [0.05, 0.1];

const makeStage = (tier: "rough" | "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");

/** Every corner of a model as drawn, in the room. */
const cornersOf = (model: THREE.Object3D): THREE.Vector3[] => {
  model.updateMatrixWorld(true);
  const out: THREE.Vector3[] = [];
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) out.push(new THREE.Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld));
  });
  return out;
};

interface Read {
  tier: string;
  turn: number;
  /** The breadth of each dart as drawn, across its own length, m. */
  drawnAcross: number[];
  /** The least distance, seen from above, between the outlines of each two drawn darts, m (0: in one another). */
  gaps: { between: string; gap: number; middles: number }[];
}

const readOrder = (tier: "rough" | "film", turn: number): Read => {
  const row = BOUGHT.darts;
  const kind = kindOf(row.kind);
  const drawer = buildShopScene(makeStage(tier), ctx);
  const world = newWorld();
  const ids = boughtIds("bought.1", row.count);
  const things: Thing[] = ids.map((id, n) => {
    const step = memberStep("darts", n, turn);
    return makeThing(world.things, row.kind, [MIDDLE[0] + step[0], TABLE.feltY + kind.size[1] / 2, MIDDLE[1] + step[1]], { id, q: landingQ(turn), owner: "You", data: { bought: "bought.1" } });
  });
  drawer.draw(world, frame(1), closed, 500);
  const models = things.map((t) => drawer.activePropsGroup.children.find((m) => m.userData.thing === t.id));
  const drawnAcross: number[] = [];
  const hulls: Flat[][] = [];
  models.forEach((model, n) => {
    expect(model, `${tier}: the shop draws ${things[n].id}`).toBeDefined();
    const t = things[n];
    const undo = new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).invert();
    const corners = cornersOf(model as THREE.Object3D);
    let lo = Infinity, hi = -Infinity;
    for (const c of corners) { const own = c.clone().applyMatrix4(undo); lo = Math.min(lo, own.x); hi = Math.max(hi, own.x); }
    drawnAcross.push(hi - lo);
    hulls.push(hullOf(corners.map((c) => [c.x, c.z] as Flat)) as Flat[]);
  });
  const gaps: Read["gaps"] = [];
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++)
    gaps.push({ between: `${things[i].id} and ${things[j].id}`, gap: gapBetween(hulls[i], hulls[j]), middles: Math.hypot(things[i].p[0] - things[j].p[0], things[i].p[2] - things[j].p[2]) });
  drawer.dispose();
  return { tier, turn, drawnAcross, gaps };
};

describe("the darts of one order as they are drawn, where the table lays them (B4819 (1))", () => {
  const reads: Read[] = [];
  for (const tier of ["rough", "film"] as const) for (const turn of TURNS) reads.push(readOrder(tier, turn));
  const mm = (v: number) => (v * 1000).toFixed(2);
  const told = reads.map((r) => `${r.tier}, turned ${((r.turn * 180) / Math.PI).toFixed(1)} deg: drawn ${r.drawnAcross.map(mm).join(", ")} mm across; ${r.gaps.map((g) => `${g.between}: middles ${mm(g.middles)} mm apart, the drawn outlines ${mm(g.gap)} mm apart`).join("; ")}`).join("\n");

  it("three darts are an order, and the shop draws each of them", () => {
    console.log(`MEASURED the darts of one order as drawn, the kind's box ${kindOf("dart").size.map(mm).join(" x ")} mm, SERVE.besideM as bought.ts has it:\n${told}`);
    expect(BOUGHT.darts.count).toBe(config.shop.dartsPerBuy);
    for (const r of reads) {
      expect(r.drawnAcross.length, `${r.tier}`).toBe(BOUGHT.darts.count);
      for (const a of r.drawnAcross) expect(a, `${r.tier}: a drawn dart has a breadth`).toBeGreaterThan(0);
    }
  });

  it("THE KIND'S BREADTH IS NO LESS THAN THE DART AS DRAWN: the place is given by the outline of what is drawn", () => {
    const breadth = kindOf("dart").size[0];
    for (const r of reads) for (const a of r.drawnAcross)
      expect(breadth, `${r.tier}, turned ${r.turn}: the kind is ${mm(breadth)} mm across, the dart is drawn ${mm(a)} mm across`).toBeGreaterThanOrEqual(a - 1e-6);
  });

  it(`NO TWO DRAWN DARTS OF AN ORDER ARE NEARER THAN ${APART_LEAST_M * 1000} MM, in every turn, on both tiers`, () => {
    for (const r of reads) for (const g of r.gaps)
      expect(g.gap, `${r.tier}, turned ${r.turn}: ${g.between}, the drawn outlines ${mm(g.gap)} mm apart (middles ${mm(g.middles)} mm apart, drawn ${r.drawnAcross.map(mm).join(", ")} mm across)`).toBeGreaterThanOrEqual(APART_LEAST_M - 1e-9);
  });
});
