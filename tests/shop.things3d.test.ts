// The shop's models drawn where the things are (the lead's ruling B357, Dec 4, 2026): the table's system makes,
// slides and takes away every bought thing in world.things; the shop draws its model at the thing's pose, held
// or loose, and places none itself. Since the lead's ruling B421, point 3, it draws a model for every bought
// thing, the seven second copies of the table's own things too, and the table's draw passes over a bought
// thing by its own `data.bought` (tests/shop.onecopy.test.ts builds both and counts the copies).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Quat, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { buildShopScene } from "../src/shop/draw3d";
import { FLARE_TIP } from "../src/shop/flare";
import { flareTipOf } from "../src/shop/flare3d";
import { buildShopPropMesh, buildShopThingMesh, pointInThingMesh, THING_TURN } from "../src/shop/props3d";
import type { HouseCardState } from "../src/shop/menu";
import {
  drawnThings,
  heldThing,
  itemOfThing,
  MAX_DRAWN_THINGS,
  newestThingOf,
  orderOf,
  pointOfThing,
  SHOP_DRAWN_KINDS,
  SHOP_MODEL_OF_KIND,
  thingsOfOrder,
} from "../src/shop/things";
import { SHOP_DRAWN_ITEMS, tableStandIn, testPlaceOf } from "./shop.things-helper";

const makeStage = (tier: "rough" | "film" = "rough"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier, standIn: () => {} } as unknown as Stage;
};
const ctx = { config } as unknown as Ctx;
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const newWorld = (): World => emptyWorld(config, config.seed, "capture", "hand.before-draw");
const SECOND_COPIES = ["lighter", "whiskey_bottle", "glass", "beer", "dice", "peanuts", "darts"];

/** A turn that is no turn about one axis alone. */
const TURNED: Quat = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, -1.9, 0.4));
  return [q.x, q.y, q.z, q.w];
})();

/** The model's box in the thing's own frame (the thing's `p` at the origin, its turn undone), from the model as drawn. */
const boxInThingFrame = (model: THREE.Object3D, t: Thing): THREE.Box3 => {
  model.updateMatrixWorld(true);
  const undo = new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).invert();
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) box.expandByPoint(v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(undo));
  });
  return box;
};

/**
 * A dart's flights from tip to tip, in mm, in the dart's own frame: the reach of the model's corners along each of
 * its two plates, which lie an eighth of a turn about its length from the thing's own across and up.
 */
const flightsTipToTipMm = (model: THREE.Object3D, t: Thing): [number, number] => {
  model.updateMatrixWorld(true);
  const undo = new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).invert();
  const v = new THREE.Vector3();
  const reach = [
    [Infinity, -Infinity],
    [Infinity, -Infinity],
  ];
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute("position");
    for (let i = 0; i < at.count; i++) {
      v.fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld).applyMatrix4(undo);
      const along = [(v.x + v.y) * Math.SQRT1_2, (v.x - v.y) * Math.SQRT1_2];
      for (let k = 0; k < 2; k++) {
        reach[k][0] = Math.min(reach[k][0], along[k]);
        reach[k][1] = Math.max(reach[k][1], along[k]);
      }
    }
  });
  return [(reach[0][1] - reach[0][0]) * 1000, (reach[1][1] - reach[1][0]) * 1000];
};

describe("the shop's models at the pose of their things", () => {
  it("shows a crown on the menu, but serves a beer with a clear opening through the neck and foil", () => {
    for (const [g, depth] of [[buildShopPropMesh("beer"), 0], [buildShopThingMesh("beer"), 0.03], [buildShopThingMesh("beer", true), 0.03]] as const) {
      g.updateMatrixWorld(true);
      const max = new THREE.Box3().setFromObject(g).max.y;
      const ray = new THREE.Raycaster(new THREE.Vector3(0.001, 0.2, 0.001), new THREE.Vector3(0, -1, 0));
      const top = ray.intersectObject(g, true)[0].point.y;
      expect(max - top).toBeCloseTo(depth, 5);
    }
  });

  // B421, point 3: eighteen, not eleven. The promise that stays: every kind the shop draws is a kind of the
  // table's list, and is the kind its order is served as.
  it("the shop draws a model for each of the eighteen things, the seven second copies of the table's own things among them", () => {
    expect(SHOP_DRAWN_KINDS).toHaveLength(18);
    expect(SHOP_DRAWN_ITEMS).toHaveLength(18);
    expect([...SHOP_DRAWN_ITEMS].sort()).toEqual(SHOP_ITEMS.map((i) => i.id).sort());
    for (const item of SECOND_COPIES) expect(SHOP_DRAWN_ITEMS).toContain(item);
    for (const kind of SHOP_DRAWN_KINDS) expect(KINDS[kind], kind).toBeDefined();
    // each of the eighteen is the kind its order is served as
    for (const item of SHOP_DRAWN_ITEMS) expect(SHOP_MODEL_OF_KIND[BOUGHT[item].kind]).toBe(item);
  });

  // B421, point 3: a model for each thing the table makes, 21 for the eighteen orders (two dice, three darts).
  it("with all eighteen bought and made by the table, a model is drawn for each of the 21 things, each at its thing's place", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    world.shop.bought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 10 + i }));
    // nothing of the shop's own before the table has made the things
    drawer.draw(world, frame(0), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    tableStandIn(world);
    // The kind's envelope and its middle are measured with the lid open.
    for (const t of world.things.list) if (t.kind === "lighter") t.data.open = true;
    drawer.draw(world, frame(1), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(21);
    expect(drawer.activePropsGroup.children.map((m) => m.userData.thing)).toEqual(world.things.list.filter((t) => t.data.bought).map((t) => t.id));
    for (const model of drawer.activePropsGroup.children) {
      const t = world.things.list.find((x) => x.id === model.userData.thing) as Thing;
      expect(t, model.name).toBeDefined();
      // one die and one dart are things of their own; every other model is the model of the card's picture
      expect(model.name).toBe(t.kind === "die" || t.kind === "dart" ? `shop.thing.${t.kind}` : `shop.prop.${SHOP_MODEL_OF_KIND[t.kind]}`);
      expect(model.userData.item).toBe(SHOP_MODEL_OF_KIND[t.kind]);
      expect(model.userData.boughtUid).toBe(t.data.bought);
      expect(model.userData.thingId).toBe(t.id);
      const box = boxInThingFrame(model, t);
      const mid = box.getCenter(new THREE.Vector3());
      expect(Math.abs(mid.x), `${t.kind} middle across`).toBeLessThan(1e-6);
      expect(Math.abs(mid.z), `${t.kind} middle along`).toBeLessThan(1e-6);
    }
    drawer.dispose();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
  });

  it("a model is as long as its kind's longest side, stands with its foot on the box's foot, and how far it reaches past the box is measured", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    const rows: string[] = [];
    let worstOver = 0;
    SHOP_DRAWN_ITEMS.forEach((item, i) => {
      const kind = BOUGHT[item].kind;
      const place = testPlaceOf(i, kind);
      makeThing(world.things, kind, place.p, { id: `bought.${i + 1}`, owner: "You", data: { bought: `bought.${i + 1}` } });
    });
    for (const t of world.things.list) if (t.kind === "lighter") t.data.open = true;
    drawer.draw(world, frame(1), closed, 500);
    // B421, point 3: one thing of each of the eighteen kinds here, so eighteen models.
    expect(drawer.activePropsGroup.children).toHaveLength(18);
    for (const model of drawer.activePropsGroup.children) {
      const t = world.things.list.find((x) => x.id === model.userData.thing) as Thing;
      const want = KINDS[t.kind].size;
      const box = boxInThingFrame(model, t);
      const size = box.getSize(new THREE.Vector3()).toArray();
      const axis = want[0] >= want[1] && want[0] >= want[2] ? 0 : want[1] >= want[2] ? 1 : 2;
      expect(size[axis], `${t.kind} longest side`).toBeCloseTo(want[axis], 5);
      // the foot: the lowest point of the model is the bottom of the kind's box, so it stands on the felt
      expect(box.min.y, `${t.kind} foot`).toBeCloseTo(-want[1] / 2, 5);
      const footInRoom = t.p[1] + box.min.y;
      expect(Math.abs(footInRoom - TABLE.feltY), `${t.kind} foot on the felt`).toBeLessThan(1e-5);
      const over = [0, 1, 2].map((a) => Math.max(0, size[a] - want[a]));
      worstOver = Math.max(worstOver, ...over);
      rows.push(`${t.kind}: model ${size.map((n) => n.toFixed(3)).join(" x ")} m, kind ${want.map((n) => n.toFixed(3)).join(" x ")} m, past the box by ${over.map((n) => (n * 1000).toFixed(1)).join(", ")} mm`);
    }
    console.log(`The shop's models against the boxes of their kinds, MEASURED:\n${rows.join("\n")}`);
    // No model is wider, taller or longer than its kind's box by more than this. The table's box is what a hand
    // closes on and what lies on the felt: a model that is far past it would be drawn through its neighbours.
    expect(worstOver).toBeLessThan(0.07);
    drawer.dispose();
  });

  // The lead's B693 (Dec 5, 2026): a bought thing is drawn at the size the table holds for its kind, on every
  // side and not on its longest alone. The table's box is what a hand closes on, what is set down on the felt
  // and what knocks against its neighbours; a model stouter than it is drawn through them, and one that lies
  // over sinks into the felt by half of what it is wider. Seven kinds were brought to their boxes in
  // src/shop/props3d.ts (the whiskey bottle, the beer bottle, the glass, the roll of quarters, the bottle rocket,
  // the lighter, the bowl of peanuts). THE DART AND THE EXTINGUISHER are built to the sides proposed for their
  // boxes (src/shop/SIZES.md: dart 22 x 22 x 140 mm, extinguisher 125 x 380 x 90 mm), and those boxes are the
  // table's file (src/scenes/table/kinds.ts), which its builder changes in a commit of his own. So this test
  // holds the two models at their own measures as numbers, whichever box the kind has at the time: with the old
  // boxes (dart 12 x 12 x 140, extinguisher a 130 round) the dart is 10 mm past its box across and up and the
  // extinguisher is inside its round; with the new ones both are their boxes within 1.0 mm like the rest.
  // REWORDED FOR THE DART (the lead's B4730 (1) and B4744 (1), Dec 8, 2026). As written this row held the dart's
  // box across and up at 22 within 1.0 mm, and that is the box of a dart standing on ONE fin (its flights a plus):
  // the old lie the two readers of sheet m365 named ("a lie that darts put down on a table could not hold"). A
  // dart put down lies on two fins, an eighth of a turn about its length (src/shop/dartlay.ts), and its box is
  // then 17.0 mm across and up. So for the dart: its flights from tip to tip, read in the dart's own frame (along
  // each of its two plates), are 22.00 within 1.0 mm, its box across and up is no more than 22.00, and its length
  // is 140 within 1.0 as before. The extinguisher's words are as they were.
  it("each kind's model is its kind's box within 1.0 mm on every side, on both tiers; the dart and the extinguisher are their own measures (the dart's flights 22 from tip to tip in its own frame, its box across no more than 22), and never further past their kind's box than the old box was short", () => {
    const OWN_MM: Readonly<Record<string, readonly [number, number, number]>> = { dart: [22, 22, 140], extinguisher: [125, 380, 90] };
    const OLD_BOX_MM: Readonly<Record<string, readonly [number, number, number]>> = { dart: [12, 12, 140], extinguisher: [130, 380, 130] };
    const rows: string[] = [];
    for (const tier of ["rough", "film"] as const) {
      const stage = makeStage(tier);
      const drawer = buildShopScene(stage, ctx);
      const world = newWorld();
      SHOP_DRAWN_ITEMS.forEach((item, i) => {
        const kind = BOUGHT[item].kind;
        makeThing(world.things, kind, testPlaceOf(i, kind).p, { id: `bought.${i + 1}`, owner: "You", data: { bought: `bought.${i + 1}` } });
      });
      for (const t of world.things.list) if (t.kind === "lighter") t.data.open = true;
      drawer.draw(world, frame(1), closed, 500);
      expect(drawer.activePropsGroup.children).toHaveLength(18);
      const seen: string[] = [];
      for (const model of drawer.activePropsGroup.children) {
        const t = world.things.list.find((x) => x.id === model.userData.thing) as Thing;
        const want = KINDS[t.kind].size;
        const size = boxInThingFrame(model, t).getSize(new THREE.Vector3()).toArray();
        const offMm = [0, 1, 2].map((a) => (size[a] - want[a]) * 1000);
        seen.push(t.kind);
        rows.push(`${tier} ${t.kind}: drawn ${size.map((n) => (n * 1000).toFixed(1)).join(" x ")} mm, box ${want.map((n) => (n * 1000).toFixed(1)).join(" x ")} mm, off by ${offMm.map((n) => n.toFixed(1)).join(", ")} mm`);
        const own = OWN_MM[t.kind];
        for (let a = 0; a < 3; a++) {
          if (own) {
            if (t.kind === "dart" && a < 2) {
              // the box across and up: no more than the flights' own width; the flights themselves are read below
              expect(size[a] * 1000, `${tier} dart side ${"xyz"[a]}: its box across, no more than its flights' ${own[a]} mm`).toBeLessThanOrEqual(own[a]);
            } else expect(Math.abs(size[a] * 1000 - own[a]), `${tier} ${t.kind} side ${"xyz"[a]}: its own measure, mm`).toBeLessThanOrEqual(1.0);
            expect(offMm[a], `${tier} ${t.kind} side ${"xyz"[a]}: past its kind's box, mm`).toBeLessThanOrEqual(Math.max(0, own[a] - OLD_BOX_MM[t.kind][a]) + 1.0);
            // once the kind's box is the proposed one, the model is that box like every other
            if (want.every((n, k) => Math.abs(n * 1000 - own[k]) < 1e-6)) expect(Math.abs(offMm[a]), `${tier} ${t.kind} side ${"xyz"[a]}: off its box, mm`).toBeLessThanOrEqual(1.0);
          } else expect(Math.abs(offMm[a]), `${tier} ${t.kind} side ${"xyz"[a]}: off its box, mm`).toBeLessThanOrEqual(1.0);
        }
        if (t.kind === "dart") {
          // The flights from tip to tip in the dart's own frame: the reach of its corners along each of its two
          // plates, which lie an eighth of a turn from the thing's own across and up.
          const tips = flightsTipToTipMm(model, t);
          rows.push(`${tier} dart: flights from tip to tip in its own frame ${tips.map((n) => n.toFixed(2)).join(" and ")} mm`);
          for (const [i, mm] of tips.entries()) expect(Math.abs(mm - OWN_MM.dart[i]), `${tier} dart: flight ${i + 1} from tip to tip in its own frame, mm`).toBeLessThanOrEqual(1.0);
        }
      }
      // every one of the eighteen kinds was measured, the two that wait among them
      expect([...seen].sort()).toEqual([...SHOP_DRAWN_KINDS].sort());
      drawer.dispose();
    }
    console.log(`The shop's models against the boxes of their kinds on every side, MEASURED:\n${rows.join("\n")}`);
    // the card's picture is not the thing in the room: the three models rebuilt by hand (the lighter and the
    // bowl for B693, the extinguisher for its proposed box) are, on the
    // card, the sizes they were made at (model units), with as many triangles on the card as in the room
    const sizeOf = (g: THREE.Object3D): number[] => new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray();
    const trianglesOf = (g: THREE.Object3D): number => {
      let n = 0;
      g.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh) n += (mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.getAttribute("position").count) / 3;
      });
      return n;
    };
    const cards: Readonly<Record<string, readonly [number, number, number]>> = { lighter: [0.05978, 0.07261, 0.0168], peanuts: [0.0796, 0.04371, 0.07879], extinguisher: [0.07092, 0.13793, 0.0485] };
    for (const [item, was] of Object.entries(cards)) {
      const card = buildShopPropMesh(item as never);
      const thing = buildShopThingMesh(item as never);
      sizeOf(card).forEach((n, a) => expect(n, `${item} on the card, side ${"xyz"[a]}`).toBeCloseTo(was[a], 4));
      // The bowl that stands in the room is cut with fewer sides than the card's (the lead's B813): 804 against 2,284.
      if (item === "peanuts") {
        expect(trianglesOf(card), item).toBe(2284);
        expect(trianglesOf(thing), item).toBe(804);
      } else expect(trianglesOf(thing), item).toBe(trianglesOf(card));
      expect(thing.children.length, item).toBe(card.children.length);
    }
  });

  it("a model lies as its kind's row says: the rocket's head and the flare's burning end toward +x, the lens, the speakers and the blade toward +z, and the roll is the roll alone", () => {
    // Every point of a model as it is drawn on a thing, in the model's own frame.
    const pointsOf = (item: string): THREE.Vector3[] => {
      const model = buildShopThingMesh(item as never);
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
    const span = (pts: THREE.Vector3[], axis: "x" | "y" | "z"): [number, number] => [Math.min(...pts.map((p) => p[axis])), Math.max(...pts.map((p) => p[axis]))];
    // "A bottle rocket lying on its stick, its head toward +x": the thick end (the charge and the cone) is the +x
    // end, and the -x end is the thin stick alone.
    const rocket = pointsOf("bottle_rocket");
    const [r0, r1] = span(rocket, "x");
    const thick = (from: number, to: number) => Math.max(...rocket.filter((p) => p.x >= from && p.x <= to).map((p) => Math.abs(p.z)));
    expect(thick(r1 - 0.03, r1)).toBeGreaterThan(0.007);
    expect(thick(r0, r0 + 0.03)).toBeLessThan(0.003);
    // "A road flare lying, its striking end toward +x": the burning end is on the +x side of the model's middle.
    const flare = pointsOf("flare");
    const [f0, f1] = span(flare, "x");
    expect(pointInThingMesh("flare", FLARE_TIP)[0]).toBeGreaterThan((f0 + f1) / 2 + 0.05);
    expect(THING_TURN.flare).toBe(Math.PI);
    expect(THING_TURN.bottle_rocket).toBe(Math.PI);
    // "An instant camera, lens toward +z", "a boombox ... speakers toward +z", "clippers lying, the blade toward +z":
    // each reaches further toward +z of its foot's middle than toward -z, and none of the three is turned.
    for (const item of ["camera", "boombox", "clippers"]) {
      const [z0, z1] = span(pointsOf(item), "z");
      expect(z1, item).toBeGreaterThan(-z0);
      expect(THING_TURN[item as keyof typeof THING_TURN], item).toBeUndefined();
    }
    // The roll of quarters as a thing is the roll alone, as thick one way as the other; on the card's picture two
    // loose coins lie beside it. A loose quarter in the room is a thing of its own.
    const roll = pointsOf("quarters");
    const [y0, y1] = span(roll, "y");
    const [z0, z1] = span(roll, "z");
    expect(z1 - z0).toBeCloseTo(y1 - y0, 3);
    const card = new THREE.Box3().setFromObject(buildShopPropMesh("quarters")).getSize(new THREE.Vector3());
    expect(card.z).toBeGreaterThan((z1 - z0) * 1.5);
  });

  it("a thing that is turned, in the air or in a hand is drawn turned with it, the same point of the model at the thing's place", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    const lying = makeThing(world.things, "flare", [0.1, TABLE.feltY + 0.019, 0.2], { id: "bought.1", owner: "You", data: { bought: "bought.1" } });
    drawer.draw(world, frame(1), closed, 500);
    const model = drawer.activePropsGroup.children[0];
    const before = boxInThingFrame(model, lying);
    // taken in the right hand and carried: the table writes the thing's place and turn, the shop follows
    lying.heldBy = "right";
    lying.where = "hand";
    lying.p = [0.31, 1.02, 0.12] as Vec3;
    lying.q = TURNED;
    drawer.draw(world, frame(2), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    expect(drawer.activePropsGroup.children[0]).toBe(model);
    const after = boxInThingFrame(model, lying);
    for (const a of ["x", "y", "z"] as const) {
      expect(after.min[a]).toBeCloseTo(before.min[a], 5);
      expect(after.max[a]).toBeCloseTo(before.max[a], 5);
    }
    const q = model.getWorldQuaternion(new THREE.Quaternion());
    expect(Math.abs(q.dot(new THREE.Quaternion(...TURNED)))).toBeCloseTo(1, 6);
    drawer.dispose();
  });

  it("a thing the table puts away loses its model, which is let go of once; a thing of another kind under the same id gets a new one", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    const t = makeThing(world.things, "camera", [0, TABLE.feltY + 0.05, 0.2], { id: "bought.1", owner: "You", data: { bought: "bought.1" } });
    makeThing(world.things, "tonic", [0.2, TABLE.feltY + 0.08, 0.2], { id: "bought.2", owner: "You", data: { bought: "bought.2" } });
    drawer.draw(world, frame(1), closed, 500);
    expect(drawer.activePropsGroup.children.map((c) => c.name)).toEqual(["shop.prop.camera", "shop.prop.tonic"]);
    const camera = drawer.activePropsGroup.children[0];
    const tonic = drawer.activePropsGroup.children[1];
    const let_go: number[] = [];
    camera.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const i = let_go.push(0) - 1;
      mesh.geometry.addEventListener("dispose", () => void let_go[i]++);
    });
    expect(let_go.length).toBeGreaterThan(0);
    t.where = "away";
    drawer.draw(world, frame(2), closed, 500);
    expect(drawer.activePropsGroup.children).toEqual([tonic]);
    expect(let_go.every((n) => n === 1)).toBe(true);
    drawer.draw(world, frame(3), closed, 500);
    expect(let_go.every((n) => n === 1)).toBe(true);
    // the same id, another kind (a new night's first order)
    world.things.list.splice(world.things.list.indexOf(t), 1);
    const tonicThing = world.things.list.find((x) => x.id === "bought.2") as Thing;
    tonicThing.kind = "hairspray";
    drawer.draw(world, frame(4), closed, 500);
    expect(drawer.activePropsGroup.children.map((c) => c.name)).toEqual(["shop.prop.hairspray"]);
    expect(drawer.activePropsGroup.children[0]).not.toBe(tonic);
    drawer.dispose();
  });

  // B421, point 3: the shop no longer hides the table's whole shape of a kind (that hid the table's own things
  // of the kind with it). The promise that a thing is not drawn twice is kept by the table's draw passing over a
  // bought thing, and is measured with both drawers built in tests/shop.onecopy.test.ts. What is measured here:
  // the shop leaves the table's shapes as they are, says on the stage's root that it draws the bought things
  // while it is up, and takes the word back when it is taken down.
  it("leaves the table's shapes alone, says on the stage's root that it draws the bought things, and takes that back when it is taken down", () => {
    const stage = makeStage();
    const shapes = ["every camera", "every flare", "every lighter", "every dart", "every glass"].map((name) => {
      const m = new THREE.Group();
      m.name = name;
      stage.root.add(m);
      return m;
    });
    expect(stage.root.userData.shopDrawsBought).toBeUndefined();
    const drawer = buildShopScene(stage, ctx);
    expect(stage.root.userData.shopDrawsBought).toBe(true);
    const world = newWorld();
    world.shop.bought = ["camera", "lighter", "darts", "glass"].map((item, i) => ({ uid: `bought.${i + 1}`, item, tick: i }));
    tableStandIn(world);
    drawer.draw(world, frame(1), closed, 500);
    expect(shapes.map((s) => s.visible)).toEqual([true, true, true, true, true]);
    expect(drawer.activePropsGroup.children.map((c) => c.name)).toEqual(["shop.prop.camera", "shop.prop.lighter", "shop.thing.dart", "shop.thing.dart", "shop.thing.dart", "shop.prop.glass"]);
    drawer.dispose();
    expect(stage.root.userData.shopDrawsBought).toBeUndefined();
    expect(shapes.map((s) => s.visible)).toEqual([true, true, true, true, true]);
  });

  it("draws nothing of its own for a serve: while Sal takes the money and reaches under there is no thing, and in the slide the model is where the table's thing is", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    for (const phase of ["taking_payment", "reaching_under", "sliding"] as const) {
      world.shop.serve = { uid: "bought.1", item: "boombox", phase, since: 5 };
      drawer.draw(world, frame(1), closed, 500);
      expect(drawer.activePropsGroup.children, phase).toHaveLength(0);
      expect(stage.root.getObjectByName("shop.serve.sliding"), phase).toBeUndefined();
    }
    // the table makes it at Sal's edge on the slide's first tick and carries it
    const t = makeThing(world.things, "boombox", [0, TABLE.feltY + 0.149, -0.4], { id: "bought.1", owner: "You", data: { bought: "bought.1" } });
    drawer.draw(world, frame(2), closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    const first = boxInThingFrame(drawer.activePropsGroup.children[0], t);
    t.p = [0.3, TABLE.feltY + 0.149, 0.1];
    drawer.draw(world, frame(3), closed, 500);
    const second = boxInThingFrame(drawer.activePropsGroup.children[0], t);
    expect(second.min.x).toBeCloseTo(first.min.x, 6);
    expect(drawer.activePropsGroup.children[0].getWorldPosition(new THREE.Vector3()).x).toBeGreaterThan(0.2);
    drawer.dispose();
  });

  it("the flare's burning end is the same point of the flare whether it is read from the thing's box or from the model, lying or held", () => {
    const stage = makeStage();
    const drawer = buildShopScene(stage, ctx);
    const world = newWorld();
    const t = makeThing(world.things, "flare", [0.1, TABLE.feltY + 0.019, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
    expect(flareTipOf(world)).toBeNull();
    world.shop.flare = { since: 0, until: 600, thing: "bought.3" };
    for (const pose of [{ p: t.p, q: t.q }, { p: [0.25, 1.1, 0.05] as Vec3, q: TURNED }]) {
      t.p = pose.p;
      t.q = pose.q;
      drawer.draw(world, frame(1), closed, 500);
      const model = drawer.activePropsGroup.children[0];
      model.updateMatrixWorld(true);
      const onModel = new THREE.Vector3(...pointInThingMesh("flare", FLARE_TIP)).applyMatrix4(model.matrixWorld);
      const tip = flareTipOf(world) as [number, number, number];
      expect(tip).not.toBeNull();
      expect(onModel.distanceTo(new THREE.Vector3(...tip))).toBeLessThan(0.002);
    }
    // not in the room: no burning end
    t.where = "away";
    expect(flareTipOf(world)).toBeNull();
    world.shop.flare = { since: 0, until: 600, thing: null };
    expect(flareTipOf(world)).toBeNull();
    drawer.dispose();
  });

  it("finds the things of an order, the thing in a hand and the newest of a kind, and reads nothing but what the table wrote", () => {
    const world = newWorld();
    world.shop.bought = [
      { uid: "bought.1", item: "darts", tick: 1 },
      { uid: "bought.2", item: "ball", tick: 2 },
      { uid: "bought.3", item: "ball", tick: 3 },
    ];
    tableStandIn(world);
    const own = makeThing(world.things, "ball", [0.3, TABLE.feltY + 0.03, 0.1]);
    expect(thingsOfOrder(world.things.list, "bought.1").map((t) => t.id)).toEqual(["bought.1", "bought.1.2", "bought.1.3"]);
    expect(thingsOfOrder(world.things.list, "bought.2").map((t) => t.kind)).toEqual(["ball"]);
    expect(thingsOfOrder(world.things.list, "bought.9")).toEqual([]);
    expect(orderOf(world.things.list.find((t) => t.id === "bought.1.3"))).toBe("bought.1");
    expect(orderOf(own)).toBeNull();
    expect(itemOfThing(own)).toBe("ball");
    expect(itemOfThing(world.things.list.find((t) => t.id === "bought.1.2"))).toBe("darts");
    expect(newestThingOf(world.things.list, "ball")?.id).toBe("bought.3");
    expect(newestThingOf(world.things.list, "flare")).toBeNull();
    // in a hand: only when the hand and the table both say so
    const ball = world.things.list.find((t) => t.id === "bought.3") as Thing;
    expect(heldThing(world, "right")).toBeNull();
    world.hands.right.holds = "bought.3";
    expect(heldThing(world, "right")).toBeNull();
    ball.heldBy = "right";
    expect(heldThing(world, "right")).toBe(ball);
    expect(heldThing(world, "left")).toBeNull();
    ball.where = "away";
    expect(heldThing(world, "right")).toBeNull();
    expect(newestThingOf(world.things.list, "ball")?.id).toBe("bought.2");
    // a point of a thing's own box: the middle of the top of an upright thing is half its height above its middle
    const t = makeThing(world.things, "tonic", [0.1, 1, 0.2]);
    expect(pointOfThing(t, [0, 0, 0])).toEqual([0.1, 1, 0.2]);
    expect(pointOfThing(t, [0, 1, 0])[1]).toBeCloseTo(1 + KINDS.tonic.size[1] / 2, 9);
    t.q = [0, 0, Math.SQRT1_2, Math.SQRT1_2];
    expect(pointOfThing(t, [0, 1, 0])[0]).toBeCloseTo(0.1 - KINDS.tonic.size[1] / 2, 9);
    // no more than a fixed number of models, however many things there are
    const many = newWorld();
    // B421, point 3: the shop draws a thing by its own `data.bought`; a ball that carries none is the table's.
    for (let i = 0; i < MAX_DRAWN_THINGS + 20; i++) makeThing(many.things, "ball", [0, 1, 0], { data: { bought: `bought.${i + 1}` } });
    expect(drawnThings(many.things.list)).toHaveLength(MAX_DRAWN_THINGS);
    makeThing(many.things, "ball", [0, 1, 0]);
    expect(drawnThings(many.things.list.slice(-1))).toEqual([]);
    expect(drawnThings(null)).toEqual([]);
  });
});
