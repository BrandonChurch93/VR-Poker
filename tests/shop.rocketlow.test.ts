// A ROCKET LAUNCHED FROM THE HAND UNDER THE TABLE'S TOP (found Dec 10, 2026 by a scratch night, asked by the
// lead's B6023 (4) as B6028 (3) words it).
//
// The guard of B4028 (1) is on the press's path alone: a press is not taken unless the rocket lies on the felt
// (src/shop/system.ts, handlePress). The hands' own launch is a rocket held in one hand and brought to the lit
// lighter in the other (kit/13-SHOP.md, section 5; src/shop/hears.ts, worksHeard), wherever in the room the two
// hands are, and it goes to the engine with no guard. MEASURED Dec 10: with both hands held beside the seat under
// the table's top the launch is heard there, the flight starts there, and the rocket's solid is under the top over
// the rail on its way up.
//
// The night is the one of tests/shop.rocketseam.test.ts's rows of the launch from the hand (night.later, seed
// 1987; the left hand takes the room's lighter and flicks it, the right takes the bought rocket), with one thing
// more: once the lighter is lit both wrists are led by the same move so that the left is at LOW, and the rocket is
// brought to the flame there. The wrists are scripted: whether a seated player's hands come there is the
// headset's and no row of this machine says it.
//
// The measure and the bar are those of tests/shop.rocketflight.test.ts ("the bottle rocket never goes under the
// table's top"): the table's top is the table's own word (groundAt), the rocket's solid is the rod along its
// middle line less its half thickness, and 1e-6 m is given for the sums alone. No new number is in the bar.
//
// THE SAME FAULT AT THE FLIGHT'S OTHER END (found Dec 10 by more scratch nights). The path comes down to the floor
// ROCKET_FLIGHT.runM along the floor from where it started (src/shop/rocket.ts). Started above the top and far
// enough behind the seat, that place is under the table: the rocket comes down through the top in its last ticks.
// The second row is that start, the left wrist led to BEHIND. A rule that only asks where the launch starts does
// not turn it.
//
// Both rows are fault's rows, written to be seen failing first (the standing ruling).
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { groundAt } from "../src/scenes/table/things";
import { rocketPoseAt, shopRocketOf } from "../src/shop/rocket";

/** Where the left wrist, with the lit lighter, is led: beside the seat, under the table's top. A place of the night's script, not a bar. */
const LOW: Vec3 = [0.4, 0.3, 0.9];
/** Where it is led for the second row: above the table's top, behind the seat (the seat's middle is at z 0.898). A place of the night's script, not a bar. */
const BEHIND: Vec3 = [0.1, 0.95, 1.6];

const xyz = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;
type Q4 = readonly [number, number, number, number];
const turned = (q: Q4, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const cx = y * v[2] - z * v[1];
  const cy = z * v[0] - x * v[2];
  const cz = x * v[1] - y * v[0];
  return [v[0] + 2 * (w * cx + y * cz - z * cy), v[1] + 2 * (w * cy + z * cx - x * cz), v[2] + 2 * (w * cz + x * cy - y * cx)];
};

interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; work: boolean }
interface LowLaunch {
  /** The rocket the right hand took. */
  rocket: string;
  /** With both hands led low, before the rocket is brought to the flame. */
  lit: boolean;
  lighterAt: Vec3;
  rocketAt: Vec3;
  /** The shop's word on the first step it says a launched rocket; saidAt is -1 where it never did. */
  saidAt: number;
  thing: string;
  since: number;
  until: number;
  from: Vec3;
  held: string | null;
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
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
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
  // Both wrists led by the same move, the left to `led`, and held there.
  const lw = world.hands.left.wrist.p;
  const rw = world.hands.right.wrist.p;
  const d: Vec3 = [led[0] - lw[0], led[1] - lw[1], led[2] - lw[2]];
  leads.push({ side: "left", from: n, ticks: 60, hold: 400, to: [...led] as Vec3, work: false });
  leads.push({ side: "right", from: n, ticks: 60, hold: 400, to: [rw[0] + d[0], rw[1] + d[1], rw[2] + d[2]], work: false });
  night.engine.step(100);
  const got: LowLaunch = {
    rocket,
    lit: Boolean(world.shop.lighterLit),
    lighterAt: [...thingOf("lighter").p] as Vec3,
    rocketAt: [...thingOf(rocket).p] as Vec3,
    saidAt: -1,
    thing: "",
    since: -1,
    until: -1,
    from: [0, 0, 0],
    held: null,
    heard: [],
    read: 0,
    under: [],
    least: { m: Infinity, tick: -1, on: "" },
  };
  // The rocket brought to the flame there.
  const flame = thingOf("lighter").p;
  const lay = thingOf(rocket).p;
  const wrist = world.hands.right.wrist.p;
  leads.push({ side: "right", from: n, ticks: 40, hold: 90, to: [wrist[0] + flame[0] - lay[0], wrist[1] + flame[1] - lay[1] + 0.05, wrist[2] + flame[2] - lay[2]], work: false });
  const half = Math.max(...KINDS.bottle_rocket.size) / 2;
  const thick = Math.min(...KINDS.bottle_rocket.size) / 2;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  for (let k = 0; k < 500; k++) {
    night.engine.step(1);
    const said = shopRocketOf(world);
    if (!said) continue;
    if (got.saidAt < 0) {
      got.saidAt = world.tick;
      got.thing = said.thing;
      got.since = said.since;
      got.until = said.until;
      got.from = [...said.from.p] as Vec3;
      got.held = world.hands.right.holds ?? null;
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
  got.heard = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return got;
};

/** The one ask of both rows: the launch is heard where the hands were led, and its flight is never under the table's top. */
const asked = (led: Vec3): void => {
  const g = play(led);
  const top = groundAt(g.from[0], g.from[2]);
  const told = `with the left wrist led to ${xyz(led)}: lit ${g.lit}, the lighter at ${xyz(g.lighterAt)}, the rocket ${g.rocket} at ${xyz(g.rocketAt)}; the shop heard ${g.heard.join(", ") || "nothing"}; the shop first says a launched rocket with the world at tick ${g.saidAt}: the thing ${g.thing || "none"}, since ${g.since}, until ${g.until}, from ${xyz(g.from)} (the top there: ${top.name} at ${top.y.toFixed(3)} m), the right hand holding ${g.held ?? "nothing"}; ticks of the flight read: ${g.read}; ticks with a point of the solid that is over the felt or the rail under the top: ${g.under.length}${g.under.length ? ` (ticks ${g.under[0]} to ${g.under[g.under.length - 1]})` : ""}; the lowest ${g.least.tick < 0 ? "none over the table" : `${(g.least.m * 1000).toFixed(1)} mm on tick ${g.least.tick} over the ${g.least.on}`}`;
  console.log(`MEASURED ${told}`);
  // The launch is heard there and the shop names the held thing: without a launch the row fails, it does not pass empty.
  expect(g.heard.filter((e) => e === "use.bottle_rocket.launch"), told).toEqual(["use.bottle_rocket.launch"]);
  expect(g.thing, told).toBe(g.rocket);
  expect(g.read, told).toBeGreaterThan(0);
  // The rocket comes over the table in its flight: a flight that never does would pass empty.
  expect(g.least.tick, told).toBeGreaterThanOrEqual(0);
  expect(g.under, told).toEqual([]);
};

describe("a bottle rocket held to the lit lighter with both hands beside the seat under the table's top", () => {
  it("a rocket launched from the hand held beside the seat under the table's top: from the launch to the flight's end no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    asked(LOW);
  });
});

describe("a bottle rocket held to the lit lighter with both hands above the table's top behind the seat", () => {
  it("a rocket launched from the hand held above the table's top behind the seat: from the launch to the flight's end no point of the rocket's solid that is over the felt or the rail is under that top", () => {
    asked(BEHIND);
  });
});
