// THE BOTTLE ROCKET'S FIRE, POP AND SMOKE (kit/13-SHOP.md, section 5: "A whistle, a pop, and it runs around the
// room"; src/shop/uses.ts, src/shop/rocket.ts). Until Dec 15, 2026 the launched rocket flew its path as a bare stick:
// nothing burned behind it and nothing was seen at the pop. Every length here is counted in ticks, the game's own
// steps; none is a wall second.
// NOT HELD HERE, AND NOT BUILT: the rocket knocks into nothing, and no light of its fire falls on the room.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type Vec3, type World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";
import { buildShopScene } from "../src/shop/draw3d";
import { presetOfGag } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { pointInThingMesh } from "../src/shop/props3d";
import { rocketPoseAt, shopRocketOf, type ShopRocket } from "../src/shop/rocket";
import { workingEnd } from "../src/shop/things";
import { rocketFireAt, rocketPopTick, usePieces, USES_LOOK, USES_MOST_PIECES } from "../src/shop/uses";

const HZ = config.clock.tickHz;
interface Piece {
  name: string;
  at: Vec3;
  size: number;
  alpha: number;
  adds: boolean;
}
const piecesAt = (world: Readonly<World>, now = world.tick): { pieces: Piece[]; rocket: number } => {
  const pieces: Piece[] = [];
  const shown = usePieces(world, now, (name, x, y, z, size, alpha, _r, _g, _b, _picture, adds) => pieces.push({ name, at: [x, y, z], size, alpha, adds }));
  return { pieces: pieces.filter((p) => p.name.startsWith("shop.bottle_rocket.")), rocket: shown.rocket };
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const makeStage = (): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier: "rough", standIn: () => {} } as unknown as Stage;
};
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };

/** The gag's night, every tick: the shop's word of the rocket and the rocket's pieces. */
interface Played {
  said: ShopRocket;
  /** By tick: the names of the rocket's pieces. */
  names: Map<number, string[]>;
  pieces: Map<number, Piece[]>;
  shown: Map<number, number>;
  last: number;
  most: number;
}
let memo: Played | null = null;
const played = (): Played => {
  if (memo) return memo;
  const night = startNight({ preset: presetOfGag("use.bottle_rocket.launch") });
  const names = new Map<number, string[]>();
  const pieces = new Map<number, Piece[]>();
  const shown = new Map<number, number>();
  let said: ShopRocket | null = null;
  let most = 0;
  // The gag waits for delivery before its use timer runs. Keep every pre-delivery frame
  // and cap the wait for delivery separately from the 900 ticks watching the effect.
  const WINDOW = 900;
  let bought: number | null = null;
  for (let i = 0; i < (bought ?? 0) + WINDOW; i++) {
    night.engine.step(1);
    const world = night.engine.world;
    if (bought === null && world.shop.bought.some((b) => b.item === "bottle_rocket")) bought = i + 1;
    const got = piecesAt(world);
    names.set(world.tick, got.pieces.map((p) => p.name));
    pieces.set(world.tick, got.pieces);
    shown.set(world.tick, got.rocket);
    most = Math.max(most, got.pieces.length);
    const r = shopRocketOf(world);
    if (r && !said) said = JSON.parse(JSON.stringify(r)) as ShopRocket;
  }
  if (bought === null) throw new Error("the gag received no rocket in 900 ticks");
  if (!said) throw new Error("the gag launched no rocket in 900 ticks after delivery");
  expect(said.since).toBeGreaterThanOrEqual(night.startTick + bought);
  memo = { said, names, pieces, shown, last: night.engine.world.tick, most };
  return memo;
};

describe("the bottle rocket's motor (src/shop/things.ts, WORKING_END.bottle_rocket)", () => {
  it("the place the fire starts is the back of the red tube of the model as drawn, standing or turned, within 2 mm, and the fire goes back along the stick", () => {
    const drawer = buildShopScene(makeStage(), { config } as unknown as Ctx);
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    const t = makeThing(world.things, "bottle_rocket", [0.1, TABLE.feltY + KINDS.bottle_rocket.size[1] / 2, 0.2], { id: "bought.3", owner: "You", data: { bought: "bought.3" } });
    const turned = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7, -1.9, 0.4));
    for (const pose of [{ p: t.p, q: t.q }, { p: [0.25, 1.1, 0.05] as Vec3, q: [turned.x, turned.y, turned.z, turned.w] as [number, number, number, number] }]) {
      t.p = pose.p;
      t.q = pose.q;
      drawer.draw(world, frame(1), closed, 500);
      const model = drawer.activePropsGroup.children[0];
      model.updateMatrixWorld(true);
      // The model as src/shop/props3d.ts builds it: the tube's back end is 4 mm from the model's origin toward the stick, on the tube's middle line.
      const onModel = new THREE.Vector3(...pointInThingMesh("bottle_rocket" as never, [0.004, 0.0092, 0])).applyMatrix4(model.matrixWorld);
      const stickEnd = new THREE.Vector3(...pointInThingMesh("bottle_rocket" as never, [0.075, 0.0092, 0])).applyMatrix4(model.matrixWorld);
      const end = workingEnd(t)!;
      const off = onModel.distanceTo(new THREE.Vector3(...end.at));
      console.log(`MEASURED the motor's place by the kind's box is ${(off * 1000).toFixed(2)} mm from the back of the tube of the model as drawn`);
      expect(off).toBeLessThan(0.002);
      const back = stickEnd.sub(onModel).normalize();
      expect(back.dot(new THREE.Vector3(...end.toward))).toBeGreaterThan(0.999);
    }
    drawer.dispose();
  });
});

describe("the launched rocket's fire, pop and smoke, played through the game by its gag (use.bottle_rocket.launch)", () => {
  it("before the launch and on its tick nothing of the rocket's is shown", () => {
    const g = played();
    let before = 0;
    for (const [tick, names] of g.names) {
      if (tick > g.said.since) continue;
      before++;
      expect(names, `tick ${tick}`).toEqual([]);
    }
    expect(before).toBeGreaterThan(0);
  });

  it("on every tick from the one after the launch to the one before the pop a fire burns at the motor of the rocket as it is on the shop's path, behind it, and it adds its light", () => {
    const g = played();
    const pop = rocketPopTick(g.said, HZ);
    console.log(`MEASURED the launch on tick ${g.said.since}, the pop on tick ${pop} (launch + ${pop - g.said.since}), the flight's end on ${g.said.until}`);
    expect(pop - g.said.since).toBe(107);
    for (let tick = g.said.since + 1; tick < pop; tick++) {
      const fire = g.pieces.get(tick)!.filter((p) => p.name.startsWith("shop.bottle_rocket.fire."));
      expect(fire.map((p) => p.name), `tick ${tick}`).toEqual(["shop.bottle_rocket.fire.glow", "shop.bottle_rocket.fire.outer", "shop.bottle_rocket.fire.inner", "shop.bottle_rocket.fire.core"]);
      expect(fire.every((p) => p.adds), `tick ${tick}`).toBe(true);
      expect(g.shown.get(tick), `tick ${tick}`).toBe(1);
      const pose = rocketPoseAt(g.said, tick);
      const motor = rocketFireAt(g.said, tick);
      const core = fire[3];
      expect(far(core.at, motor.at), `tick ${tick}`).toBeLessThan(1e-9);
      // The motor is on the rocket: nearer its middle than half its length.
      expect(far(core.at, pose.p), `tick ${tick}`).toBeLessThan(KINDS.bottle_rocket.size[0] / 2);
      // The fire trails: its outer part is farther back along the stick than its core.
      const outer = fire[1];
      const back = (outer.at[0] - core.at[0]) * motor.toward[0] + (outer.at[1] - core.at[1]) * motor.toward[1] + (outer.at[2] - core.at[2]) * motor.toward[2];
      expect(back, `tick ${tick}`).toBeGreaterThan(0.02);
      expect(back, `tick ${tick}`).toBeLessThan(USES_LOOK.rocketFireM);
    }
  });

  it("from the pop on no fire burns; the pop's light is there on its tick, at the rocket's place then, and gone 0.12 s after; its puff hangs and is gone 1.5 s after", () => {
    const g = played();
    const pop = rocketPopTick(g.said, HZ);
    const at = rocketPoseAt(g.said, pop).p;
    const lightTicks: number[] = [];
    const puffTicks: number[] = [];
    for (let tick = pop; tick <= g.last; tick++) {
      const names = g.names.get(tick)!;
      expect(names.filter((n) => n.startsWith("shop.bottle_rocket.fire.")), `tick ${tick}`).toEqual([]);
      if (names.includes("shop.bottle_rocket.pop.light")) lightTicks.push(tick - pop);
      if (names.includes("shop.bottle_rocket.pop.puff")) puffTicks.push(tick - pop);
      for (const p of g.pieces.get(tick)!) if (p.name === "shop.bottle_rocket.pop.light") expect(far(p.at, at), `tick ${tick}`).toBeLessThan(1e-9);
    }
    const lightLast = Math.ceil(USES_LOOK.rocketPopSeconds * HZ - 1e-9) - 1;
    const puffLast = Math.ceil(USES_LOOK.rocketPopPuffSeconds * HZ - 1e-9) - 1;
    console.log(`MEASURED the pop's light on ticks pop + ${lightTicks[0]} to pop + ${lightTicks[lightTicks.length - 1]}; its puff on pop + ${puffTicks[0]} to pop + ${puffTicks[puffTicks.length - 1]}`);
    expect(lightTicks).toEqual(Array.from({ length: lightLast + 1 }, (_, i) => i));
    expect(puffTicks).toEqual(Array.from({ length: puffLast + 1 }, (_, i) => i));
    expect(g.last).toBeGreaterThan(pop + puffLast + 60);
    for (let tick = pop + puffLast + 1 + Math.ceil(USES_LOOK.rocketTrailPuffs * USES_LOOK.rocketTrailEverySeconds * HZ); tick <= g.last; tick++) expect(g.names.get(tick), `tick ${tick}`).toEqual([]);
  });

  it("smoke is left on the way: while the fire burns, from 0.1 s after the launch, at least one puff is behind the rocket on every tick, each where the motor was on an earlier tick of the flight, and none adds light", () => {
    const g = played();
    const pop = rocketPopTick(g.said, HZ);
    const every = Math.round(USES_LOOK.rocketTrailEverySeconds * HZ);
    let mostPuffs = 0;
    for (let tick = g.said.since + 1; tick < pop; tick++) {
      const smoke = g.pieces.get(tick)!.filter((p) => p.name.startsWith("shop.bottle_rocket.smoke."));
      mostPuffs = Math.max(mostPuffs, smoke.length);
      if (tick > g.said.since + 2 * every) expect(smoke.length, `tick ${tick}`).toBeGreaterThanOrEqual(1);
      for (const p of smoke) {
        expect(p.adds, `tick ${tick}`).toBe(false);
        // Each lies within 3 cm (its rise) of where the motor was on a tick of the flight no later than this one.
        let nearest = Infinity;
        for (let was = g.said.since + 1; was <= tick; was++) nearest = Math.min(nearest, far(p.at, rocketFireAt(g.said, was).at));
        expect(nearest, `tick ${tick} ${p.name}`).toBeLessThan(0.031);
      }
    }
    expect(mostPuffs).toBe(USES_LOOK.rocketTrailPuffs);
  });

  it("the rocket's pieces are never more than the room given them in the drawn shape (4 and the trail's puffs), and every one is finite, of a size above 0 and an alpha from 0 to 1", () => {
    const g = played();
    console.log(`MEASURED the most pieces of the rocket's on one tick: ${g.most}; the drawn shape holds ${USES_MOST_PIECES} of all uses`);
    expect(g.most).toBeLessThanOrEqual(4 + USES_LOOK.rocketTrailPuffs);
    expect(g.most).toBeGreaterThanOrEqual(5);
    for (const [tick, list] of g.pieces) {
      for (const p of list) {
        expect(Number.isFinite(p.at[0] + p.at[1] + p.at[2] + p.size + p.alpha), `tick ${tick} ${p.name}`).toBe(true);
        expect(p.size, `tick ${tick} ${p.name}`).toBeGreaterThan(0);
        expect(p.alpha, `tick ${tick} ${p.name}`).toBeGreaterThanOrEqual(0);
        expect(p.alpha, `tick ${tick} ${p.name}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it("one tick and one word give the same pieces: the pieces of a world that holds the shop's word alone are those of the played night, tick for tick", () => {
    const g = played();
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    (world.shop as unknown as { rocket: ShopRocket }).rocket = g.said;
    for (const tick of [g.said.since + 1, g.said.since + 40, rocketPopTick(g.said, HZ), rocketPopTick(g.said, HZ) + 30, g.said.until + 5]) {
      const alone = piecesAt(world, tick).pieces;
      const inNight = g.pieces.get(tick)!;
      expect(alone.map((p) => p.name), `tick ${tick}`).toEqual(inNight.map((p) => p.name));
      alone.forEach((p, i) => {
        expect(far(p.at, inNight[i].at), `tick ${tick} ${p.name}`).toBeLessThan(1e-9);
        // The smoke and the puff are greyed by the room's lamp; the fire is not. Sizes are the same either way.
        expect(p.size, `tick ${tick} ${p.name}`).toBeCloseTo(inNight[i].size, 9);
      });
    }
  });
});
