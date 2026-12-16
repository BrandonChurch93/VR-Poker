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
//      every tick from the launch on, on the shop's path from where the rocket lay at the launch (under 0.05 mm,
//      as the hand's rows below read it), and from the flight's end on it does not move from one tick to the
//      next. Where the reaching hand had not moved the rocket on the felt before the launch, it is also 0 mm
//      from where the same night with no hand draws it. (MEASURED Dec 8, 2026: the take that closes 10 ticks
//      after the press is given 33 ticks before it, and its reach has moved the rocket 18.3 mm on the felt by
//      the launch; the rocket then flies from where it lies, which is not where the night with no hand has it.
//      That move is the hands' and the table's, and the row says its size.)
//   3. After the flight's end the felt holds no unseen rocket: a take given 240 ticks after the press holds nothing, and the
//      drawn rocket does not move.
//   4. The shop's words on the launch's step (B4028 (2), and the table's builder's mail of 3:46 PM): on the first
//      step the shop says the rocket, world.shop.gone names its order and world.shop.usedUp names its thing; on
//      every other step usedUp is absent. `gone` sends away a thing in no hand; `usedUp` beside it lets the table
//      take it from a hand that holds it (src/scenes/table/bought.ts).
// The drawn rocket is read from the shop's own scene (buildShopScene), the model that says the rocket's id.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Ctx, FrameInfo, HandSide, Inputs, InputSource, Stage, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { buildShopScene } from "../src/shop/draw3d";
import { usePress } from "../src/shop/gags";
import type { HouseCardState } from "../src/shop/menu";
import { placeRocketInList, rocketPoseAt, shopRocketOf } from "../src/shop/rocket";
import { drawnThings, MAX_DRAWN_THINGS } from "../src/shop/things";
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
  /** Where the shop's path has the rocket on each of those ticks (rocketPoseAt of the shop's own word). */
  path: Map<number, Vec3>;
  /** Where the shop says the rocket left from, or null with no launch. */
  from: Vec3 | null;
  /** The first step on which the shop says the rocket, counted as LAUNCH is; -1 with none. */
  first: number;
  /** Every step on which world.shop.gone names the rocket or world.shop.usedUp is there at all. */
  words: { k: number; gone: boolean; usedUp: unknown }[];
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
  const path = new Map<number, Vec3>();
  const words: Seam["words"] = [];
  let from: Vec3 | null = null;
  let first = -1;
  let since = -1;
  let until = -1;
  for (let k = 0; k < READ; k++) {
    if (k === takeGiven) hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }]);
    night.engine.step(1);
    const said = shopRocketOf(world);
    const usedUp = (world.shop as unknown as { usedUp?: unknown }).usedUp;
    const gone = Array.isArray(world.shop.gone) && world.shop.gone.includes(id);
    if (gone || usedUp !== undefined) words.push({ k, gone, usedUp: usedUp === undefined ? undefined : JSON.parse(JSON.stringify(usedUp)) });
    if (said && since < 0) {
      // Counted as the shop counts: the world after this step is at tick `world.tick`, the launch on `said.since`.
      since = k - (world.tick - said.since);
      until = since + (said.until - said.since);
      from = [...said.from.p] as Vec3;
      first = k;
    }
    if (world.hands.left.holds === id || world.hands.right.holds === id || (thing().heldBy ?? null) !== null) held.push(k);
    if (said) {
      drawer.draw(world, frame(world.tick), closed, 500);
      const model = drawer.activePropsGroup.children.find((c) => c.visible && c.userData.thingId === id);
      drawn.set(k, model ? middleOfModel(model) : null);
      path.set(k, rocketPoseAt(said, world.tick).p);
    }
  }
  return { id, lay, held, since, until, drawn, path, from, first, words, end: { where: thing().where, p: [...thing().p] as Vec3, holds: world.hands.left.holds ?? null } };
};

/**
 * From the launch on: ticks with no model; the greatest distance from where `path` (the same night with no hand)
 * draws the rocket on the same tick; and, from the flight's end on, the greatest move from one tick to the next.
 */
const drawnAgainst = (s: Seam, path: Seam): { undrawn: number; off: { m: number; k: number }; onPath: { m: number; k: number }; most: { m: number; k: number }; at: Vec3 | null } => {
  let undrawn = 0;
  let off = { m: 0, k: -1 };
  let onPath = { m: 0, k: -1 };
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
    const own = far(at, s.path.get(k) as Vec3);
    if (own > onPath.m) onPath = { m: own, k };
    if (k >= s.until) {
      if (last !== null) {
        const step = far(at, last);
        if (step > most.m) most = { m: step, k };
      }
      last = at;
    }
  }
  return { undrawn, off, onPath, most, at: s.drawn.get(s.until) ?? null };
};
const drawnTold = (s: Seam, a: ReturnType<typeof drawnAgainst>): string =>
  `the flight's end at launch + ${s.until - s.since}, the rocket drawn there at ${a.at ? xyz(a.at) : "nowhere"}; from launch + 1 to launch + ${READ - 1 - s.since}: ticks with no rocket drawn ${a.undrawn}; the farthest from the shop's path ${(a.onPath.m * 1000).toFixed(3)} mm${a.onPath.k >= 0 ? ` (launch + ${a.onPath.k - s.since})` : ""}; the farthest from where the night with no hand draws it ${(a.off.m * 1000).toFixed(1)} mm${a.off.k >= 0 ? ` (launch + ${a.off.k - s.since})` : ""}; from the flight's end on the greatest move from one tick to the next ${(a.most.m * 1000).toFixed(1)} mm${a.most.k >= 0 ? ` (launch + ${a.most.k - s.since})` : ""}`;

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
    expect(a.onPath.m * 1000, told).toBeLessThan(0.05);
    expect(a.most.m, told).toBe(0);
  });

  it.each(CLOSES)("a take timed to close on the rocket's felt place %i ticks after the launch's press: the drawn rocket jumps 0 mm at the flight's end (it is drawn on the shop's path from where it lay at the launch, and then lies still; where the hand had not moved it before the launch, that is where the night with no hand draws it)", (at) => {
    const s = seamAt(at);
    expect(s.since, "the launch is taken").toBeGreaterThanOrEqual(0);
    const a = drawnAgainst(s, noHand());
    // How far the reaching hand had moved the rocket on the felt by the launch (the hands' and the table's move).
    const moved = far(s.from as Vec3, noHand().from as Vec3);
    const told = `${drawnTold(s, a)}; by the launch the hand's reach had moved the rocket ${(moved * 1000).toFixed(1)} mm on the felt from where the night with no hand has it`;
    console.log(`MEASURED ${told}`);
    expect(a.undrawn, told).toBe(0);
    expect(a.onPath.m * 1000, told).toBeLessThan(0.05);
    if (moved === 0) expect(a.off.m, told).toBe(0);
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
    expect(a.onPath.m * 1000, told).toBeLessThan(0.05);
    expect(a.off.m, told).toBe(0);
    expect(a.most.m, told).toBe(0);
  });

  it("the shop's words on the launch's step: on the first step the shop says the rocket, world.shop.gone names its order and world.shop.usedUp names its thing; on every other step usedUp is absent", () => {
    const s = noHand();
    expect(s.first, "the launch is taken").toBeGreaterThanOrEqual(0);
    const told = `the shop first says the rocket on step ${s.first} (launch + ${s.first - s.since}); steps on which world.shop.gone names ${s.id} or world.shop.usedUp is there: ${s.words.map((w) => `step ${w.k}: gone ${w.gone}, usedUp ${JSON.stringify(w.usedUp)}`).join("; ") || "none"}`;
    console.log(`MEASURED ${told}`);
    expect(s.words, told).toEqual([{ k: s.first, gone: true, usedUp: [s.id] }]);
  });
  it("with no launch the shop says no usedUp on any step", () => {
    expect(plain.words.filter((w) => w.usedUp !== undefined), `steps with usedUp: ${JSON.stringify(plain.words)}`).toEqual([]);
  });
});

// THE LAUNCH FROM THE HAND (the lead's B4070 (1), Dec 8, 2026). The hands' own launch is no press: the rocket,
// held in one hand, is brought to the lit lighter in the other (kit/13-SHOP.md, section 5; src/shop/hears.ts).
// It starts from the hand and was never measured. The same seam, from the other side: the hand that held the
// rocket at the launch must hold nothing from the tick the shop says the launch, and the rocket is drawn on the
// shop's path and at its end and nowhere else.
//
// The night is the one of tests/shop.by-hands.test.ts's row ("a thing held to the lit lighter in the other
// hand"): night.later, seed 1987; the left hand takes the room's lighter and flicks it, the right takes the
// bought rocket and its wrist is led so that the rocket comes to the flame, stays 90 ticks and is led back.
interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; work: boolean }
interface FromHand {
  id: string;
  /** The shop's word, in the world's own ticks; -1 if no launch was said. */
  since: number;
  until: number;
  from: Vec3;
  /** Of the ticks after the launch's own to the flight's end: how many, and on how many a hand holds the rocket's thing. */
  flight: number;
  held: number;
  /** Ticks from the launch on with no rocket drawn by the shop's scene. */
  undrawn: number;
  /** Ticks from the launch on with more than one bottle rocket drawn by the shop's scene, and what the first four ticks read. */
  twice: number;
  firstTicks: string[];
  /** The drawn rocket's greatest distance from the shop's path, and the tick after the launch. */
  off: { m: number; k: number };
  /** From the flight's end on: the drawn rocket's greatest move from one tick to the next. */
  most: { m: number; k: number };
  heard: string[];
  /** The world's tick on the first step the shop says the rocket, and every step on which world.shop.gone names the rocket or world.shop.usedUp is there at all. */
  first: number;
  words: { tick: number; gone: boolean; usedUp: unknown }[];
}
const playFromHand = (): FromHand => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:bottle_rocket");
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        // The index finger open, closed, open, closed in the first two thirds of the stay: the lighter flicked.
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          if (h < 2 / 3) hand.pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
        }
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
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
  hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
  night.engine.step(150);
  hands.add([{ do: "take", hand: "right", thing: id }]);
  night.engine.step(150);
  if (world.hands.left.holds !== "lighter" || world.hands.right.holds !== id) throw new Error(`the hands hold ${world.hands.left.holds} and ${world.hands.right.holds}`);
  lead = { side: "left", from: n, ticks: 2, hold: 60, to: [...world.hands.left.wrist.p] as Vec3, work: true };
  night.engine.step(80);
  const flame = world.things.list.find((t) => t.id === "lighter")!.p;
  const lay = thing().p;
  const wrist = world.hands.right.wrist.p;
  lead = { side: "right", from: n, ticks: 40, hold: 90, to: [wrist[0] + flame[0] - lay[0], wrist[1] + flame[1] - lay[1] + 0.05, wrist[2] + flame[2] - lay[2]], work: false };
  const drawer = buildShopScene(makeStage(), { config } as unknown as Ctx, { createCanvas: () => null });
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const got: FromHand = { id, since: -1, until: -1, from: [0, 0, 0], flight: 0, held: 0, undrawn: 0, twice: 0, firstTicks: [], off: { m: 0, k: -1 }, most: { m: 0, k: -1 }, heard: [], first: -1, words: [] };
  let last: Vec3 | null = null;
  for (let k = 0; k < 700; k++) {
    night.engine.step(1);
    const said = shopRocketOf(world);
    const usedUp = (world.shop as unknown as { usedUp?: unknown }).usedUp;
    const gone = Array.isArray(world.shop.gone) && world.shop.gone.includes(id);
    if (gone || usedUp !== undefined) got.words.push({ tick: world.tick, gone, usedUp: usedUp === undefined ? undefined : JSON.parse(JSON.stringify(usedUp)) });
    if (!said) continue;
    if (got.since < 0) {
      got.first = world.tick;
      got.since = said.since;
      got.until = said.until;
      got.from = [...said.from.p] as Vec3;
    }
    const rel = world.tick - said.since;
    if (world.tick <= said.until) {
      got.flight++;
      if (world.hands.left.holds === id || world.hands.right.holds === id || (thing().heldBy ?? null) !== null) got.held++;
    }
    drawer.draw(world, frame(world.tick), closed, 500);
    const model = drawer.activePropsGroup.children.find((c) => c.visible && c.userData.thingId === id);
    const rockets = drawer.activePropsGroup.children.filter((c) => c.visible && c.userData.kind === "bottle_rocket").length;
    if (rockets > 1) got.twice++;
    if (got.firstTicks.length < 4) got.firstTicks.push(`tick ${world.tick} (launch + ${rel}): ${rockets} drawn, the thing ${thing().where}, heldBy ${thing().heldBy ?? "no hand"}, the right hand holds ${world.hands.right.holds ?? "nothing"}`);
    const at = model ? middleOfModel(model) : null;
    if (at === null) {
      got.undrawn++;
      continue;
    }
    const m = far(at, rocketPoseAt(said, world.tick).p);
    if (m > got.off.m) got.off = { m, k: rel };
    if (world.tick >= said.until) {
      if (last !== null) {
        const step = far(at, last);
        if (step > got.most.m) got.most = { m: step, k: rel };
      }
      last = at;
    }
  }
  got.heard = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return got;
};

describe("the bottle rocket launched from the hand, held to the lit lighter in the other (B4070 (1))", () => {
  let memo: FromHand | null = null;
  const got = (): FromHand => (memo ??= playFromHand());
  const told = (g: FromHand): string =>
    `the shop heard ${g.heard.join(", ") || "nothing"}; the launch on tick ${g.since}, the flight's end on ${g.until}, from ${xyz(g.from)}; a hand holds the rocket's thing on ${g.held} of the flight's ${g.flight} ticks; ticks with no rocket drawn ${g.undrawn}; the drawn rocket farthest from the shop's path ${(g.off.m * 1000).toFixed(1)} mm at launch + ${g.off.k}; from the flight's end on its greatest move in one tick ${(g.most.m * 1000).toFixed(1)} mm at launch + ${g.most.k}`;

  it("the launch is heard and said by the shop, from where the hand held the rocket", () => {
    const g = got();
    console.log(`MEASURED the rocket launched from the hand: ${told(g)}`);
    expect(g.heard.filter((e) => e === "use.bottle_rocket.launch"), told(g)).toEqual(["use.bottle_rocket.launch"]);
    expect(g.since, told(g)).toBeGreaterThan(0);
  });

  // MET FROM THE LEAD'S B9158 AND B9184 (carried red as NOT MET under B4216 (3) until then; MEASURED on the joined
  // top Dec 15, 2026: 2 of the flight's 180 ticks, and on lead/gameplay ad36203b Dec 16, 2026: 2 of 180). The shop
  // says `gone` and `usedUp` on the launch's step as before; the table read them on the next step (it steps before
  // the shop) and the hands let go on the one after. Now the shop calls the hands' own let-go and the table's own
  // taking away on the launch's step (src/shop/engine.ts, syncWorld; src/hands/release.ts;
  // src/scenes/table/bought.ts, takeAway). The assertion is as it was carried; only `it.fails` became `it` and the
  // row's name says what it now reads. tests/shop.rocketrelease.test.ts reads the hand and its memory.
  it("from the launch on no hand holds the rocket's thing: the hand and the table let go of it on the launch's own step (B4216 (3), met by B9158)", () => {
    const g = got();
    expect(g.flight, told(g)).toBeGreaterThan(0);
    expect(g.held, told(g)).toBe(0);
  });

  it("the rocket is drawn on the shop's path on every tick from the launch on, and from the flight's end on it moves 0 mm from one tick to the next", () => {
    const g = got();
    expect(g.undrawn, told(g)).toBe(0);
    expect(g.off.m * 1000, told(g)).toBeLessThan(0.05);
    expect(g.most.m * 1000, told(g)).toBeLessThan(0.05);
  });

  // The lead's B4216 (3): on the launch's step and the one after it the table and the hands still say the rocket is
  // held (the red row above, bar 0). What is SEEN on those ticks is this row: the shop draws one rocket, the one
  // that flies, and never the held one beside it.
  it("from the launch on, on no tick are two bottle rockets drawn (the one in the hand and the one that flies)", () => {
    const g = got();
    const said = `ticks from the launch on with more than one bottle rocket drawn by the shop's scene: ${g.twice}; the first four: ${g.firstTicks.join("; ")}`;
    console.log(`MEASURED ${said}`);
    expect(g.firstTicks.length, said).toBe(4);
    expect(g.twice, said).toBe(0);
  });

  it("on the first step the shop says the rocket launched from the hand, world.shop.gone names its order and world.shop.usedUp names its thing; on every other step usedUp is absent", () => {
    const g = got();
    const said = `the shop first says the rocket with the world at tick ${g.first}; steps on which world.shop.gone names ${g.id} or world.shop.usedUp is there: ${g.words.map((w) => `tick ${w.tick}: gone ${w.gone}, usedUp ${JSON.stringify(w.usedUp)}`).join("; ") || "none"}`;
    console.log(`MEASURED ${said}`);
    expect(g.words, said).toEqual([{ tick: g.first, gone: true, usedUp: [g.id] }]);
  });
});

// THE CAP ON WHAT THE SHOP DRAWS HOLDS WITH THE LAUNCHED ROCKET IN THE LIST. Since the seam's mend the rocket's row
// is away and the drawer puts the rocket into its list from the shop's word (placeRocketInList). The list the
// drawer draws is never longer than MAX_DRAWN_THINGS (src/shop/things.ts), and the rocket is in it.
describe("the drawer's list with the launched rocket put into it (B4028 (2))", () => {
  it("with as many bought things in the room as the shop draws at the most and the rocket's row away, the list is not longer than MAX_DRAWN_THINGS and the rocket is in it on its path", () => {
    const row = (i: number, kind: string, where: string): Thing => ({ id: `bought.${i}`, kind, p: [0.01 * i, 0.9, 0], q: [0, 0, 0, 1], v: [0, 0, 0], heldBy: null, asleep: true, where, data: { bought: `bought.${i}` } }) as unknown as Thing;
    const all: Thing[] = [row(1, "bottle_rocket", "away")];
    for (let i = 2; i <= MAX_DRAWN_THINGS + 1; i++) all.push(row(i, "ball", "felt"));
    const rocket = { thing: "bought.1", since: 100, until: 100 + 3 * config.clock.tickHz, from: { p: [0.2, 0.9, 0.14] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] } };
    const tick = 130;
    const list = drawnThings(all);
    const before = list.length;
    const put = placeRocketInList(list, rocket, tick, all);
    const at = list.find((t) => t.id === "bought.1");
    const pose = rocketPoseAt(rocket, tick);
    const told = `the room has ${all.length - 1} bought things and the rocket's row away; the list before the rocket ${before}, after ${list.length}, against MAX_DRAWN_THINGS ${MAX_DRAWN_THINGS}; the rocket put in: ${put}; in the list: ${at ? "yes" : "no"}`;
    console.log(`MEASURED ${told}`);
    expect(before, told).toBe(MAX_DRAWN_THINGS);
    expect(put, told).toBe(true);
    expect(at, told).toBeTruthy();
    expect(Math.hypot(at!.p[0] - pose.p[0], at!.p[1] - pose.p[1], at!.p[2] - pose.p[2]) * 1000, told).toBeLessThan(0.05);
    expect(list.length, told).toBeLessThanOrEqual(MAX_DRAWN_THINGS);
  });
});
