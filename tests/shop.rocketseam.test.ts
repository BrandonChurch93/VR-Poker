// THE SEAM BETWEEN THE LAUNCHED ROCKET AND A HAND (the lead's B4000 (5) 7 and B4028 (2), Dec 8, 2026).
//
// A launched rocket is drawn on the shop's path (src/shop/rocket.ts) while its row in world.things lies where it
// was launched from. So a hand's own take could close on that row during the flight, or after it, and hold a thing
// that is drawn somewhere else; and at the flight's end the drawer went back to the row and the rocket jumped into
// the hand. The lead's word: ONE SOURCE OF TRUTH. The shop names the thing gone from the felt at the launch, by
// the word the table already reads (world.shop.gone). Not the hands' refusal.
//
// The rows, in a night played by a scripted pair of hands (night.later, seed 1987; the rocket is bought alone and
// served to the felt), the launch pressed 200 ticks after the rocket has come to rest plus 120:
//   1. No take holds the rocket's thing during the flight: the left hand's own take, timed to close on the
//      rocket's felt place 10, 30 and 50 ticks after the launch's press.
//   2. The drawn rocket jumps 0 mm at the flight's end: with each of those takes the rocket's model is drawn, on
//      every tick from the launch on, 0 mm from where the same night with no hand draws it (the shop's path and
//      its end), and from the flight's end on it does not move from one tick to the next.
//   3. After the flight's end the felt holds no unseen rocket: a take given 240 ticks after the press holds nothing, and the
//      drawn rocket does not move.
// The drawn rocket is read from the shop's own scene (buildShopScene), the model that says the rocket's id.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, Inputs, InputSource, Stage, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { buildShopScene } from "../src/shop/draw3d";
import { usePress } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { shopRocketOf } from "../src/shop/rocket";
import { middleOfModel } from "./shop.things-helper";

const closed: HouseCardState = { open: false, pickedUpTonight: false, category: "Buy it again", view: "grid", selectedItemId: null, hoveredItemId: null };
const frame = (n = 0): FrameInfo => ({ frame: n, dt: 1 / 60, t: n / 60, diagnostic: "none" }) as unknown as FrameInfo;
const makeStage = (): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return { scene, root, tier: "rough", standIn: () => {} } as unknown as Stage;
};
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const xyz = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

/** Ticks after the rocket has come to rest (plus 120) at which the launch is pressed. */
const LAUNCH = 200;
/** Ticks read after the rocket has come to rest (plus 120). */
const READ = 700;

interface Seam {
  id: string;
  lay: { where: string; p: Vec3 };
  /** Ticks, counted as LAUNCH is, on which a hand holds the rocket's thing. */
  held: number[];
  /** The shop's launch and flight's end, counted the same way (the step whose world is at that tick); -1 if the shop said no launch. */
  since: number;
  until: number;
  /** The drawn rocket's middle on each tick from the launch on, or null on a tick with no model drawn. */
  drawn: Map<number, Vec3 | null>;
  end: { where: string; p: Vec3; holds: string | null };
}

/** One night. `launch` false: no launch (to time the take). `takeGiven`: the tick the left hand's take is given, or null. */
const play = (launch: boolean, takeGiven: number | null): Seam => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let pressAt = -1;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:bottle_rocket");
      if (n === pressAt) inputs.presses.push(usePress({ item: "bottle_rocket", kind: "launch" }));
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) throw new Error("the rocket was not served");
  night.engine.step(120);
  const thing = () => world.things.list.find((t) => t.id === id)!;
  const lay = { where: thing().where, p: [...thing().p] as Vec3 };
  if (launch) pressAt = n + LAUNCH;
  const drawer = buildShopScene(makeStage(), { config } as unknown as Ctx, { createCanvas: () => null });
  const held: number[] = [];
  const drawn = new Map<number, Vec3 | null>();
  let since = -1;
  let until = -1;
  for (let k = 0; k < READ; k++) {
    if (k === takeGiven) hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }]);
    night.engine.step(1);
    const said = shopRocketOf(world);
    if (said && since < 0) {
      // Counted as the shop counts: the world after this step is at tick `world.tick`, the launch on `said.since`.
      since = k - (world.tick - said.since);
      until = since + (said.until - said.since);
    }
    if (world.hands.left.holds === id || world.hands.right.holds === id || (thing().heldBy ?? null) !== null) held.push(k);
    if (said) {
      drawer.draw(world, frame(world.tick), closed, 500);
      const model = drawer.activePropsGroup.children.find((c) => c.visible && c.userData.thingId === id);
      drawn.set(k, model ? middleOfModel(model) : null);
    }
  }
  return { id, lay, held, since, until, drawn, end: { where: thing().where, p: [...thing().p] as Vec3, holds: world.hands.left.holds ?? null } };
};

/**
 * From the launch on: ticks with no model; the greatest distance from where `path` (the same night with no hand)
 * draws the rocket on the same tick; and, from the flight's end on, the greatest move from one tick to the next.
 */
const drawnAgainst = (s: Seam, path: Seam): { undrawn: number; off: { m: number; k: number }; most: { m: number; k: number }; at: Vec3 | null } => {
  let undrawn = 0;
  let off = { m: 0, k: -1 };
  let most = { m: 0, k: -1 };
  let last: Vec3 | null = null;
  // The shop says the launch from the step after the launch's own tick on.
  for (let k = s.since + 1; k < READ; k++) {
    const at = s.drawn.get(k) ?? null;
    const want = path.drawn.get(k) ?? null;
    if (at === null || want === null) {
      undrawn++;
      continue;
    }
    const m = far(at, want);
    if (m > off.m) off = { m, k };
    if (k >= s.until) {
      if (last !== null) {
        const step = far(at, last);
        if (step > most.m) most = { m: step, k };
      }
      last = at;
    }
  }
  return { undrawn, off, most, at: s.drawn.get(s.until) ?? null };
};
const drawnTold = (s: Seam, a: ReturnType<typeof drawnAgainst>): string =>
  `the flight's end at launch + ${s.until - s.since}, the rocket drawn there at ${a.at ? xyz(a.at) : "nowhere"}; from launch + 1 to launch + ${READ - 1 - s.since}: ticks with no rocket drawn ${a.undrawn}; the farthest from where the night with no hand draws it ${(a.off.m * 1000).toFixed(1)} mm${a.off.k >= 0 ? ` (launch + ${a.off.k - s.since})` : ""}; from the flight's end on the greatest move from one tick to the next ${(a.most.m * 1000).toFixed(1)} mm${a.most.k >= 0 ? ` (launch + ${a.most.k - s.since})` : ""}`;

describe("the seam between the launched bottle rocket and a hand (B4028 (2))", () => {
  // How long the left hand's own take needs from its step to its hold, with no launch: the takes below are given
  // that many ticks before the tick they are to close on.
  const plain = play(false, 0);
  const K = plain.held.length ? plain.held[0] : -1;
  const CLOSES = [10, 30, 50] as const;
  const withTake = new Map<number, Seam>();
  const seamAt = (at: number): Seam => {
    let s = withTake.get(at);
    if (!s) {
      s = play(true, LAUNCH + at - K);
      withTake.set(at, s);
    }
    return s;
  };
  let alone: Seam | null = null;
  const noHand = (): Seam => (alone ??= play(true, null));

  it("with no launch, the left hand's own take does hold the rocket on the felt (the takes of these rows are real ones)", () => {
    console.log(`MEASURED the rocket bought alone is served ${plain.lay.where} at ${xyz(plain.lay.p)}; with no launch the left hand's take holds it from ${K} ticks after its step, on ${plain.held.length} of ${READ} ticks`);
    expect(plain.lay.where).toBe("table");
    expect(K).toBeGreaterThan(0);
  });

  it.each(CLOSES)("a take timed to close on the rocket's felt place %i ticks after the launch's press: from the launch to the flight's end no hand holds the rocket's thing", (at) => {
    const s = seamAt(at);
    expect(s.since, "the launch is taken").toBeGreaterThanOrEqual(0);
    const inFlight = s.held.filter((k) => k >= s.since && k <= s.until);
    const told = `the take given ${Math.abs(K - at)} ticks ${K >= at ? "before" : "after"} the launch's press, to close ${at} ticks after it; the flight launch + 0 to launch + ${s.until - s.since}; ticks of the flight on which a hand holds the rocket's thing: ${inFlight.length}${inFlight.length ? ` (launch + ${inFlight[0] - s.since} to launch + ${inFlight[inFlight.length - 1] - s.since})` : ""}; ticks held in all ${s.held.length} of ${READ}; at the end the thing's row ${s.end.where} at ${xyz(s.end.p)}, the left hand holds ${JSON.stringify(s.end.holds)}`;
    console.log(`MEASURED ${told}`);
    expect(inFlight.length, told).toBe(0);
  });

  it("with no hand: from the launch on the rocket is drawn on every tick, and from the flight's end on it moves 0 mm from one tick to the next", () => {
    const s = noHand();
    expect(s.since, "the launch is taken").toBeGreaterThanOrEqual(0);
    const a = drawnAgainst(s, s);
    const told = drawnTold(s, a);
    console.log(`MEASURED ${told}`);
    expect(a.undrawn, told).toBe(0);
    expect(a.most.m, told).toBe(0);
  });

  it.each(CLOSES)("a take timed to close on the rocket's felt place %i ticks after the launch's press: the drawn rocket jumps 0 mm at the flight's end (it is drawn where the night with no hand draws it, and then lies still)", (at) => {
    const s = seamAt(at);
    expect(s.since, "the launch is taken").toBeGreaterThanOrEqual(0);
    const a = drawnAgainst(s, noHand());
    const told = drawnTold(s, a);
    console.log(`MEASURED ${told}`);
    expect(a.undrawn, told).toBe(0);
    expect(a.off.m, told).toBe(0);
    expect(a.most.m, told).toBe(0);
  });

  it("a take given 240 ticks after the launch's press, when the flight is over: no hand holds the rocket's thing, and the drawn rocket moves 0 mm", () => {
    const s = play(true, LAUNCH + 240);
    expect(s.since, "the launch is taken").toBeGreaterThanOrEqual(0);
    const a = drawnAgainst(s, noHand());
    const told = `the take given 240 ticks after the launch's press; ticks on which a hand holds the rocket's thing: ${s.held.length}${s.held.length ? ` (from launch + ${s.held[0] - s.since})` : ""}; ${drawnTold(s, a)}; at the end the thing's row ${s.end.where} at ${xyz(s.end.p)}`;
    console.log(`MEASURED ${told}`);
    expect(s.held.length, told).toBe(0);
    expect(a.undrawn, told).toBe(0);
    expect(a.off.m, told).toBe(0);
    expect(a.most.m, told).toBe(0);
  });
});
