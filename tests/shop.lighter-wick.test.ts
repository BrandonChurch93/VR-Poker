// THE LIGHTER'S WICK IS ITS WORKING END WITH THE LID OPEN, AND A SHUT LIGHTER HAS NONE TO SHOW (the lead's B11771,
// Dec 18, 2026; src/shop/things.ts WORKING_END.lighter "the lighter's wick, under its open lid"; src/shop/draw3d.ts
// draws a bought lighter shut unless `data.open === true`; src/shop/props3d.ts shutBoughtLighter stows the insert
// 10 mm under the closed cap). tests/shop.uses.test.ts asks the wick of a lighter it never opens; these rows ask
// the two poses apart and do not make one of the other:
//   (1) OPEN: the wick's top on the model as drawn is the working end, standing and turned, within 2 mm, and is on
//       the model (inside the box of what is drawn, by half a millimetre at the most): the bars of
//       tests/shop.uses.test.ts, unchanged.
//   (2) SHUT IS DRAWN SHUT: with no `data.open`, and with `data.open` false, the model drawn is the closed one:
//       narrower and lower than the open one on the same thing, and the open wick's point stands outside it, over
//       the cap. The thing, its kind's box and its working end are the same in both.
//   (3) NO FLAME ON A SHUT LID: a whole night by the hands' own play (taken, flicked, held, dropped): on every tick
//       the flame's pieces are drawn only while the lighter's lid is open; none before the flick; after the drop the
//       lid's key is gone and no piece is left.
//   (4) A SHUT LIGHTER LIGHTS NOTHING: the cigar's foot held at a lighter that is not lit stays unlit on every one
//       of 60 ticks; the same place with the flame up lights it on the tick (the control).
// Asserted by ticks and metres; no wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type HandSide, type Inputs, type InputSource, type Quat, type Stage, type Thing, type Vec3, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { cigarEndsOf, cigarStep, newCigarMemory } from "../src/shop/cigar";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { pointInThingMesh } from "../src/shop/props3d";
import { WORKING_END, workingEnd } from "../src/shop/things";
import { flameAtOf, usePieces } from "../src/shop/uses";

/** The top of the wick in the units of the model as src/shop/props3d.ts builds it standing with its lid open (tests/shop.uses.test.ts, ON_THE_MODEL.lighter). */
const WICK_TOP: [number, number, number] = [0.004, 0.0605, 0];
const TURNED: Quat = (() => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, -1.9, 0.4));
  return [q.x, q.y, q.z, q.w];
})();
const POSES = (t: Thing): { name: string; p: Vec3; q: Quat }[] => [{ name: "standing", p: t.p, q: t.q }, { name: "turned", p: [0.25, 1.1, 0.05], q: TURNED }];
const ctx = { config } as unknown as Ctx;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const mm = (m: number): string => (m * 1000).toFixed(2);

/** One bought lighter and the shop's own drawer of it. */
const drawn = () => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const drawer = buildShopScene({ scene, root, tier: "rough", standIn: () => {} } as unknown as Stage, ctx);
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  const t = makeThing(world.things, "lighter", [0.1, TABLE.feltY + KINDS.lighter.size[1] / 2, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
  let n = 0;
  /** The model as drawn now: its box, the open wick's point carried by its matrix, and the thing's working end. */
  const look = () => {
    n += 1;
    drawer.draw(world, { frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" } as unknown as FrameInfo, closed, 500);
    expect(drawer.activePropsGroup.children).toHaveLength(1);
    const model = drawer.activePropsGroup.children[0]!;
    model.updateMatrixWorld(true);
    const wick = new THREE.Vector3(...pointInThingMesh("lighter" as never, WICK_TOP)).applyMatrix4(model.matrixWorld);
    const end = workingEnd(t);
    expect(end).not.toBeNull();
    const box = new THREE.Box3().setFromObject(model);
    return { wick, end: new THREE.Vector3(...(end as { at: Vec3 }).at), box, size: box.getSize(new THREE.Vector3()) };
  };
  return { drawer, world, t, look };
};

describe("the lighter's wick, lid open (src/shop/things.ts WORKING_END.lighter; src/shop/draw3d.ts)", () => {
  it("(1) open: the wick's top on the model as drawn is the working end, standing and turned, within 2 mm, and inside the box of what is drawn by half a millimetre at the most", () => {
    const d = drawn();
    d.t.data.open = true;
    for (const pose of POSES(d.t)) {
      d.t.p = pose.p;
      d.t.q = pose.q;
      const got = d.look();
      console.log(`MEASURED open, ${pose.name}: wick to working end ${mm(got.wick.distanceTo(got.end))} mm; drawn ${got.size.toArray().map(mm).join(" x ")} mm`);
      expect(got.wick.distanceTo(got.end), pose.name).toBeLessThan(0.002);
      expect(got.box.clone().expandByScalar(0.0005).containsPoint(got.wick), pose.name).toBe(true);
    }
    d.drawer.dispose();
  });

  it("(2) shut is drawn shut: with no data.open, and with data.open false, the closed model is drawn, narrower and lower than the open one, and the open wick's point stands outside it, over the cap; the thing and its working end do not change", () => {
    const d = drawn();
    for (const pose of POSES(d.t)) {
      d.t.p = pose.p;
      d.t.q = pose.q;
      const was = JSON.stringify([d.t.p, d.t.q, KINDS.lighter.size, WORKING_END.lighter]);
      expect("open" in d.t.data, pose.name).toBe(false);
      const shut = d.look();
      d.t.data.open = false;
      const shutToo = d.look();
      d.t.data.open = true;
      const open = d.look();
      delete d.t.data.open;
      const again = d.look();
      const over = shut.wick.y - shut.box.max.y;
      console.log(`MEASURED shut, ${pose.name}: drawn ${shut.size.toArray().map(mm).join(" x ")} mm against open ${open.size.toArray().map(mm).join(" x ")} mm; the open wick's point ${mm(over)} mm over the top of the shut box; working end ${mm(shut.wick.distanceTo(shut.end))} mm from it`);
      // the closed one is drawn, by its own vertices
      for (const s of [shut, shutToo, again]) {
        expect(s.box.equals(shut.box), pose.name).toBe(true);
        expect(s.box.equals(open.box), pose.name).toBe(false);
        // the wick's point is not on what is drawn: the bar of row (1), not met
        expect(s.box.clone().expandByScalar(0.0005).containsPoint(s.wick), pose.name).toBe(false);
      }
      if (pose.name === "standing") {
        expect(shut.size.x).toBeLessThan(open.size.x);
        expect(shut.size.y).toBeLessThan(open.size.y);
        expect(shut.box.min.y).toBeCloseTo(open.box.min.y, 9);
        expect(over, "over the cap").toBeGreaterThan(0.0005);
      }
      // open on the same thing meets row (1)'s bars, so it is the lid that differs and nothing else
      expect(open.wick.distanceTo(open.end), pose.name).toBeLessThan(0.002);
      expect(open.box.clone().expandByScalar(0.0005).containsPoint(open.wick), pose.name).toBe(true);
      // the thing is as it was: where the working end is does not follow the lid
      expect(shut.end.distanceTo(open.end), pose.name).toBe(0);
      expect(JSON.stringify([d.t.p, d.t.q, KINDS.lighter.size, WORKING_END.lighter]), pose.name).toBe(was);
    }
    d.drawer.dispose();
  });
});

describe("a shut lighter: no flame, and it lights nothing", () => {
  it("(3) a night by the hands (taken, flicked, held, dropped): on every tick the flame's pieces are drawn only while the lighter's lid is open; none before the flick; after the drop the lid's key is gone and no piece is left", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let work: { from: number; ticks: number } | null = null;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (work && n >= work.from && n < work.from + work.ticks) {
          // The index finger open, closed, open, closed, open, open: sixths of the stay (tests/shop.lightershut.test.ts).
          const h = (n - work.from) / work.ticks;
          inputs.hands.left.pinch = h < 2 / 3 && Math.floor(h * 6) % 2 === 1 ? 1 : 0;
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const lighter = world.things.list.find((t) => t.id === "lighter");
    expect(lighter, "the room has its lighter").toBeDefined();
    const seen = { open: 0, shut: 0, flameOnShut: [] as number[], openNoFlame: [] as number[], litShut: [] as number[] };
    const play = (ticks: number): void => {
      for (let i = 0; i < ticks; i++) {
        night.engine.step(1);
        const names: string[] = [];
        const shown = usePieces(world, world.tick, (name) => { names.push(name); });
        const flame = names.filter((x) => x.startsWith("shop.lighter.")).length;
        const open = lighter!.data.open === true;
        if (open) seen.open += 1;
        else seen.shut += 1;
        if (!open && (flame > 0 || shown.flame || flameAtOf(world) !== null)) seen.flameOnShut.push(world.tick);
        if (open && (flame === 0 || !shown.flame)) seen.openNoFlame.push(world.tick);
        if (!open && world.shop.lighterLit === true) seen.litShut.push(world.tick);
      }
    };
    play(120);
    hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
    play(150);
    expect(world.hands.left.holds, "the left hand holds the lighter").toBe("lighter");
    expect(seen.open, "the lid is shut until the finger closes").toBe(0);
    expect(seen.shut).toBe(270);
    work = { from: n, ticks: 60 };
    play(60);
    play(120);
    expect(lighter!.data.open, "the lid is open while it is held lit").toBe(true);
    const openHeld = seen.open;
    hands.add([{ do: "drop", hand: "left" }]);
    play(300);
    console.log(`MEASURED the lid by the hands: open on ${seen.open} ticks (${openHeld} before the drop was asked), shut on ${seen.shut}; a flame on a shut lid at ticks ${JSON.stringify(seen.flameOnShut)}; lit and shut at ticks ${JSON.stringify(seen.litShut)}; open with no flame at ticks ${JSON.stringify(seen.openNoFlame)}`);
    expect(openHeld, "the lid was open while it was held lit").toBeGreaterThanOrEqual(120);
    expect(world.hands.left.holds === "lighter", "the hand let go").toBe(false);
    expect("open" in lighter!.data, "the lid's key is gone after the drop").toBe(false);
    expect(world.shop.lighterLit === true, "out after the drop").toBe(false);
    expect(flameAtOf(world), "no flame is left").toBeNull();
    expect(seen.flameOnShut, "ticks with a flame on a shut lid").toEqual([]);
    expect(seen.openNoFlame, "ticks with the lid open and no flame").toEqual([]);
  });

  it("(4) the cigar's foot at a lighter that is not lit stays unlit on every one of 60 ticks; with the flame up, at the same place, it is lit on the tick", () => {
    const thing = (id: string, kind: string, p: Vec3, data: Thing["data"] = {}): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data }) as unknown as Thing;
    const list: Thing[] = [thing("bought.1", "lighter", [0.2, 0.77, 0.3], { bought: "bought.1" }), thing("made.1", "cigar", [0.3, 0.9, 0.4], { made: "made.1", from: "cigar_box" })];
    const hand = (p: Vec3) => ({ tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: 0, curl: [0, 0, 0, 0, 0], holds: null as string | null, grip: null, gripBlend: 1 });
    const world = {
      tick: 0,
      things: { list, happened: [] as unknown[] },
      hands: { left: hand([-0.2, 0.9, 0.5]), right: hand([0.2, 0.9, 0.5]), head: { p: [0, 1.2, 0.9], q: [0, 0, 0, 1] }, more: { left: {}, right: {} } },
      shop: { lighterLit: false },
    };
    const inputs = { hands: { left: { pinch: 0 }, right: { pinch: 0 } } } as unknown as Inputs;
    const mem = newCigarMemory();
    let tick = 0;
    const step = () => cigarStep(world as unknown as World, inputs, ++tick, mem, false);
    const ends = cigarEndsOf(world as unknown as World, list[1]!)!;
    const side: HandSide = "right";
    const lighter = list[0]!;
    world.hands[side].holds = lighter.id;
    lighter.p = [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]];
    lighter.heldBy = side;
    lighter.where = "hand" as Thing["where"];
    expect("open" in lighter.data).toBe(false);
    for (let i = 0; i < 60; i++) {
      const got = step();
      expect(got.lighted, `tick ${tick}`).toBe(false);
      expect(got.cues, `tick ${tick}`).toEqual([]);
      expect(got.state?.lit === true, `tick ${tick}`).toBe(false);
    }
    world.shop.lighterLit = true;
    const lit = step();
    expect(lit.lighted, "the control: lit, at the same place").toBe(true);
    expect(lit.state?.lit).toBe(true);
  });
});
