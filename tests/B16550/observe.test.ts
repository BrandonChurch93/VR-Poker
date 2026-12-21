// B16550: independent observations on one B16543 trajectory. No stock file is changed.
// Excerpts: tests/shop.section7-joined.test.ts:25–186,292–405, original assertions retained.
// Test completion is NOT a verdict on §7. Inspect the recorded clocks separately.
import { qConj, rot, sub } from "../../src/hands/math";
import { TABLE, SEATS as seats } from "../../src/scenes/table/layout";
import { beyondSeats } from "../../src/scenes/table/hidden-cash";
import { manSolids } from "../../src/scenes/sal/puppet/api";
import { kindOf } from "../../src/scenes/table/kinds";
import { holdPointOf } from "../../src/scenes/table/cards";
const target = "stack.Donnie.12";
const trace: string[] = [];
// Share hidden-cash's outside bound as a diagnostic. Not the production rule for a pot.
const arms = {Sal:[.335,1.018,.74], Vince:[.225,1,.69], Donnie:[.205,1.01,.66]} as const;
const r = Math.hypot(...kindOf("stack").size)/2;
function observe(w: World) {
  if(w.tick < 3460 || w.tick > 4330) return;
  const matches=w.things.list.filter(x=>x.id===target);
  const t=matches[0]!;
  if(!t) { trace.push(JSON.stringify({tick:w.tick,absent:true})); return; }
  const [x,y,z]=t.p;
  const men=MEN.map(name=>{
    const m=w.men[name], {at,facing}=seats[name], [half,sy,chain]=arms[name];
    const dx=x-at[0],dz=z-at[1],side=Math.abs(dx*facing[1]-dz*facing[0]);
    const reachGap=Math.hypot(side-half,y-sy,dx*facing[0]+dz*facing[1])-(chain+.35+.1+r);
    const hands=manSolids(w,name).filter(h=>h.part==="handL"||h.part==="handR");
    const gaps=hands.map(h=>{
      const q=rot(qConj(t.q),sub(h.a,t.p));
      return Math.hypot(...q.map((v,k)=>Math.max(0,Math.abs(v)-kindOf("stack").size[k]!/2)))-h.radius;
    });
    return [name,reachGap,...gaps,far(holdPointOf(name),t.p),m.action,m.lookAt,m.handback?.id,m.handback?.share,
      m.handR?far(m.handR,t.p):null,m.handL?far(m.handL,t.p):null];
  });
  const home=homeOf(w.things,t);
  trace.push(JSON.stringify({tick:w.tick,id:t.id,count:matches.length,owner:t.owner,spot:t.data.spot,where:t.where,p:t.p,q:t.q,
    held:t.heldBy,left:w.hands.left.holds,right:w.hands.right.holds,sleep:t.asleep,path:t.data.path,t0:t.data.pathT0,
    tag:t.data.stackExit,inReach:insideReach([x,z]),rho:Math.hypot(x,z),beyond:beyondSeats(t.p),
    home:home?.at,d:home?Math.hypot(x-home.at[0],z-home.at[1]):null,
    step:w.game.stepNumber,pending:w.game.pending,stage:w.game.view?.stage,pot:w.game.view?.potDollars,
    value:worthOf(potOf(w.things)),men,events:w.things.happened.filter(e=>e.id===target||e.on===target)}));
}
import { describe, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import type { Inputs, InputSource, Thing, Vec3, World } from "../../src/core/world";
import type { GameEvent, SeatName } from "../../src/game/events";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { clamp01, lerp3, qSlerp } from "../../src/hands/math";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { alwaysComesBack, bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { insideReach } from "../../src/scenes/table/layout";
import { setPictureT } from "../../src/scenes/table/setup";
import { stepPaths } from "../../src/scenes/table/cards";
import { usePress } from "../../src/shop/gags";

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
      observe(world);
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
      const beforeToss=world.tick;
      const wasPot=t.data.spot==="pot";
      const got = thrownOff(n, name, hand, t, 240);
      if(wasPot){
        console.log("TARGET",JSON.stringify({id:t.id,beforeToss,afterToss:world.tick,identity:n.thing(target)===t,r,radius:TABLE.radius,price,startDollars,limit:RETURN_TICKS}));
        for(let j=0;j<trace.length;j+=15) console.log("TRACE", "["+trace.slice(j,j+15).join(",")+"]");
      }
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
    console.log("EVENTS",JSON.stringify(n.said.filter(e=>["money_spent","pot_ended","pot_pushed","hand_ended","deal_started","deal_done"].includes(e.kind))));
    console.log("SOUNDS",JSON.stringify(world.sound.events.filter(e=>e.source?.includes(target)||(e.tick>=3460&&e.tick<=4330&&e.action==="play"))));
    expect(trace.length).toBeGreaterThan(0);
  });
});
