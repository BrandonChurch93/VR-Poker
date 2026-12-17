// TWO ROCKETS IN THE ROOM: WHICH ONE FLIES (found Dec 10, 2026 by a read of the trial of the lead's B6008 (4)).
//
// The hands' own launch is a rocket held in one hand and brought to the lit lighter in the other
// (kit/13-SHOP.md, section 5; src/shop/hears.ts, worksHeard). What the shop hears of it carries no thing's name,
// and the shop says the flight for "the newest one bought tonight", from where that thing is in world.things
// (src/shop/engine.ts; src/shop/system.ts, newestRocket). With one rocket in the room the two are the same thing.
// With two they need not be: MEASURED Dec 10 by a scratch night, the rocket held to the flame stays in the hand and
// the one lying on the felt flies.
//
// The night is the one of tests/shop.rocketseam.test.ts's rows of the launch from the hand (night.later, seed
// 1987; the left hand takes the room's lighter and flicks it, the right takes the bought rocket and its wrist is
// led so that the rocket comes to the flame), with one thing more: a second rocket is bought once the right hand
// holds the first, and the lead to the flame begins when the second has come to rest.
//
// The row is a fault's row, written to be seen failing first (the standing ruling). No number is in its bar.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { shopRocketOf } from "../src/shop/rocket";

const xyz = (p: readonly number[]): string => `(${p.map((v) => v.toFixed(3)).join(", ")})`;

interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; work: boolean }
interface TwoRockets {
  /** The rocket the right hand took and led to the flame, and the one bought after it. */
  first: string;
  second: string;
  /** Where the second lay at rest before the lead to the flame. */
  secondLay: { where: string; p: Vec3 };
  /** The world's tick on the first step the shop says a launched rocket. */
  saidAt: number;
  /** The shop's word on that step. */
  thing: string;
  since: number;
  from: Vec3;
  /** What the right hand held going into that step, and the first rocket's position on it. */
  held: string | null;
  firstAt: Vec3;
  heard: string[];
}

const play = (): TwoRockets => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  let buyAgainAt = -1;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30 || n === buyAgainAt) inputs.presses.push("shop.buy:bottle_rocket");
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
  const rockets = () => world.things.list.filter((t) => t.kind === "bottle_rocket");
  const before = new Set(world.things.list.map((t) => t.id));
  let first: string | null = null;
  for (let i = 0; i < 2400 && first === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) first = t.id;
  }
  if (first === null) throw new Error("the first rocket was not served");
  night.engine.step(120);
  hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
  night.engine.step(150);
  hands.add([{ do: "take", hand: "right", thing: first }]);
  night.engine.step(150);
  if (world.hands.left.holds !== "lighter" || world.hands.right.holds !== first) throw new Error(`the hands hold ${world.hands.left.holds} and ${world.hands.right.holds}`);
  // The second rocket, bought now that the first is in the hand.
  buyAgainAt = n;
  let second: string | null = null;
  for (let i = 0; i < 2400 && second === null; i++) {
    night.engine.step(1);
    const t = rockets().find((x) => x.id !== first && x.where !== "away");
    if (t && t.asleep) second = t.id;
  }
  if (second === null) throw new Error("the second rocket was not served");
  night.engine.step(120);
  if (world.hands.left.holds !== "lighter" || world.hands.right.holds !== first) throw new Error(`with the second rocket at rest the hands hold ${world.hands.left.holds} and ${world.hands.right.holds}`);
  const thingOf = (id: string) => world.things.list.find((t) => t.id === id)!;
  const secondLay = { where: String(thingOf(second).where), p: [...thingOf(second).p] as Vec3 };
  lead = { side: "left", from: n, ticks: 2, hold: 60, to: [...world.hands.left.wrist.p] as Vec3, work: true };
  night.engine.step(80);
  const flame = thingOf("lighter").p;
  const lay = thingOf(first).p;
  const wrist = world.hands.right.wrist.p;
  lead = { side: "right", from: n, ticks: 40, hold: 90, to: [wrist[0] + flame[0] - lay[0], wrist[1] + flame[1] - lay[1] + 0.05, wrist[2] + flame[2] - lay[2]], work: false };
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const got: TwoRockets = { first, second, secondLay, saidAt: -1, thing: "", since: -1, from: [0, 0, 0], held: null, firstAt: [0, 0, 0], heard: [] };
  for (let k = 0; k < 700 && got.saidAt < 0; k++) {
    // The shop clears the hold on this very step (B9158). Read it before stepping.
    const held = world.hands.right.holds;
    night.engine.step(1);
    const said = shopRocketOf(world);
    if (!said) continue;
    got.saidAt = world.tick;
    got.thing = said.thing;
    got.since = said.since;
    got.from = [...said.from.p] as Vec3;
    got.held = held ?? null;
    expect(world.hands.right.holds, "the launch releases the right hand").toBeNull();
    expect(world.hands.more.right.lastHeld).toBe(first);
    expect(world.hands.more.right.letGoAt).toBe(said.since);
    expect(thingOf(first).where).toBe("away");
    expect(thingOf(second).where).toBe(secondLay.where);
    expect(thingOf(second).p).toEqual(secondLay.p);
    got.firstAt = [...thingOf(first).p] as Vec3;
  }
  got.heard = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  return got;
};

describe("two bottle rockets in the room, the first held to the lit lighter in the other hand", () => {
  it("the rocket the shop says launched from the hand is the one the hand held to the flame", () => {
    const g = play();
    const told = `the shop heard ${g.heard.join(", ") || "nothing"}; the first rocket ${g.first}, the second ${g.second} at rest ${g.secondLay.where} at ${xyz(g.secondLay.p)}; the shop first says a launched rocket with the world at tick ${g.saidAt}: the thing ${g.thing || "none"}, since ${g.since}, from ${xyz(g.from)}; going into that step the right hand held ${g.held ?? "nothing"} and at its end the first rocket is at ${xyz(g.firstAt)}`;
    console.log(`MEASURED ${told}`);
    expect(g.heard.filter((e) => e === "use.bottle_rocket.launch"), told).toEqual(["use.bottle_rocket.launch"]);
    expect(g.held, told).toBe(g.first);
    expect(g.thing, told).toBe(g.held);
  });
});
