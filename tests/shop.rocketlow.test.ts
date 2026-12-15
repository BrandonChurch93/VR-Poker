// A ROCKET HELD TO THE FLAME WHERE ITS FLIGHT WOULD GO UNDER THE TABLE'S TOP (found Dec 10, 2026 by scratch
// nights, asked by the lead's B6023 (4) as B6028 (3) words it; the rule by his B6040 (2), (3)).
//
// The guard of B4028 (1) is on the press's path alone: a press is not taken unless the rocket lies on the felt
// (src/shop/system.ts, handlePress). The hands' own launch is a rocket held in one hand and brought to the lit
// lighter in the other (kit/13-SHOP.md, section 5; src/shop/hears.ts, worksHeard), wherever in the room the two
// hands are. MEASURED Dec 10 on the tree before the rule, the wrists scripted:
// - held beside the seat under the table's top (the left wrist led to LOW), the launch was heard there and the
//   rocket's solid was under the top over the rail on its way up: 35 of 180 ticks, the lowest 532.2 mm under;
// - held above the top far behind the seat (BEHIND), it came down through the table at the flight's other end,
//   since the path comes down ROCKET_FLIGHT.runM along the floor from its start (src/shop/rocket.ts): 23 of 180
//   ticks, the lowest 842.6 mm under;
// - held beside the table at about the rail's height (EDGE), 9 of 180 ticks, the lowest 12.0 mm under the rail's
//   top.
//
// THE RULE (B6040 (2)): the launch is not heard unless the flight it would start stays over the top; a rocket
// that is not let is not remembered as lit. A launch that is not let cannot be asked to be heard, so each row
// says both halves (B6040 (3)): at the made-up pose the rocket, in the flame for a second, is not launched; then
// brought, still in the flame, back toward where the hands were, it launches, and from that launch to the
// flight's end no point of its solid that is over the felt or the rail is under that top. That it launches on
// the way back is what shows it was not remembered as lit.
//
// The night is the one of tests/shop.rocketseam.test.ts's rows of the launch from the hand (night.later, seed
// 1987; the left hand takes the room's lighter and flicks it, the right takes the bought rocket), with this
// more: once the lighter is lit both wrists are led by the same move so that the left is at the row's place; the
// rocket is brought toward the flame there and stopped on the first step it is in the flame (the pose at which
// the launch was heard before the rule) and held so for STAY_TICKS; then both wrists are led back by the same
// move, the rocket still in the flame. The wrists are scripted and the places are made up: whether a seated
// player's hands come there is the headset's and no row of this machine says it.
//
// The measure and the bar are those of tests/shop.rocketflight.test.ts ("the bottle rocket never goes under the
// table's top"): the table's top is the table's own word (groundAt), the rocket's solid is the rod along its
// middle line less its half thickness, and 1e-6 m is given for the sums alone. No new number is in a bar.
//
// All three are fault's rows, written to be seen failing first (the standing ruling).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { groundAt } from "../src/scenes/table/things";
import { FLAME_REACH_M } from "../src/shop/hears";
import { rocketPoseAt, shopRocketOf } from "../src/shop/rocket";

/** Where the left wrist, with the lit lighter, is led: beside the seat, under the table's top. A place of the night's script, not a bar. */
// x 0.3, was 0.4 (the third reader's ask, Dec 15, 2026, 4:58 AM MT): the side table's edge stands between x 0.468
// and 0.471 at z 0.85, and the table's keepOut lifts a held thing whose middle is under it onto its top. With the
// lighter held between thumb and forefinger (91 mm from the wrist in x, was 48) a wrist at 0.4 has it under that
// top. MEASURED by him: green at 0.30 with both holds. No assert is changed.
const LOW: Vec3 = [0.3, 0.3, 0.9];
/** Where it is led for the second row: above the table's top, behind the seat (the seat's middle is at z 0.898). A place of the night's script, not a bar. */
const BEHIND: Vec3 = [0.1, 0.95, 1.6];
/** Where it is led for the third row: beside the table, at about the rail's height (the rail's top is at 0.752 m). A place of the night's script, not a bar. */
const EDGE: Vec3 = [0.6, 0.8, 0.75];
/** How long the rocket is held in the flame at the place before the wrists are led back: one second of the night's clock. The script's, not a bar. */
const STAY_TICKS = config.clock.tickHz;

const xyz = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
type Q4 = readonly [number, number, number, number];
const turned = (q: Q4, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1];
  const cy = z * v[0] - x * v[2];
  const cz = x * v[1] - y * v[0];
  return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
};

/** A wrist led to a place (`to`) or by a move (`by`): there over `ticks`, held for `hold`, and back over `ticks`. */
interface Lead { side: HandSide; from: number; ticks: number; hold: number; to?: Vec3; by?: Vec3; work: boolean }
interface LowLaunch {
  /** The rocket the right hand took. */
  rocket: string;
  /** With both hands led to the place, before the rocket is brought to the flame. */
  lit: boolean;
  lighterAt: Vec3;
  rocketAt: Vec3;
  /** THE STAY: from the first step the rocket is in the flame at the place, STAY_TICKS steps. -1 where it never came into the flame. */
  stayFrom: number;
  stayTo: number;
  /** Where the rocket was on the stay's first and last step. */
  stayAt: [Vec3, Vec3];
  /** The world's ticks of the stay on which: the rocket was not in the flame; the shop said a launched rocket; the right hand did not hold the rocket. */
  notInFlame: number[];
  saidInStay: number[];
  notHeld: number[];
  /** What the shop heard of a launch to the stay's end. */
  heardInStay: string[];
  /** AFTER THE STAY. The shop's word on the first step it says a launched rocket; saidAt is -1 where it never did. */
  saidAt: number;
  thing: string;
  since: number;
  until: number;
  from: Vec3;
  /** Every launch the shop heard, the stay's with them. */
  heard: string[];
  /** The flight: the ticks read, the ticks with a point of the solid under the top, and the lowest. */
  read: number;
  under: number[];
  least: { m: number; tick: number; on: string };
}

const play = (led: Vec3): LowLaunch => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  const leads: Lead[] = [];
  /** The right wrist as the script last gave it. */
  let rightWrist: Vec3 = [0, 0, 0];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:bottle_rocket");
      for (const lead of leads) {
        if (!(n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold)) continue;
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        // The index finger open, closed, open, closed in the first two thirds of the stay: the lighter flicked.
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          if (h < 2 / 3) hand.pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
        }
        const by: Vec3 = lead.to ? [lead.to[0] - p[0], lead.to[1] - p[1], lead.to[2] - p[2]] : lead.by!;
        hand.wrist = { p: [p[0] + by[0] * u, p[1] + by[1] * u, p[2] + by[2] * u], q: hand.wrist.q };
      }
      rightWrist = [...inputs.hands.right.wrist.p] as Vec3;
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let rocket: string | null = null;
  for (let i = 0; i < 2400 && rocket === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) rocket = t.id;
  }
  if (rocket === null) throw new Error("the rocket was not served");
  night.engine.step(120);
  const thingOf = (id: string) => world.things.list.find((t) => t.id === id)!;
  hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
  night.engine.step(150);
  hands.add([{ do: "take", hand: "right", thing: rocket }]);
  night.engine.step(150);
  if (world.hands.left.holds !== "lighter" || world.hands.right.holds !== rocket) throw new Error(`the hands hold ${world.hands.left.holds} and ${world.hands.right.holds}`);
  // The lighter flicked where the hand is.
  leads.push({ side: "left", from: n, ticks: 2, hold: 60, to: [...world.hands.left.wrist.p] as Vec3, work: true });
  night.engine.step(80);
  // Both wrists led by the same move, the left to `led`, and held there to the night's end.
  const lw = world.hands.left.wrist.p;
  const rw = world.hands.right.wrist.p;
  const d: Vec3 = [led[0] - lw[0], led[1] - lw[1], led[2] - lw[2]];
  leads.push({ side: "left", from: n, ticks: 60, hold: 1200, to: [...led] as Vec3, work: false });
  leads.push({ side: "right", from: n, ticks: 60, hold: 1200, to: [rw[0] + d[0], rw[1] + d[1], rw[2] + d[2]], work: false });
  night.engine.step(100);
  const got: LowLaunch = {
    rocket,
    lit: Boolean(world.shop.lighterLit),
    lighterAt: [...thingOf("lighter").p] as Vec3,
    rocketAt: [...thingOf(rocket).p] as Vec3,
    stayFrom: -1,
    stayTo: -1,
    stayAt: [[0, 0, 0], [0, 0, 0]],
    notInFlame: [],
    saidInStay: [],
    notHeld: [],
    heardInStay: [],
    saidAt: -1,
    thing: "",
    since: -1,
    until: -1,
    from: [0, 0, 0],
    heard: [],
    read: 0,
    under: [],
    least: { m: Infinity, tick: -1, on: "" },
  };
  // The rocket brought toward the flame there; stopped, below, on the first step it is in the flame.
  const flame = thingOf("lighter").p;
  const lay = thingOf(rocket).p;
  const wrist = world.hands.right.wrist.p;
  const toFlame: Lead = { side: "right", from: n, ticks: 40, hold: 1200, to: [wrist[0] + flame[0] - lay[0], wrist[1] + flame[1] - lay[1] + 0.05, wrist[2] + flame[2] - lay[2]], work: false };
  leads.push(toFlame);
  const half = Math.max(...KINDS.bottle_rocket.size) / 2;
  const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const launches = (): string[] => night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event).filter((e) => e === "use.bottle_rocket.launch");
  // In the flame as the shop reads it (src/shop/hears.ts, worksHeard): the lighter lit, each hand holding its
  // thing, and the held rocket within FLAME_REACH_M of the held lighter, each where the grip has it.
  const heldPlace = (side: HandSide, t: Thing): Vec3 => (world.hands.more?.[side]?.thing?.p as Vec3 | undefined) ?? t.p;
  const inFlame = (): boolean => {
    if (world.shop.lighterLit !== true || world.hands.left.holds !== "lighter" || world.hands.right.holds !== rocket) return false;
    const a = heldPlace("right", thingOf(rocket));
    const b = heldPlace("left", thingOf("lighter"));
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <= FLAME_REACH_M;
  };
  let stayed = 0;
  let back = false;
  for (let k = 0; k < 900; k++) {
    night.engine.step(1);
    const said = shopRocketOf(world);
    if (!back) {
      // Before the stay: wait for the rocket to come into the flame (or for a launch, which ends the wait).
      if (got.stayFrom < 0 && !inFlame() && !said) continue;
      if (got.stayFrom < 0) {
        got.stayFrom = world.tick;
        got.stayAt[0] = [...thingOf(rocket).p] as Vec3;
        // The right wrist stopped where it is: held there, the rocket in the flame, to the night's end.
        toFlame.to = [...rightWrist] as Vec3;
        toFlame.from = n - toFlame.ticks;
      }
      // The stay.
      stayed++;
      got.stayTo = world.tick;
      got.stayAt[1] = [...thingOf(rocket).p] as Vec3;
      if (said) got.saidInStay.push(world.tick);
      if (world.hands.right.holds !== rocket) got.notHeld.push(world.tick);
      if (!inFlame()) got.notInFlame.push(world.tick);
      if (stayed >= STAY_TICKS) {
        back = true;
        got.heardInStay = launches();
        // Both wrists led back by the same move, the rocket still in the flame.
        const home: Vec3 = [-d[0], -d[1], -d[2]];
        leads.push({ side: "left", from: n, ticks: 60, hold: 1200, by: home, work: false });
        leads.push({ side: "right", from: n, ticks: 60, hold: 1200, by: home, work: false });
      }
    }
    if (!said) continue;
    if (got.saidAt < 0) {
      got.saidAt = world.tick;
      got.thing = said.thing;
      got.since = said.since;
      got.until = said.until;
      got.from = [...said.from.p] as Vec3;
    }
    if (world.tick > said.until) continue;
    got.read++;
    const pose = rocketPoseAt(said, world.tick);
    const axis = turned(pose.q as Q4, [1, 0, 0]);
    let low = Infinity;
    let on = "";
    for (let i = 0; i <= 280; i++) {
      const s = -half + (2 * half * i) / 280;
      const at: Vec3 = [pose.p[0] + axis[0] * s, pose.p[1] + axis[1] * s, pose.p[2] + axis[2] * s];
      const ground = groundAt(at[0], at[2]);
      if (ground.name !== "felt" && ground.name !== "rail") continue;
      if (at[1] - thick - ground.y < low) {
        low = at[1] - thick - ground.y;
        on = ground.name;
      }
    }
    if (low < got.least.m) got.least = { m: low, tick: world.tick, on };
    if (low < -1e-6) got.under.push(world.tick);
  }
  got.heard = launches();
  return got;
};

/** The one ask of all three rows. */
const asked = (led: Vec3): void => {
  const g = play(led);
  const top = groundAt(g.from[0], g.from[2]);
  const span = (list: number[]): string => (list.length ? `${list.length} (ticks ${list[0]} to ${list[list.length - 1]})` : "0");
  const told = `with the left wrist led to ${xyz(led)}: lit ${g.lit}, the lighter at ${xyz(g.lighterAt)}, the rocket ${g.rocket} at ${xyz(g.rocketAt)}; THE STAY, the world at ticks ${g.stayFrom} to ${g.stayTo}, the rocket at ${xyz(g.stayAt[0])} then ${xyz(g.stayAt[1])}: launches heard ${g.heardInStay.length}, ticks the shop says a launched rocket ${span(g.saidInStay)}, ticks the right hand does not hold the rocket ${span(g.notHeld)}, ticks the rocket is not in the flame ${span(g.notInFlame)}; AFTER IT: launches heard in all ${g.heard.length}; the shop first says a launched rocket with the world at tick ${g.saidAt}: the thing ${g.thing || "none"}, since ${g.since}, until ${g.until}, from ${xyz(g.from)} (the top there: ${top.name} at ${top.y.toFixed(3)} m); ticks of the flight read: ${g.read}; ticks with a point of the solid that is over the felt or the rail under the top: ${span(g.under)}; the lowest ${g.least.tick < 0 ? "none over the table" : `${(g.least.m * 1000).toFixed(1)} mm on tick ${g.least.tick} over the ${g.least.on}`}`;
  console.log(`MEASURED ${told}`);
  // THE FIRST HALF. At the made-up pose the rocket is in the flame on every tick of the stay and is not launched.
  expect(g.lit, told).toBe(true);
  expect(g.stayFrom, told).toBeGreaterThanOrEqual(0);
  expect(g.stayTo - g.stayFrom + 1, told).toBe(STAY_TICKS);
  expect(g.heardInStay, told).toEqual([]);
  expect(g.saidInStay, told).toEqual([]);
  expect(g.notHeld, told).toEqual([]);
  expect(g.notInFlame, told).toEqual([]);
  // THE SECOND HALF. Brought back, still in the flame, it launches once (so it was not remembered as lit), after
  // the stay, and the shop names the held thing; its flight is read whole and comes over the table.
  expect(g.heard, told).toEqual(["use.bottle_rocket.launch"]);
  expect(g.since, told).toBeGreaterThanOrEqual(g.stayTo);
  expect(g.thing, told).toBe(g.rocket);
  expect(g.read, told).toBe(g.until - g.since);
  expect(g.least.tick, told).toBeGreaterThanOrEqual(0);
  // And from that launch to the flight's end no point of the rocket's solid over the felt or the rail is under that top.
  expect(g.under, told).toEqual([]);
};

describe("a bottle rocket held to the lit lighter with both hands beside the seat under the table's top", () => {
  it("a rocket held to the flame beside the seat under the table's top is not launched there; brought back in the flame it launches, and from the launch to the flight's end no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    asked(LOW);
  });
});

describe("a bottle rocket held to the lit lighter with both hands above the table's top behind the seat", () => {
  it("a rocket held to the flame above the table's top behind the seat is not launched there; brought back in the flame it launches, and from the launch to the flight's end no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    asked(BEHIND);
  });
});

describe("a bottle rocket held to the lit lighter with both hands beside the table at the rail's height", () => {
  it("a rocket held to the flame beside the table at the rail's height is not launched there; brought back in the flame it launches, and from the launch to the flight's end no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    asked(EDGE);
  });
});
