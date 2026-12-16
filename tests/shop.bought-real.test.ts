// REAL BOUGHT THINGS, HELD AND USED BY THE HANDS, ACROSS A NEW HAND AND TWO AT ONCE (the lead, Dec 16, 2026, 12:03 AM
// MT: "Check real bought and used items, especially held dice/coins, second simultaneous purchase and next-hand
// resets"). A real night (night.later, seed 1987), the cards played by the game's own made-up player (autoplay), the
// things bought by the card's own press, taken and thrown by the hands' own take and toss. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";

const eyesOf = (world: World, man: "Sal" | "Vince" | "Donnie"): Vec3 => world.men[man].head as Vec3;

/** A night played on by the made-up player, with the hands' own script; `presses`: Buy by the step of the source. */
const nightOf = (presses: Record<number, string[]>) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; via: Vec3 } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      for (const p of presses[n] ?? []) inputs.presses.push(p);
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        const a: readonly number[] = u > 0.5 ? lead.via : p;
        const b: readonly number[] = u <= 0.5 ? lead.via : lead.to;
        const f = u <= 0.5 ? u * 2 : (u - 0.5) * 2;
        hand.wrist = { p: [a[0]! + (b[0]! - a[0]!) * f, a[1]! + (b[1]! - a[1]!) * f, a[2]! + (b[2]! - a[2]!) * f], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const events = () => night.set.shop.dispatchedEvents().map((e) => e.event);
  const kinds: string[] = [];
  /** Every price the shop asked the game to take (world.shop.spends), with the tick it stood in the world. */
  const spent: { what: string; stacks: number; to: string; tick: number }[] = [];
  /** Plays `ticks` ticks; the game's happenings are noted by kind and tick. */
  const step = (ticks: number, until?: () => boolean): number => {
    let i = 0;
    for (; i < ticks; i++) {
      night.engine.step(1);
      for (const h of world.game.happenings) if (h.kind === "hand_ended" || h.kind === "deal_started" || h.kind === "deal_done") kinds.push(`${h.kind}@${world.tick}`);
      for (const sp of world.shop.spends) spent.push({ what: sp.what, stacks: sp.stacks, to: sp.to, tick: world.tick });
      if (until?.()) return i + 1;
    }
    return i;
  };
  const served = (before: Set<string>, most = 3000): Thing[] => {
    let got: Thing[] = [];
    step(most, () => {
      got = world.things.list.filter((t) => !before.has(t.id) && t.id.startsWith("bought"));
      return got.length > 0 && got.every((t) => t.asleep);
    });
    return got;
  };
  return { night, world, hands, events, kinds, spent, step, served, leadTo: (side: HandSide, to: Vec3, ticks: number, hold: number, via: Vec3) => (lead = { side, from: n, ticks, hold, to, via }) };
};
const toss = (hand: HandSide, at: Vec3): ScriptStep[] => [{ do: "toss", hand, toward: [at[0], at[2]] }, { do: "rest", hand }];

/** The roll in the left hand is brought down on the rail (the way of tests/shop.by-hands.test.ts, downOnTheRail). */
const crack = (n: ReturnType<typeof nightOf>, id: string): void => {
  const t = n.world.things.list.find((x) => x.id === id)!;
  const wrist = n.world.hands.left.wrist.p;
  const d = Math.hypot(t.p[0], t.p[2]);
  const r = (TABLE.radius + TABLE.feltRadius) / 2;
  const top = TABLE.feltY + TABLE.railRise;
  const dx = (t.p[0] / d) * r - t.p[0];
  const dz = (t.p[2] / d) * r - t.p[2];
  n.leadTo("left", [wrist[0] + dx, wrist[1] + (top - 0.05 - t.p[1]), wrist[2] + dz], 16, 30, [wrist[0] + dx, wrist[1] + (top + 0.25 - t.p[1]), wrist[2] + dz]);
  n.step(2 * 16 + 30 + 60 + 240);
};

/** Plays on until a hand has ended and the next has been dealt; `watch` is read on every tick. The ticks of the two. */
const overTheNextHand = (n: ReturnType<typeof nightOf>, watch: () => void): { ended: number; dealt: number } => {
  const k0 = n.kinds.length;
  const at = (kind: string, from = 0): number => {
    const ks = n.kinds.slice(k0);
    const i = ks.findIndex((k, j) => j >= from && k.startsWith(kind));
    return i < 0 ? -1 : Number(ks[i]!.split("@")[1]);
  };
  n.step(30000, () => {
    watch();
    const ks = n.kinds.slice(k0);
    const e = ks.findIndex((k) => k.startsWith("hand_ended"));
    return e >= 0 && ks.slice(e).some((k) => k.startsWith("deal_done"));
  });
  const ks = n.kinds.slice(k0);
  const e = ks.findIndex((k) => k.startsWith("hand_ended"));
  expect(e, `no hand ended and was dealt again in 30,000 ticks: ${ks.join(" ")}`).toBeGreaterThanOrEqual(0);
  return { ended: at("hand_ended"), dealt: at("deal_done", e) };
};
const bought = (world: World) => world.shop.bought.map((b) => b.item);

describe("a bought thing held over the end of a hand and the next deal is still in the hand, and is used after it", () => {
  it("the pair of dice: bought, taken, held while a hand ends and the next is dealt, then tossed at Donnie: hands.throw.donnie", () => {
    const n = nightOf({ 30: ["shop.buy:dice"] });
    const before = new Set(n.world.things.list.map((t) => t.id));
    const got = n.served(before);
    expect(got.map((t) => `${t.id} ${t.kind}`), "what Sal served for the dice").toEqual(["bought.1 die", "bought.1.2 die"]);
    n.step(120);
    n.hands.add([{ do: "take", hand: "right", thing: "bought.1" }]);
    n.step(300);
    const heldNow = () => n.world.things.list.filter((t) => t.heldBy !== null).map((t) => `${t.id}:${t.heldBy}`).sort();
    expect(heldNow(), "the pair is taken as one into the right hand").toEqual(["bought.1.2:right", "bought.1:right"]);
    let lost = -1;
    const hand = overTheNextHand(n, () => {
      if (lost < 0 && heldNow().length !== 2) lost = n.world.tick;
    });
    console.log(`MEASURED the dice held over a new hand: served tick ${got.length && n.world.shop.bought[0]!.tick}, a hand ended on tick ${hand.ended}, the next was dealt on tick ${hand.dealt}, the hand lost a die on tick ${lost} (-1: never)`);
    expect(lost, `the right hand let a die go on tick ${lost}; the hand ended on ${hand.ended} and was dealt on ${hand.dealt}`).toBe(-1);
    expect(bought(n.world), "world.shop.bought after the next deal").toEqual(["dice"]);
    expect(n.world.shop.orders, "no order waits after the next deal").toEqual([]);
    const e0 = n.events().length;
    n.hands.add(toss("right", eyesOf(n.world, "Donnie")));
    n.step(600);
    const heard = n.events().slice(e0);
    console.log(`MEASURED the dice tossed at Donnie after the new deal: the shop heard ${heard.join(", ") || "nothing"}`);
    expect(heard.filter((e) => e === "hands.throw.donnie").length, `the shop heard: ${heard.join(", ") || "nothing"}`).toBeGreaterThan(0);
    expect(heard.filter((e) => /\.(sal|vince)$/.test(e)), "nothing is heard on another man").toEqual([]);
    expect(n.spent.map((x) => `${x.what} to ${x.to}`), "the dice were paid for once in the whole of it").toEqual(["dice to house"]);
  });

  it("the roll of quarters: cracked on the rail into 9, one held while a hand ends and the next is dealt, the other 8 not taken away, then that one tossed at Donnie: use.quarters.hit.donnie once", () => {
    const n = nightOf({ 30: ["shop.buy:quarters"] });
    const before = new Set(n.world.things.list.map((t) => t.id));
    const got = n.served(before);
    expect(got.map((t) => `${t.id} ${t.kind}`), "what Sal served for the quarters").toEqual(["bought.1 quarters"]);
    n.step(120);
    n.hands.add([{ do: "take", hand: "left", thing: "bought.1" }]);
    n.step(150);
    crack(n, "bought.1");
    const loose = () => n.world.things.list.filter((t) => t.kind === "quarter");
    expect(loose().map((t) => t.id), "the quarters the roll broke into").toEqual(["made.1", ...[2, 3, 4, 5, 6, 7, 8, 9].map((i) => `made.1.${i}`)]);
    expect(n.world.things.list.find((t) => t.id === "bought.1")?.where, "the roll itself is gone from the table").toBe("away");
    n.hands.add([{ do: "rest", hand: "left" }, { do: "take", hand: "right", thing: "made.1" }]);
    n.step(300);
    expect(n.world.hands.right.holds, "one loose quarter is taken into the right hand").toBe("made.1");
    const lay = new Map(loose().map((t) => [t.id, [...t.p] as Vec3]));
    const movedOn = new Map<string, number>();
    let lost = -1;
    let away = -1;
    const hand = overTheNextHand(n, () => {
      if (lost < 0 && n.world.hands.right.holds !== "made.1") lost = n.world.tick;
      for (const t of loose()) {
        if (t.id === "made.1") continue;
        if (away < 0 && t.where !== "table") away = n.world.tick;
        const p = lay.get(t.id)!;
        if (!movedOn.has(t.id) && Math.hypot(t.p[0] - p[0], t.p[1] - p[1], t.p[2] - p[2]) > 0.005) movedOn.set(t.id, n.world.tick);
      }
    });
    const far = loose().filter((t) => t.id !== "made.1").map((t) => Math.hypot(t.p[0] - lay.get(t.id)![0], t.p[2] - lay.get(t.id)![2]) * 1000);
    console.log(
      `MEASURED the quarters over a new hand: a hand ended on tick ${hand.ended}, the next was dealt on tick ${hand.dealt}; the held one left the hand on tick ${lost} (-1: never); of the 8 on the table ${movedOn.size} moved more than 5 mm (first on ticks ${[...movedOn.values()].join(", ") || "none"}), the most ${Math.max(...far).toFixed(0)} mm; none left the table (tick ${away}, -1: never)`,
    );
    expect(lost, `the right hand let the quarter go on tick ${lost}`).toBe(-1);
    expect(away, `a loose quarter was taken off the table on tick ${away} with no man gathering them`).toBe(-1);
    expect(loose().filter((t) => t.id !== "made.1").map((t) => t.where), "the other 8 lie on the table after the next deal").toEqual(Array(8).fill("table"));
    const e0 = n.events().length;
    n.hands.add(toss("right", eyesOf(n.world, "Donnie")));
    const rows: string[] = [];
    for (let i = 0; i < 600; i++) {
      n.step(1);
      for (const h of n.world.things.happened) if (h.id === "made.1") rows.push(`${h.what} on ${h.on}@${n.world.tick}`);
    }
    const heard = n.events().slice(e0);
    console.log(`MEASURED the quarter tossed at Donnie after the new deal: the shop heard ${heard.join(", ") || "nothing"}; the table wrote ${rows.join("; ")}`);
    expect(heard, "the one quarter that struck him is heard once, and nothing else").toEqual(["use.quarters.hit.donnie"]);
    expect(rows[0]?.startsWith("hit on Donnie@"), `the table's first row of the quarter: ${rows[0]}`).toBe(true);
    expect(n.world.things.list.find((t) => t.id === "made.1")?.where, "the quarter that struck him ends on the floor").toBe("floor");
    expect(n.spent.map((x) => `${x.what} to ${x.to}`), "the roll was paid for once in the whole of it").toEqual(["quarters to house"]);
  });
});

describe("two Buys at once: each is its own order, served in the order pressed, paid for once", () => {
  const run = (presses: Record<number, string[]>) => {
    const n = nightOf(presses);
    const before = new Set(n.world.things.list.map((t) => t.id));
    const seen: string[] = [];
    const queued: number[] = [];
    for (let i = 0; i < 6000; i++) {
      n.step(1);
      queued.push((n.night.set.shop.engine() as unknown as { buying: { queue: unknown[] } }).buying.queue.length);
      for (const t of n.world.things.list) if (!before.has(t.id) && t.id.startsWith("bought")) (before.add(t.id), seen.push(`${t.id} ${t.kind}@${n.world.tick}`));
    }
    const says = `presses ${JSON.stringify(presses)}: the most orders the shop held at once ${Math.max(...queued)}; served ${seen.join(" | ") || "nothing"}; events ${n.events().join(",")}; spends ${n.spent.map((x) => `${x.what}:${x.stacks}@${x.tick}`).join(",")}; bought ${bought(n.world).join(",")}`;
    console.log(`MEASURED two at once: ${says}`);
    return { n, seen, queued, says };
  };
  it.each([
    ["on one tick", { 30: ["shop.buy:dice", "shop.buy:quarters"] }],
    ["on two ticks running", { 30: ["shop.buy:dice"], 31: ["shop.buy:quarters"] }],
  ] as [string, Record<number, string[]>][])("dice and quarters pressed %s: both orders wait, the dice come first, then the roll, one price each", (_how, presses) => {
    const { n, seen, queued, says } = run(presses);
    expect(Math.max(...queued), says).toBe(2);
    expect(seen.map((x) => x.split("@")[0]), says).toEqual(["bought.1 die", "bought.1.2 die", "bought.2 quarters"]);
    const tickOf = (x: string) => Number(x.split("@")[1]);
    expect(tickOf(seen[2]!), says).toBeGreaterThan(tickOf(seen[0]!));
    expect(bought(n.world), says).toEqual(["dice", "quarters"]);
    expect(n.spent.map((x) => `${x.what} to ${x.to}`), says).toEqual(["dice to house", "quarters to house"]);
    expect(n.events().filter((e) => e.startsWith("buy.")), says).toEqual(["buy.card", "buy.dice", "buy.quarters"]);
    expect(n.world.shop.orders, says).toEqual([]);
  });
  // ONE PRESS OF ONE NAME IS READ ONCE A TICK (src/shop/system.ts, the set `seen` over the script's, the hands', the
  // card's touch and a gag's presses): the same Buy given twice on one tick is one order. On the next tick it is a
  // second order, and the shop says so (buy.again).
  it("the same Buy twice on one tick is one order, one pair of dice, one price", () => {
    const { n, seen, queued, says } = run({ 30: ["shop.buy:dice", "shop.buy:dice"] });
    expect(Math.max(...queued), says).toBe(1);
    expect(seen.map((x) => x.split("@")[0]), says).toEqual(["bought.1 die", "bought.1.2 die"]);
    expect(bought(n.world), says).toEqual(["dice"]);
    expect(n.spent.map((x) => `${x.what} to ${x.to}`), says).toEqual(["dice to house"]);
    expect(n.events().filter((e) => e.startsWith("buy.")), says).toEqual(["buy.card", "buy.dice"]);
  });
  it("the same Buy on two ticks running is two orders: two pairs of dice, two prices, the second said as bought again (buy.again)", () => {
    const { n, seen, queued, says } = run({ 30: ["shop.buy:dice"], 31: ["shop.buy:dice"] });
    expect(Math.max(...queued), says).toBe(2);
    expect(seen.map((x) => x.split("@")[0]), says).toEqual(["bought.1 die", "bought.1.2 die", "bought.2 die", "bought.2.2 die"]);
    expect(bought(n.world), says).toEqual(["dice", "dice"]);
    expect(n.spent.map((x) => `${x.what} to ${x.to}`), says).toEqual(["dice to house", "dice to house"]);
    expect(n.events().filter((e) => e.startsWith("buy.")), says).toEqual(["buy.card", "buy.dice", "buy.again"]);
    expect(n.world.shop.orders, says).toEqual([]);
  });
});
