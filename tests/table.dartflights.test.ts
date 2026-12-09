// THE DARTS OF ONE ORDER, AS THEY ARE DRAWN, ARE 1 MM APART OR MORE WHERE THE TABLE LAYS THEM (the lead's
// B4819 (1) and B4843 (1), Dec 9, 2026). The rule: a place the table gives a thing is given by the outline of
// what is drawn, never by a smaller number.
// What was there (MEASURED on 26d2d379 by the second table builder): the table lays the three darts of an
// order side by side in one turn, 20.0 mm from middle to middle; the shop draws each dart with flights 22.0 mm
// across. So each flight stood 2.0 mm in its neighbour, and the outer flights 5.0 mm outside the order's
// outline (52 mm wide) on either side.
// How it is read here. Nothing of the shop's is copied and nothing of the table's laying is said twice:
//   the table's own serve (`serveOrder`) makes one order of darts on a bare table, and where each dart comes
//   to rest and in what turn is read from its way (`serveWayOf`), as a step and a turn from the order's own
//   landing (`orderChoice`);
//   the order is then laid by those steps and turns in four turns of the whole, and the shop's own drawer
//   (`buildShopScene`, as tests/shop.things3d.test.ts uses it) draws it, rough and film;
//   every triangle of each drawn model is read in the room. Seen from above, the outline of a drawn dart is
//   its triangles themselves (no hull: a dart is broad at its flights and thin at its point).
// Held:
//   1. three darts are an order, and the shop draws each of them;
//   2. EVERY PAIR of drawn darts of the order is 1 mm apart or more, in every turn, on both tiers;
//   3. the order's one outline (`orderKind`), by which the table chooses its place, holds the three as drawn.
// No browser: the scene's own objects are read.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { boughtIds, orderChoice, orderKind, serveOrder, serveWayOf } from "../src/scenes/table/bought";
import { BOUGHT, kindOf } from "../src/scenes/table/kinds";
import { landingQ } from "../src/scenes/table/landing";
import { TABLE, type Flat } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";

/** No two drawn darts of one order nearer than this (the lead's B4819 (1)). */
const APART_LEAST_M = 0.001;
/** How far a drawn corner may stand outside the order's outline and be called in it: a hundredth of a millimetre. */
const INSIDE_SLACK_M = 0.00001;
/** The turns the whole order is laid in here: none, and three that are of no axis. */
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

/** A member of the order as the table's serve lays it: its step from the order's landing in the order's own axes (across, along), and its turn from the order's. */
interface Member { across: number; along: number; turn: number }
/** The table's own laying of one order of darts on a bare table, read from the ways its serve sets. */
const laidByTheTable = (): Member[] => {
  const world = newWorld();
  const whole = orderChoice(world.things.list, "darts")!.landing;
  expect(whole.on).toBe("felt");
  const made = serveOrder(world.things, "bought.1", "darts", 0, 1, clockNumbers());
  return made.map((t) => {
    const way = serveWayOf(world.things.list, t)!;
    const dx = way.rest[0] - whole.at[0], dz = way.rest[2] - whole.at[1];
    const c = Math.cos(whole.yaw), s = Math.sin(whole.yaw);
    // The room's step in the order's own axes (landing.ts turns a box's own (a, b) to (a cos + b sin, -a sin + b cos)).
    return { across: dx * c - dz * s, along: dx * s + dz * c, turn: 2 * Math.atan2(way.q[1], way.q[3]) - whole.yaw };
  });
};

type P2 = [number, number];
type Tri = [P2, P2, P2];
interface Seen { tris: Tri[]; box: [number, number, number, number][] }
/** Every triangle of a model as drawn, seen from above, in the room. */
const seenFromAbove = (model: THREE.Object3D): Seen => {
  model.updateMatrixWorld(true);
  const tris: Tri[] = [];
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute("position");
    const index = mesh.geometry.getIndex();
    const n = index ? index.count : at.count;
    for (let i = 0; i + 2 < n; i += 3) {
      tris.push([0, 1, 2].map((k) => {
        const v = new THREE.Vector3().fromBufferAttribute(at, index ? index.getX(i + k) : i + k).applyMatrix4(mesh.matrixWorld);
        return [v.x, v.z] as P2;
      }) as Tri);
    }
  });
  return { tris, box: tris.map((t) => [Math.min(t[0][0], t[1][0], t[2][0]), Math.min(t[0][1], t[1][1], t[2][1]), Math.max(t[0][0], t[1][0], t[2][0]), Math.max(t[0][1], t[1][1], t[2][1])]) };
};
const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const pointToEdge = (p: P2, a: P2, b: P2): number => {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
const edgeToEdge = (a: P2, b: P2, c: P2, d: P2): number => {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(pointToEdge(a, c, d), pointToEdge(b, c, d), pointToEdge(c, a, b), pointToEdge(d, a, b));
};
const inside = (p: P2, t: Tri): boolean => {
  const area = cross(t[0], t[1], t[2]);
  if (Math.abs(area) < 1e-14) return false;
  const s = Math.sign(area);
  return s * cross(t[0], t[1], p) >= 0 && s * cross(t[1], t[2], p) >= 0 && s * cross(t[2], t[0], p) >= 0;
};
const betweenTriangles = (a: Tri, b: Tri): number => {
  let least = Infinity;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) least = Math.min(least, edgeToEdge(a[i], a[(i + 1) % 3], b[j], b[(j + 1) % 3]));
  return least > 0 && (inside(a[0], b) || inside(b[0], a)) ? 0 : least;
};
/** The least distance, seen from above, between two drawn models: over every pair of their triangles (0: one is in the other). */
const apart = (a: Seen, b: Seen): number => {
  let best = Infinity;
  for (let i = 0; i < a.tris.length; i++) {
    const x = a.box[i];
    for (let j = 0; j < b.tris.length; j++) {
      const y = b.box[j];
      if (Math.hypot(Math.max(0, y[0] - x[2], x[0] - y[2]), Math.max(0, y[1] - x[3], x[1] - y[3])) >= best) continue;
      best = Math.min(best, betweenTriangles(a.tris[i], b.tris[j]));
      if (best === 0) return 0;
    }
  }
  return best;
};

interface Read {
  tier: string;
  turn: number;
  /** The least distance, seen from above, between each two drawn darts, m (0: in one another). */
  gaps: { between: string; gap: number; middles: number }[];
  /** How far the drawn darts reach outside the order's outline, across it and along it, m (0 or less: inside). */
  outside: { across: number; along: number };
  /** The breadth of the three as drawn, across the order, m. */
  drawnAcross: number;
}

const readOrder = (tier: "rough" | "film", turn: number, laid: Member[]): Read => {
  const row = BOUGHT.darts;
  const kind = kindOf(row.kind);
  const order = orderKind("darts")!;
  const drawer = buildShopScene(makeStage(tier), ctx);
  const world = newWorld();
  const ids = boughtIds("bought.1", row.count);
  const c = Math.cos(turn), s = Math.sin(turn);
  const things: Thing[] = laid.map((m, n) =>
    makeThing(world.things, row.kind, [MIDDLE[0] + m.across * c + m.along * s, TABLE.feltY + kind.size[1] / 2, MIDDLE[1] - m.across * s + m.along * c], { id: ids[n], q: landingQ(turn + m.turn), owner: "You", data: { bought: "bought.1" } }));
  drawer.draw(world, frame(1), closed, 500);
  const seen = things.map((t) => {
    const model = drawer.activePropsGroup.children.find((m) => m.userData.thing === t.id);
    expect(model, `${tier}: the shop draws ${t.id}`).toBeDefined();
    return seenFromAbove(model as THREE.Object3D);
  });
  const gaps: Read["gaps"] = [];
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++)
    gaps.push({ between: `${things[i].id} and ${things[j].id}`, gap: apart(seen[i], seen[j]), middles: Math.hypot(things[i].p[0] - things[j].p[0], things[i].p[2] - things[j].p[2]) });
  // Every drawn corner in the order's own axes, against the order's outline.
  let lo = Infinity, hi = -Infinity, far = 0;
  for (const one of seen) for (const tri of one.tris) for (const p of tri) {
    const dx = p[0] - MIDDLE[0], dz = p[1] - MIDDLE[1];
    const across = dx * c - dz * s, along = dx * s + dz * c;
    lo = Math.min(lo, across); hi = Math.max(hi, across); far = Math.max(far, Math.abs(along));
  }
  drawer.dispose();
  return { tier, turn, gaps, outside: { across: Math.max(hi, -lo) - order.size[0] / 2, along: far - order.size[2] / 2 }, drawnAcross: hi - lo };
};

describe("the darts of one order as they are drawn, where the table lays them (B4819 (1), B4843 (1))", () => {
  const laid = laidByTheTable();
  const reads: Read[] = [];
  for (const tier of ["rough", "film"] as const) for (const turn of TURNS) reads.push(readOrder(tier, turn, laid));
  const mm = (v: number) => (v * 1000).toFixed(2);
  const order = orderKind("darts")!;

  it("three darts are an order, and the shop draws each of them", () => {
    console.log(
      `MEASURED the darts of one order: the kind's box ${kindOf("dart").size.map(mm).join(" x ")} mm, the order's outline ${order.size.map(mm).join(" x ")} mm; as the table's serve lays them (step across, step along, mm; turn from the order's, deg): ${laid.map((m) => `(${mm(m.across)}, ${mm(m.along)}; ${((m.turn * 180) / Math.PI).toFixed(1)})`).join(" ")}\n` +
      reads.map((r) => `${r.tier}, the order turned ${((r.turn * 180) / Math.PI).toFixed(1)} deg: ${r.gaps.map((g) => `${g.between}: middles ${mm(g.middles)} mm apart, drawn ${mm(g.gap)} mm apart`).join("; ")}; the three as drawn ${mm(r.drawnAcross)} mm across, ${mm(r.outside.across)} mm outside the order's outline across it, ${mm(r.outside.along)} mm along it`).join("\n"),
    );
    expect(BOUGHT.darts.count).toBe(config.shop.dartsPerBuy);
    expect(laid.length).toBe(BOUGHT.darts.count);
    for (const r of reads) expect(r.gaps.length, r.tier).toBe((BOUGHT.darts.count * (BOUGHT.darts.count - 1)) / 2);
  });

  it(`EVERY PAIR OF DRAWN DARTS OF AN ORDER IS ${APART_LEAST_M * 1000} MM APART OR MORE, in every turn, on both tiers`, () => {
    for (const r of reads) for (const g of r.gaps)
      expect(g.gap, `${r.tier}, turned ${r.turn}: ${g.between}, drawn ${mm(g.gap)} mm apart (middles ${mm(g.middles)} mm apart)`).toBeGreaterThanOrEqual(APART_LEAST_M - 1e-9);
  });

  it("THE ORDER'S OUTLINE HOLDS THE THREE AS DRAWN: the place is given by the outline of what is drawn", () => {
    for (const r of reads) {
      expect(r.outside.across, `${r.tier}, turned ${r.turn}: the three as drawn are ${mm(r.drawnAcross)} mm across, the order's outline ${mm(order.size[0])} mm`).toBeLessThanOrEqual(INSIDE_SLACK_M);
      expect(r.outside.along, `${r.tier}, turned ${r.turn}: along the order`).toBeLessThanOrEqual(INSIDE_SLACK_M);
    }
  });
});
