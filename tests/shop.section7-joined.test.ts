// SECTION 7, JOINED, ON THE REAL PIECES (the lead's B9180, Dec 16, 2026, 1:51 PM MT: "real, integrated shop shenanigans
// and recovery (section 7) alongside a hand through payout and next deal. Assert the real protected pieces, not bare
// game fields. Reuse or extend tests that exist.").
//
// kit/13-SHOP.md, section 7: "The things in shop.alwaysComeBack are never lost. When one leaves the table or the
// player's reach, a man hands or tosses it back within shop.returnSeconds ... Cards return to the hand or the deck they
// belong to. ... After anything in this file, the room is playable".
//
// WHAT WAS THERE BEFORE (read Dec 16, 2026, on ad36203b5): tests/shop.wiring.test.ts ("returns alwaysComeBack items
// cleanly while keeping hand and pot intact") and tests/shop.comeback.test.ts (the gauntlet) hand the shop engine's own
// list ids by `displaceObject` and read `world.game.view`; no thing of `world.things.list` is moved by either.
// tests/table.jolt.test.ts moves real stacks in a made world with no game; tests/shop.jolt.test.ts reads the shop's row
// in a real night and no thing. tests/shop.bought-real.test.ts plays a real night over a hand's end and the next deal
// with a bought thing in the hand. This file is the harness of that last one (night.later, seed 1987, the cards played
// by the game's own made-up player, the things bought by the card's own press, taken and thrown by the hands' own
// take, put and toss) with the gags of the first four done to the pieces themselves, in a hand that is being played,
// and the hand then played to its payout and the next deal.
//
// EVERY PIECE READ HERE IS A THING OF world.things.list: its id, kind, owner, where, data.spot and place. The game's
// view is read only to hold that the pieces and the game still agree.
//
// THE CLOCK OF A RETURN: `comeBack` (src/scenes/table/queries.ts) says "came_back" with the man who took it and lands
// it shop.returnSeconds after that row. The rows below hold that bar, from the man's taking it, and print the ticks
// from the bang or the let-go as MEASURED beside it: those are longer by the thing's own fall.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld } from "../src/core/world";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import type { GameEvent, SeatName } from "../src/game/events";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { clamp01, lerp3, qSlerp } from "../src/hands/math";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { alwaysComesBack, bringBackStrays, homeOf } from "../src/scenes/table/queries";
import { insideReach } from "../src/scenes/table/layout";
import { setPictureT } from "../src/scenes/table/setup";
import { stepPaths } from "../src/scenes/table/cards";
import { usePress } from "../src/shop/gags";

const SEATS: readonly SeatName[] = ["Donnie", "You", "Vince", "Sal"];
const MEN = ["Sal", "Vince", "Donnie"] as const;
const RETURN_TICKS = Math.round(config.shop.returnSeconds * config.clock.tickHz);
const mm = (m: number): string => (m * 1000).toFixed(1);
const flat = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

interface TableRow { tick: number; what: string; id: string; on: string | null }

/** The game's player plays the hand; an optional shop press is sent on step 30. */
const nightOf = (buy?: string, pose?: (inputs: Inputs, w: Readonly<World>) => void) => {
  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const once: string[] = [];
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (buy && n === 30) inputs.presses.push(buy);
      pose?.(inputs, w);
      inputs.presses.push(...once.splice(0, once.length));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const said: GameEvent[] = [];
  const rows: TableRow[] = [];
  const jolts: { tick: number; p: Vec3; reachM: number; mps: number }[] = [];
  /** Every tick on which the pot's dollars or the player's five cards changed in the game's view, with what the game said on it. */
  const potChanges: { tick: number; from: number; to: number; with: string[] }[] = [];
  const cardChanges: { tick: number; from: string; to: string; with: string[] }[] = [];
  const cardsOfView = (): string => (world.game.view?.seats.You.cards ?? []).map((c) => `${c.rank}${c.suit}`).join(" ");
  let pot = world.game.view?.potDollars ?? 0;
  let cards = cardsOfView();
  const step = (ticks: number, until?: () => boolean): boolean => {
    for (let i = 0; i < ticks; i++) {
      night.engine.step(1);
      const kinds = world.game.happenings.map((h) => h.kind);
      for (const h of world.game.happenings) said.push(h);
      for (const h of world.things.happened) rows.push({ tick: world.tick, what: h.what, id: h.id, on: h.on ?? null });
      for (const j of world.shop.jolt ?? []) jolts.push({ tick: world.tick, p: [...j.p] as Vec3, reachM: j.reachM, mps: j.mps });
      const potNow = world.game.view?.potDollars ?? 0;
      if (potNow !== pot) potChanges.push({ tick: world.tick, from: pot, to: potNow, with: kinds });
      pot = potNow;
      const cardsNow = cardsOfView();
      if (cardsNow !== cards) cardChanges.push({ tick: world.tick, from: cards, to: cardsNow, with: kinds });
      cards = cardsNow;
      if (until?.()) return true;
    }
    return false;
  };
  const thing = (id: string): Thing => world.things.list.find((t) => t.id === id)!;
  const events = () => night.set.shop.dispatchedEvents().map((e) => e.event);
  return { night, world, hands, step, thing, events, said, rows, jolts, potChanges, cardChanges, cardsOfView, press: (p: string) => void once.push(p) };
};
type Night = ReturnType<typeof nightOf>;

const myCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.owner === "You");
const restingInTheRow = (world: World): Thing[] => myCards(world).filter((t) => t.where === "table" && t.asleep && t.data.spot === "row" && t.data.path !== true);

/** Plays until the first hand lies dealt, nothing bet yet: the player's five real cards at rest in his row, the antes in the pot. */
const toTheDealtHand = (n: Night): void => {
  const there = n.step(20_000, () => n.world.game.view?.stage === "before_draw" && (n.world.game.view?.potDollars ?? 0) > 0 && restingInTheRow(n.world).length === 5);
  expect(there, "no hand lay dealt with the player's five cards at rest in 20,000 ticks").toBe(true);
};

/** What Sal served for the press: the one new thing, at rest on the table. */
const servedOf = (n: Night, kind: string): Thing => {
  const got = n.world.things.list.filter((t) => t.id.startsWith("bought"));
  expect(got.map((t) => `${t.kind} ${t.where} ${t.asleep ? "at rest" : "moving"}`), "what Sal served").toEqual([`${kind} table at rest`]);
  return got[0]!;
};

/**
 * THE PIECES AND THE GAME AGREE: each seat's real stacks and rolls in its pile are worth what the game says the seat
 * has, the pot's real pieces what the game says the pot holds, and the player's real cards are the cards the game says
 * he holds (none once he has folded). Nothing of shop.alwaysComeBack is on the floor, away or in a hand of the player's.
 */
const piecesAgree = (n: Night, when: string): void => {
  const { world } = n;
  const view = world.game.view!;
  const real = Object.fromEntries(SEATS.map((s) => [s, worthOf(moneyOf(world.things, s))]));
  const game = Object.fromEntries(SEATS.map((s) => [s, view.seats[s].stacks]));
  expect(real, `${when}: the stacks each seat's real pile is worth, against the game's`).toEqual(game);
  expect(worthOf(potOf(world.things)), `${when}: the stacks the pot's real pieces are worth, against the game's`).toBe(view.potStacks);
  const mine = myCards(world).map((t) => `${t.data.rank}${t.data.suit}`).sort();
  // A folded hand's real cards are the discards' (no owner); the game's view names them until the hand ends.
  expect(mine, `${when}: the player's real cards, against the game's${view.seats.You.folded ? " (he has folded: none are his)" : ""}`).toEqual(view.seats.You.folded ? [] : view.seats.You.cards.map((c) => `${c.rank}${c.suit}`).sort());
  const lost = world.things.list.filter((t) => alwaysComesBack(t) && t.data.spot !== "gone" && (t.where === "floor" || t.where === "away" || t.where === "hand"));
  expect(lost.map((t) => `${t.id} ${t.where}`), `${when}: things of shop.alwaysComeBack on the floor, away or in the player's hand`).toEqual([]);
};

/** The keys, the house card and the ranking card lie at rest on their own places (data.homeX, data.homeZ). */
const ownPlacesHeld = (n: Night, when: string): void => {
  for (const id of ["keys", "house_card", "ranking_card"]) {
    const t = n.thing(id);
    const home = homeOf(n.world.things, t)!;
    expect(`${t.where} ${t.asleep ? "at rest" : "moving"} ${t.owner}`, `${when}: ${id}`).toBe("table at rest You");
    expect(flat(t.p, [home.at[0], 0, home.at[1]]), `${when}: ${id} lies ${mm(flat(t.p, [home.at[0], 0, home.at[1]]))} mm from its own place`).toBeLessThanOrEqual(0.001);
  }
};

/**
 * Plays the hand on to its payout and the next deal, and holds on the real pieces that the room was playable:
 * the game said pot_ended, pot_pushed, hand_ended, deal_started and deal_done in that order; at the hand's end the
 * four seats' money is the night's less what was paid to the house; after the deal every seat holds five real cards,
 * no card twice, the player's five at rest in his row, and the pieces and the game agree.
 */
const toPayoutAndTheNextDeal = (n: Night, paidToTheHouse: number, startDollars: number): void => {
  const { world } = n;
  const from = n.said.length;
  const hand = world.game.view!.handNumber;
  const dealt = n.step(40_000, () => n.said.slice(from).some((h) => h.kind === "deal_done"));
  const order = n.said.slice(from).filter((h) => ["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"].includes(h.kind)).map((h) => h.kind);
  expect(dealt, `the next hand was not dealt in 40,000 ticks; the game said: ${order.join(", ") || "nothing"}`).toBe(true);
  expect(order, "the hand's end and the next deal, as the game said them").toEqual(["pot_ended", "pot_pushed", "hand_ended", "deal_started", "deal_done"]);
  const ended = n.said.slice(from).find((h) => h.kind === "hand_ended") as Extract<GameEvent, { kind: "hand_ended" }>;
  const after = SEATS.reduce((sum, s) => sum + ended.dollarsAfter[s], 0);
  expect(after, `the four seats' dollars at the hand's end (${SEATS.map((s) => `${s} ${ended.dollarsAfter[s]}`).join(", ")}): the night's ${startDollars} less ${paidToTheHouse} paid to the house`).toBe(startDollars - paidToTheHouse);
  expect(world.game.view!.handNumber, "the hand being played after the deal").toBe(hand + 1);
  // The deal's last card comes to rest.
  const lying = n.step(1200, () => restingInTheRow(world).length === 5);
  expect(lying, "the player's five new cards did not come to rest in his row in 1,200 ticks after the deal").toBe(true);
  const held = world.things.list.filter((t) => t.kind === "card" && t.owner !== null);
  expect(Object.fromEntries(SEATS.map((s) => [s, held.filter((t) => t.owner === s).length])), "real cards each seat holds after the next deal").toEqual({ Donnie: 5, You: 5, Vince: 5, Sal: 5 });
  expect(new Set(held.map((t) => `${t.data.rank}${t.data.suit}`)).size, "different cards among the 20 dealt").toBe(20);
  for (const t of myCards(world)) {
    const home = homeOf(world.things, t)!;
    expect(flat(t.p, [home.at[0], 0, home.at[1]]), `${t.id} of the new hand lies ${mm(flat(t.p, [home.at[0], 0, home.at[1]]))} mm from its place in the row`).toBeLessThanOrEqual(0.001);
    expect(t.data.faceUp, `${t.id} of the new hand lies face up`).toBe(false);
  }
  piecesAgree(n, "after the next deal");
  ownPlacesHeld(n, "after the next deal");
  const shop = n.night.set.shop.engine();
  expect(MEN.filter((m) => shop.recovery.men[m].injured), "men the shop holds as injured").toEqual([]);
  console.log(`MEASURED the hand played out: hand ${hand} ended on tick ${ended.tick} with ${SEATS.map((s) => `${s} $${ended.dollarsAfter[s]}`).join(", ")}; hand ${hand + 1} lay dealt on tick ${world.tick}`);
};

/** In the ticks `from`..`to` the game's view of the player's cards changed only on a tick the game said his draw (cards_swapped), and the pot only on a tick the game said a move. */
const gameUntouched = (n: Night, from: number, to: number, what: string): void => {
  expect(n.cardChanges.filter((c) => c.tick >= from && c.tick <= to && !c.with.includes("cards_swapped")).map((c) => `tick ${c.tick}: ${c.from} to ${c.to} with ${c.with.join(", ") || "nothing said"}`), `${what}: changes of the player's cards in the game's view with no draw said by the game`).toEqual([]);
  expect(n.potChanges.filter((c) => c.tick >= from && c.tick <= to && !c.with.includes("move")).map((c) => `tick ${c.tick}: $${c.from} to $${c.to} with ${c.with.join(", ") || "nothing said"}`), `${what}: changes of the pot with no move said by the game`).toEqual([]);
};

describe("the string of firecrackers lit beside the player's own cards and money in a hand that is being played (kit/13-SHOP.md, section 5: \"Cards and money near it jump\"; section 7)", () => {
  it("bought by the card's press, laid by the right hand between his row and his pile, lit: his real cards, stacks and roll jump, each is handed back by a man to its own place inside shop.returnSeconds of his taking it, the game's cards and pot are as they were, and the hand is played to its payout and the next deal", () => {
    const n = nightOf("shop.buy:firecrackers");
    const { world } = n;
    const startDollars = SEATS.reduce((sum, s) => sum + (world.game.view?.seats[s].dollars ?? 0), 0);
    toTheDealtHand(n);
    const string = servedOf(n, "firecrackers");
    const price = (n.said.find((h) => h.kind === "money_spent") as Extract<GameEvent, { kind: "money_spent" }>).dollars;
    piecesAgree(n, "before the string is lit");
    ownPlacesHeld(n, "before the string is lit");

    // The right hand lays the string between the row (z 0.418) and the pile.
    n.hands.add([{ do: "take", hand: "right", thing: string.id }, { do: "put", hand: "right", at: [-0.12, 0.36] }, { do: "rest", hand: "right" }]);
    n.step(420);
    expect(`${string.where} ${string.asleep ? "at rest" : "moving"} held by ${string.heldBy}`, "the string after the hand laid it").toBe("table at rest held by null");
    expect(world.hands.right.holds, "the right hand after it laid the string").toBeNull();

    const before = new Map(world.things.list.map((t) => [t.id, { p: [...t.p] as Vec3, owner: t.owner, spot: t.data.spot, kind: t.kind }]));
    const cardsBefore = n.cardsOfView();
    const potBefore = world.game.view!.potDollars;
    const potWorthBefore = worthOf(potOf(world.things));
    const mineBefore = worthOf(moneyOf(world.things, "You"));
    const putInBefore = world.game.view!.seats.You.putInThisHandStacks;
    const within = [...before].filter(([id, b]) => id !== string.id && flat(b.p, string.p) < 0.25).map(([id]) => id);
    const eventsBefore = n.events().length;
    const litFrom = world.tick;
    n.press(usePress({ item: "firecrackers", kind: "light_string" }));

    const most = new Map<string, number>();
    const homeOn = new Map<string, number>();
    for (let i = 0; i < RETURN_TICKS + 240; i++) {
      n.step(1);
      for (const t of world.things.list) {
        const b = before.get(t.id);
        if (!b) continue;
        const d = far(t.p, b.p);
        if (d > (most.get(t.id) ?? 0)) most.set(t.id, d);
        // The first tick it lies at rest at its place again after its jump (kept: the game may bet it after that).
        if ((most.get(t.id) ?? 0) > 0.05 && !homeOn.has(t.id) && d <= 0.005 && t.asleep && t.where === "table") homeOn.set(t.id, world.tick);
      }
    }
    const lit = n.events().slice(eventsBefore);
    expect(lit, "what the shop gave for the lighting").toEqual(["use.firecrackers.string"]);
    expect(n.jolts.length, `rows of world.shop.jolt in the whole of it: ${JSON.stringify(n.jolts)}`).toBe(1);
    const bang = n.jolts[0]!;
    expect(bang.tick - litFrom, "ticks from the press to the bang").toBeLessThanOrEqual(2);
    expect(far(bang.p, string.p), "the bang is where the string lies").toBeLessThanOrEqual(0.001);

    // WHAT JUMPED: the player's own row cards and pile money within the string's reach, each by more than 5 cm.
    const jumped = [...most].filter(([, d]) => d > 0.05).map(([id]) => id);
    const mine = jumped.filter((id) => before.get(id)!.owner === "You" && (before.get(id)!.spot === "row" || before.get(id)!.spot === "pile"));
    const cards = mine.filter((id) => before.get(id)!.kind === "card");
    const stacks = mine.filter((id) => before.get(id)!.kind === "stack");
    const rolls = mine.filter((id) => before.get(id)!.kind === "roll");
    const others = jumped.filter((id) => !mine.includes(id) && world.things.list.find((t) => t.id === id)?.where !== "man");
    console.log(
      `MEASURED the string lit at (${bang.p.map((x) => x.toFixed(3)).join(", ")}) on tick ${bang.tick}, the hand at ${world.game.view!.stage}: ${within.length} things lay within 0.25 m; ${cards.length} of the player's row cards, ${stacks.length} of his stacks and ${rolls.length} roll jumped more than 50 mm (the most ${mm(Math.max(...mine.map((id) => most.get(id)!)))} mm); other things that moved more than 50 mm: ${others.map((id) => `${id} (${before.get(id)!.kind}, owner ${before.get(id)!.owner}, spot ${String(before.get(id)!.spot)}) ${mm(most.get(id)!)} mm, now ${mm(far(n.thing(id).p, before.get(id)!.p))} mm off, where ${n.thing(id).where}`).join("; ") || "none"}`,
    );
    expect(cards.length, "the player's row cards that jumped").toBeGreaterThanOrEqual(4);
    expect(stacks.length, "the player's stacks that jumped").toBeGreaterThanOrEqual(5);
    expect(rolls, "the player's roll jumped").toEqual(["roll.You.0"]);
    // The house card is not thrown about by a bang (src/scenes/table/bought.ts, stepJolts).
    expect(within, "the house card lay within the string's reach").toContain("house_card");
    expect(most.get("house_card") ?? 0, "the house card moved").toBeLessThanOrEqual(0.001);

    // EACH IS HANDED BACK: one came_back row naming a man, and it lies at its own place again within shop.returnSeconds of that row.
    const late: string[] = [];
    let longest = 0;
    // What the player bet himself after the bang is the pot's by then (the game's own move): counted, not held to the pile.
    const betSince = world.game.view!.seats.You.putInThisHandStacks - putInBefore;
    const inThePot = mine.filter((id) => n.thing(id).data.spot === "pot");
    expect(inThePot.length, `the jumped stacks that are the pot's now (${inThePot.join(", ") || "none"}), against the stacks the game says he bet since`).toBe(betSince);
    for (const id of mine) {
      const t = n.thing(id);
      const b = before.get(id)!;
      const back = n.rows.filter((r) => r.id === id && r.what === "came_back" && r.tick > bang.tick);
      expect(back.map((r) => r.on), `${id}: the men who handed it back`).toHaveLength(1);
      expect(MEN as readonly string[], `${id}: handed back by`).toContain(back[0]!.on);
      const home = homeOn.get(id);
      expect(home, `${id} never lay at rest within 5 mm of its place again; it is ${mm(far(t.p, b.p))} mm off, where ${t.where}`).toBeDefined();
      if (home! - back[0]!.tick > RETURN_TICKS) late.push(`${id}: ${home! - back[0]!.tick} ticks after ${back[0]!.on} took it`);
      longest = Math.max(longest, home! - bang.tick);
      if (inThePot.includes(id)) continue;
      expect(`${t.owner} ${String(t.data.spot)} ${t.where} ${t.asleep ? "at rest" : "moving"}`, `${id} after it came back`).toBe(`You ${b.kind === "card" ? "row" : "pile"} table at rest`);
      expect(far(t.p, b.p), `${id} lies ${mm(far(t.p, b.p))} mm from where it lay`).toBeLessThanOrEqual(0.005);
      if (b.kind === "card") {
        expect(far(t.p, b.p), `${id} lies ${mm(far(t.p, b.p))} mm from its place in the row`).toBeLessThanOrEqual(0.001);
        expect(t.data.faceUp, `${id} came back face up`).toBe(false);
      }
    }
    expect(late, `things back later than shop.returnSeconds (${RETURN_TICKS} ticks) after the man took them`).toEqual([]);
    console.log(`MEASURED the ${mine.length} jumped things of the player's all lay at their places again; the last ${longest} ticks (${(longest / config.clock.tickHz).toFixed(2)} s) after the bang; shop.returnSeconds is ${config.shop.returnSeconds} s, counted by the table from the man's taking each (its came_back row)`);

    // THE GAME IS AS IT WAS: his cards, the pot, his money; and the pieces agree with it.
    gameUntouched(n, litFrom, world.tick, "from the lighting until all were back");
    expect(n.cardsOfView(), "the player's cards in the game's view").toBe(cardsBefore);
    expect(worthOf(moneyOf(world.things, "You")), `the stacks the player's real pile is worth: ${mineBefore} before, less the ${betSince} he bet since`).toBe(mineBefore - betSince);
    expect(worthOf(potOf(world.things)) - potWorthBefore, "stacks the pot's real pieces gained, against the game's").toBe((world.game.view!.potDollars - potBefore) / config.game.stackValue);
    piecesAgree(n, "after the string");
    ownPlacesHeld(n, "after the string");

    toPayoutAndTheNextDeal(n, price, startDollars);
  });
});

describe("ordinary gags of the room by the hands in a hand that is being played: a bought ball at a man, and the player's own keys, ranking card, house card, a stack of his pile and a stack of the pot thrown off the table (kit/13-SHOP.md, sections 5, 6 and 7)", () => {
  type Side = "left" | "right";
  const off = (side: Side): [number, number] => (side === "left" ? [-1.4, 1.1] : [1.4, 1.1]);
  const tossOff = (hand: Side, thing: string): ScriptStep[] => [{ do: "take", hand, thing }, { do: "toss", hand, toward: off(hand) }, { do: "rest", hand }];
  const topOf = (list: Thing[]): Thing => list.filter((t) => t.kind === "stack" && t.where === "table" && t.asleep && t.data.path !== true).reduce((a, b) => (b.p[1] > a.p[1] ? b : a));

  /** The night with the ball bought, the first hand dealt, and the ball tossed at Donnie's head by the right hand. */
  const ballAtDonnie = () => {
    const n = nightOf("shop.buy:ball");
    const { world } = n;
    const startDollars = SEATS.reduce((sum, s) => sum + (world.game.view?.seats[s].dollars ?? 0), 0);
    toTheDealtHand(n);
    const ball = servedOf(n, "ball");
    const price = (n.said.find((h) => h.kind === "money_spent") as Extract<GameEvent, { kind: "money_spent" }>).dollars;
    piecesAgree(n, "before the gags");
    ownPlacesHeld(n, "before the gags");
    const from = world.tick;
    const mineBefore = worthOf(moneyOf(world.things, "You"));
    const putInBefore = world.game.view!.seats.You.putInThisHandStacks;
    const eventsBefore = n.events().length;
    const eyes = world.men.Donnie.head as Vec3;
    // The empty hand used to tip the whiskey on the way back from this throw.
    // The rolling bottle then occupied the keys' home before the next throw.
    const bottle = n.thing("whiskey_bottle");
    const uprightAt = [...bottle.p] as Vec3;
    n.hands.add([{ do: "take", hand: "right", thing: ball.id }, { do: "toss", hand: "right", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "right" }]);
    const disturbed = n.step(420, () => !bottle.asleep || bottle.where !== "table" || bottle.data.tip === true || far(bottle.p, uprightAt) > 0.001);
    expect(disturbed, `whiskey disturbed during the ball throw or return on tick ${world.tick}`).toBe(false);
    expect(n.hands.idle()).toBe(true);
    const onAMan = n.events().slice(eventsBefore).filter((e) => e.startsWith("use.") || e.startsWith("hands."));
    return { n, world, ball, price, startDollars, from, mineBefore, putInBefore, onAMan };
  };

  /**
   * One thing taken by a hand and tossed off the table, played until it has lain at rest within 5 mm of its own
   * place for `settle` ticks (or 300 ticks and twice shop.returnSeconds have gone). By the thing's own word
   * (heldBy): the house card in a hand is not named by world.hands[hand].holds.
   */
  const thrownOff = (n: Night, name: string, hand: Side, t: Thing, settle: number) => {
    const { world } = n;
    const id = t.id;
    const was = [...t.p] as Vec3;
    const whose = `${t.owner} ${String(t.data.spot)}`;
    const home = homeOf(world.things, t)!;
    const place: Vec3 = [home.at[0], 0, home.at[1]];
    const rowsFrom = n.rows.length;
    const stage = world.game.view!.stage;
    const steps = tossOff(hand, id);
    n.hands.add(t.heldBy === hand ? steps.slice(1) : steps);
    let held = 0;
    let letGo = -1;
    let furthest = 0;
    let back = -1;
    for (let i = 0; i < 300 + 2 * RETURN_TICKS && !(back >= 0 && world.tick - back >= settle); i++) {
      n.step(1);
      if (t.heldBy === hand) held++;
      else if (held > 0 && letGo < 0) letGo = world.tick;
      if (letGo < 0) continue;
      furthest = Math.max(furthest, flat(t.p, place));
      const there = t.where === "table" && t.asleep && t.heldBy === null && flat(t.p, place) <= 0.005;
      if (!there) back = -1;
      else if (back < 0) back = world.tick;
    }
    const mine = n.rows.slice(rowsFrom).filter((r) => r.id === id);
    const taken = mine.find((r) => r.what === "came_back");
    const said = `${name} (${id}, ${whose}), the hand at ${stage}: the ${hand} hand held it ${held} ticks and let it go on tick ${letGo}, ${mm(furthest)} mm at the furthest from its place; the table's rows: ${[...new Set(mine.map((r) => `${r.what} on ${r.on}`))].join(", ") || "none"}; at rest within 5 mm of its place from tick ${back} (${back - letGo} ticks after the let-go${taken ? `, ${back - taken.tick} after ${taken.on} took it` : ""}); it lies at (${t.p.map((x) => x.toFixed(3)).join(", ")}), ${mm(flat(t.p, was))} mm from where it lay, where ${t.where}, ${t.asleep ? "at rest" : "moving"}`;
    return { id, whose, held, letGo, furthest, back, taken, said, stage };
  };

  it("the ball is caught by Donnie (use.ball.catch.donnie, once); each thrown thing of shop.alwaysComeBack lies at its own place again inside shop.returnSeconds of leaving the hand or of a man's taking it; the game's cards and pot change only by the game's own draw and moves, and the hand is played to its payout and the next deal", () => {
    const { n, world, ball, price, startDollars, from, mineBefore, putInBefore, onAMan } = ballAtDonnie();
    // THE BALL AT DONNIE (section 5: thrown at a man, he catches it).
    expect(onAMan, "what the shop gave on a man for the ball").toEqual(["use.ball.catch.donnie"]);
    expect(n.rows.filter((r) => r.id === ball.id && r.what === "hit").map((r) => r.on), "the men the table says the ball hit").toEqual(["Donnie"]);

    // THE PLAYER'S OWN THINGS AND A PIECE OF THE POT OFF THE TABLE, one after another; each is picked when its turn
    // comes, 240 ticks after the one before lay at its place again.
    const thrown: readonly [string, Side, () => Thing][] = [
      ["the car keys", "left", () => n.thing("keys")],
      ["the ranking card", "right", () => n.thing("ranking_card")],
      ["the house card", "left", () => n.thing("house_card")],
      ["the top stack of his own pile", "right", () => topOf(moneyOf(world.things, "You"))],
      ["the top stack of the pot", "left", () => topOf(potOf(world.things))],
    ];
    const told: string[] = [];
    const stages: string[] = [];
    for (const [name, hand, pick] of thrown) {
      const t = pick();
      const got = thrownOff(n, name, hand, t, 240);
      const { said, taken } = got;
      told.push(said);
      stages.push(got.stage);
      expect(got.held, said).toBeGreaterThan(0);
      expect(got.furthest, said).toBeGreaterThan(0.3);
      expect(got.back, said).toBeGreaterThan(0);
      expect(got.back - (taken ? taken.tick : got.letGo), said).toBeLessThanOrEqual(RETURN_TICKS);
      if (taken) expect(MEN as readonly string[], said).toContain(taken.on);
      expect(`${t.owner} ${String(t.data.spot)} ${t.where} ${t.asleep ? "at rest" : "moving"}`, said).toBe(`${got.whose} table at rest`);
      expect(t.heldBy, said).toBeNull();
      piecesAgree(n, `after ${name} came back`);
    }
    console.log(`MEASURED thrown off the table in hand ${world.game.view!.handNumber}:\n  ${told.join("\n  ")}`);
    expect(new Set(stages).size, `the states of the hand the throws fell in: ${stages.join(", ")}`).toBeGreaterThanOrEqual(2);

    // THE GAME IS AS IT WAS: his cards but for his own draw, the pot but for the moves said, his money but for what he bet himself.
    gameUntouched(n, from, world.tick, "from the first gag until the last thing was back");
    const betSince = world.game.view!.seats.You.putInThisHandStacks - putInBefore;
    expect(worthOf(moneyOf(world.things, "You")), `the stacks the player's real pile is worth: ${mineBefore} before, less the ${betSince} he bet since`).toBe(mineBefore - betSince);
    piecesAgree(n, "after the gags");
    ownPlacesHeld(n, "after the gags");

    toPayoutAndTheNextDeal(n, price, startDollars);
  });

  // A blocked rest reach used to tip the whiskey into the keys' place. With a
  // clear return the quick sequence is three actual throws, not a missed grip.
  it("takes and returns all three things even with only half a second between returns and reaches", () => {
    const { n, world, price, startDollars } = ballAtDonnie();
    const begin = world.tick;
    for (const [id, hand] of [["keys", "left"], ["ranking_card", "right"], ["house_card", "left"]] as const) {
      const t = n.thing(id);
      const got = thrownOff(n, id, hand, t, Math.round(config.clock.tickHz / 2));
      expect(got.held, got.said).toBeGreaterThan(0);
      expect(got.furthest, got.said).toBeGreaterThan(0.3);
      expect(got.letGo, got.said).toBeGreaterThan(begin);
      expect(got.back, got.said).toBeGreaterThan(got.letGo);
      expect(got.back - got.letGo, got.said).toBeLessThanOrEqual(RETURN_TICKS);
      expect(t.owner).toBe("You");
      expect(t.heldBy).toBeNull();
      piecesAgree(n, id);
      console.log("MEASURED quick throw:", got.said);
    }
    ownPlacesHeld(n, "after three quick throws");
    gameUntouched(n, begin, world.tick, "during the quick throws");
    toPayoutAndTheNextDeal(n, price, startDollars);
  });

  it("returns a house card shoved outside reach on the felt by an open hand, without charging for it", () => {
    let sweep = -1;
    const n = nightOf(undefined, (inputs, w) => {
      const elapsed = w.tick - sweep;
      if (sweep < 0 || elapsed >= 55) return;
      // Reach, sweep diagonally across the menu, then withdraw. Send only
      // input: the table decides contact, speed, landing and who returns it.
      const hand = inputs.hands.left;
      const f = clamp01((elapsed - 16) / 12);
      const u = Math.min(clamp01(elapsed / 16), clamp01((55 - elapsed) / 21));
      const to: Vec3 = [-0.004 + 0.192 * f, 0.759, 0.502 - 0.387 * f];
      hand.wrist = { p: lerp3(hand.wrist.p, to, u), q: qSlerp(hand.wrist.q, [0, 0, 0, 1], u) };
      hand.curl = [0, 0, 0, 0, 0];
      hand.pinch = 0;
      delete hand.holds;
    });
    const { world } = n;
    const startDollars = SEATS.reduce((sum, s) => sum + world.game.view!.seats[s].dollars, 0);
    // Before the deal the other hand clears the dice and lifts the rankings
    // so the house card has a clear way through. No piece is placed by fiat.
    n.step(20);
    n.hands.add([{ do: "take", hand: "right", thing: "dice.0" }, { do: "put", hand: "right", at: [0.31, 0.338] }, { do: "rest", hand: "right" }]);
    let hadDice = false;
    expect(n.step(370, () => {
      const die = n.thing("dice.0");
      if (die.heldBy === "right") hadDice = true;
      return hadDice && n.hands.idle() && die.asleep;
    }), "the dice did not settle after being moved").toBe(true);
    const rank = n.thing("ranking_card");
    n.hands.add([{ do: "take", hand: "right", thing: rank.id }]);
    expect(n.step(400, () => rank.heldBy === "right" && n.hands.idle())).toBe(true);
    const t = n.thing("house_card");
    const home = homeOf(world.things, t)!.at;
    expect(t.owner).toBe("You");
    expect(t.asleep).toBe(true);
    expect(insideReach([t.p[0], t.p[2]])).toBe(true);
    sweep = world.tick;
    const returnedBy: string[] = [];
    let outside = -1, homeAgain = -1, held = 0;
    for (let i = 0; i < 300 + RETURN_TICKS; i++) {
      n.step(1);
      if (t.heldBy) held++;
      if (outside < 0 && t.where === "table" && !insideReach([t.p[0], t.p[2]])) outside = world.tick;
      for (const e of world.things.happened) {
        if (e.what !== "came_back" || e.id !== t.id) continue;
        expect(insideReach([e.at[0], e.at[2]])).toBe(false);
        returnedBy.push(String(e.on));
      }
      if (outside >= 0 && t.where === "table" && t.asleep && Math.hypot(t.p[0] - home[0], t.p[2] - home[1]) < .001) {
        homeAgain = world.tick;
        break;
      }
    }
    expect(held).toBe(0);
    expect(outside).toBeGreaterThan(sweep);
    expect(returnedBy).toHaveLength(1);
    expect(MEN).toContain(returnedBy[0]);
    expect(homeAgain).toBeGreaterThan(outside);
    expect(homeAgain - outside).toBeLessThanOrEqual(RETURN_TICKS);
    console.log({ outside, returnedBy, homeAgain, ticks: homeAgain - outside, limit: RETURN_TICKS });
    // Don't drop the rankings across the newly returned menu. Toss them
    // separately, still using the hand that picked them up before the sweep.
    expect(rank.heldBy).toBe("right");
    const separate = thrownOff(n, rank.id, "right", rank, Math.round(config.clock.tickHz / 2));
    expect(separate.held, separate.said).toBeGreaterThan(0);
    expect(separate.furthest, separate.said).toBeGreaterThan(0.3);
    expect(separate.letGo, separate.said).toBeGreaterThan(homeAgain);
    expect(separate.back, separate.said).toBeGreaterThan(separate.letGo);
    expect(separate.back - separate.letGo, separate.said).toBeLessThanOrEqual(RETURN_TICKS);
    expect(rank.heldBy).toBeNull();
    console.log("MEASURED second return:", separate.said);
    ownPlacesHeld(n, "after the two separate returns");
    toTheDealtHand(n);
    expect(n.rows.filter(r => r.id === t.id && r.what === "came_back")).toHaveLength(1);
    expect(n.said.filter(e => e.kind === "money_spent")).toEqual([]);
    ownPlacesHeld(n, "after the left hand missed the house card");
    gameUntouched(n, sweep, homeAgain, "while the house card came back");
    piecesAgree(n, "after the missed grip");
    toPayoutAndTheNextDeal(n, 0, startDollars);
  });
});

describe("which things on the far felt belong back at the player's seat", () => {
  it.each(["house_card", "ranking_card"])("returns only an unheld, settled %s, never wagers, stakes, or dealt cards", id => {
    const things = emptyWorld(config, config.seed).things;
    setPictureT(things);
    const clock = clockNumbers();
    const t = things.list.find(t => t.id === id)!;
    const home = homeOf(things, t)!;
    const far = [0.02, t.p[1], -0.196] as Vec3;
    const keys = things.list.find(t => t.kind === "keys")!;
    const stake = things.list.find(t => t.owner === "You" && t.kind === "stack")!;
    const card = things.list.find(t => t.owner === "You" && t.kind === "card")!;
    for (const other of [keys, stake, card]) other.p = [...far];
    const before = structuredClone(things.list.filter(x => x !== t));
    t.p = [-.1, t.p[1], .2];
    expect(bringBackStrays(things, 0, clock)).toEqual([]);
    t.p = far;
    t.heldBy = "left";
    expect(bringBackStrays(things, 1, clock)).toEqual([]);
    t.heldBy = null;
    t.data.path = true;
    expect(bringBackStrays(things, 2, clock)).toEqual([]);
    t.data.path = false;
    t.asleep = false;
    expect(bringBackStrays(things, 3, clock)).toEqual([]);
    t.asleep = true;
    expect(bringBackStrays(things, 4, clock)).toEqual([id]);
    expect(bringBackStrays(things, 5, clock)).toEqual([]);
    expect(things.list.filter(x => x !== t)).toEqual(before);
    for (let tick = 5; tick <= 3 + RETURN_TICKS; tick++) stepPaths(things, tick);
    expect(t.where).toBe("table");
    expect(t.asleep).toBe(true);
    expect(t.p[0]).toBeCloseTo(home.at[0], 4);
    expect(t.p[2]).toBeCloseTo(home.at[1], 4);
    expect(bringBackStrays(things, 4 + RETURN_TICKS, clock)).toEqual([]);
  });
});
