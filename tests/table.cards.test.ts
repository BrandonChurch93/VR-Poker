// Cards, money and glasses on the table (kit/03-METHOD.md, Cards and money; Tests). Ticks are stepped; nothing waits.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Pose, type ThingsSlice, type Vec3, type World } from "../src/core/world";
import type { Card, SeatName } from "../src/game/events";
import { shuffledDeck } from "../src/game/cards";
import {
  FAN_ID, HAND, LINE, PATH, ROWS, SEAT_NAMES, TABLE, bringBackStrays, cardIdOf, cardOfThing, cardsAt, cardsOf, dealCard, dealHands, deckCards, discard, eyesOf, faceOf,
  fanShownTo, gatherCards, handOf, hold, holdPointOf, holdPoseOf, insideASolid, halfOf, footprintOf, gapBetween, isPastLineOf, isPastTheLine, layFanDown, lineNumbers, liquidOf, makeDeck, moneyOf,
  mostFillAt, pastTheLine, pathEnd, pickUpRow, placeOf, potOf, pushToPot, qAxis, radiusOf, release, rowPlace, spotOf, stacksWorth, stepFreeThings, stepPaths, system,
  thingById, tiltOf, tipOver, undersideOf, lineFromPlayersEdgeM, PLACES, REACH_LINE, SEATS, VIEW_FROM_ABOVE, VIEW_FROM_SEAT,
} from "../src/scenes/table";
import { SAL_FLAT_TABLE_ACTIONS, SAL_TRANSITION_BLEND_STEPS, salActionLaysCardsDown, salLaysCardsDown } from "../src/scenes/table/cards";
import salGlass from "../src/scenes/sal/built/glass.json";

const clock = clockNumbers();
const tol = config.seat.layoutToleranceM;
const game = config.game;
const MEN = SEAT_NAMES.filter((s) => s !== "You");

const cardsOnly = (): ThingsSlice => {
  const things = emptyWorld(config, config.seed).things;
  makeDeck(things);
  return things;
};
/** One tick of a table that has only cards on it. */
const tickOf = (things: ThingsSlice, tick: number) => {
  things.happened = [];
  stepPaths(things, tick);
  stepFreeThings(things, clock);
  bringBackStrays(things, tick, clock);
};
const night = (): { world: World; ctx: Ctx; step: (ticks?: number) => void } => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  return { world, ctx, step: (ticks = 1) => { for (let i = 0; i < ticks; i++, tick++) { world.tick = tick; system.step(world, stillInputs(tick, config), tick, ctx); } } };
};
const handsOf = (deck: readonly Card[]): Record<SeatName, Card[]> =>
  Object.fromEntries(SEAT_NAMES.map((seat, s) => [seat, [0, 1, 2, 3, 4].map((n) => deck[n * SEAT_NAMES.length + s])])) as Record<SeatName, Card[]>;
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const toward = (from: Vec3, to: Vec3): Vec3 => {
  const d: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const n = Math.hypot(d[0], d[1], d[2]);
  return [d[0] / n, d[1] / n, d[2] / n];
};
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, q: Pose["q"] = [0, 0, 0, 1]) => {
  const o = HAND.gripOffset;
  // The wrist that puts the grip point at `grip` when the hand is not turned (turned hands are set by the test itself).
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - o[1], grip[2] - o[2]], q };
  world.hands[side].holds = holds;
};

describe("the deck", () => {
  it("is 52 cards, each named once by src/game/cards.ts, squared face down at T's item 11", () => {
    const things = cardsOnly();
    const cards = cardsOf(things);
    expect(cards.length).toBe(52);
    expect(new Set(cards.map((t) => `${t.data.rank}${t.data.suit}`)).size).toBe(52);
    for (const t of cards) {
      expect(t.id).toBe(cardIdOf(cardOfThing(t)));
      expect(t.data.faceUp).toBe(false);
      expect(faceOf(t)[1]).toBeCloseTo(-1, 9);
      expect(Math.hypot(t.p[0] - placeOf("deck").at[0], t.p[2] - placeOf("deck").at[1])).toBe(0);
    }
  });

  it("1,000 scripted deals leave exactly 52 cards in the game", () => {
    const things = cardsOnly();
    const rnd = createRandom(config.seed).stream("things.deals");
    let tick = 0;
    const until = (end: number) => { for (; tick <= end; tick++) tickOf(things, tick); };
    const settle = () => { for (let n = 0; n < 400 && things.list.some((t) => !t.asleep || t.data.path); n++, tick++) tickOf(things, tick); };
    let swaps = 0;
    let folds = 0;
    let thrown = 0;
    for (let deal = 0; deal < 1000; deal++) {
      const deck = shuffledDeck(rnd);
      const hands = handsOf(deck);
      let next = 20;
      until(dealHands(things, hands, SEAT_NAMES, tick, clock, 2 / clock.tickHz));
      expect(SEAT_NAMES.map((s) => cardsAt(things, "row", s).length)).toEqual([5, 5, 5, 5]);
      for (const seat of MEN) if (rnd.next() < 0.7) pickUpRow(things, seat, holdPoseOf(seat));
      // The draw: each seat gives up 0 to game.maxSwap cards and is dealt as many; some fold instead.
      for (const seat of SEAT_NAMES) {
        const mine = handOf(things, seat);
        if (rnd.next() < 0.2) {
          if (cardsAt(things, "fan", seat).length) layFanDown(things, seat, false);
          mine.forEach((t, n) => discard(things, t, tick, clock, n));
          folds++;
          continue;
        }
        const count = Math.floor(rnd.next() * (game.maxSwap + 1));
        if (count > 0 && cardsAt(things, "fan", seat).length) layFanDown(things, seat, false);
        for (let n = 0; n < count; n++) {
          const out = mine[Math.floor(rnd.next() * mine.length)];
          if (spotOf(out) === "discards") continue;
          const slot = Number(out.data.slot);
          discard(things, out, tick, clock, n);
          dealCard(things, deck[next++], seat, slot, tick, clock, 3 + n);
          swaps++;
        }
      }
      // Now and then the player picks his cards up and throws the lot across the room: they come back.
      if (rnd.next() < 0.05) {
        settle();
        if (hold(things, FAN_ID, "right", { p: [0, TABLE.feltY + 0.25, 0.45], q: [0, 0, 0, 1] })) {
          release(things, FAN_ID, [rnd.next() * 8 - 4, 3, -6 * rnd.next() - 2]);
          thrown++;
        }
      }
      settle();
      gatherCards(things, tick, clock);
      settle();
      const cards = cardsOf(things);
      if (cards.length !== 52 || things.list.length !== 52 || new Set(cards.map((t) => t.data.index)).size !== 52 || deckCards(things).length !== 52 || cards.some((t) => !t.asleep || t.where !== "table")) {
        throw new Error(`deal ${deal}: ${cards.length} cards, ${deckCards(things).length} in the deck, ${cards.filter((t) => t.where !== "table").map((t) => `${t.id} ${t.where}`)}`);
      }
    }
    expect(swaps).toBeGreaterThan(1000);
    expect(folds).toBeGreaterThan(300);
    expect(thrown).toBeGreaterThan(20);
    expect(cardsOf(things).length).toBe(52);
    // The deck is one squared pile again: 52 cards high, on the felt, at its place.
    const pile = deckCards(things);
    expect(Math.max(...pile.map((t) => t.p[1])) - TABLE.feltY).toBeCloseTo(52 * 0.0003 - 0.00015, 6);
  }, 120000);
});

describe("the deal", () => {
  it("lands five cards in a row for each player within the layout tolerance, face down, and nothing goes through anything on the way", () => {
    const things = cardsOnly();
    const deck = shuffledDeck(createRandom(config.seed).stream("things.deal"));
    const end = dealHands(things, handsOf(deck), SEAT_NAMES, 0, clock);
    for (let tick = 0; tick <= end + 10; tick++) {
      tickOf(things, tick);
      for (const t of things.list) expect(insideASolid(t.p, halfOf(t), radiusOf(t)), `${t.id} at tick ${tick}`).toBeNull();
    }
    for (const seat of SEAT_NAMES) {
      const row = cardsAt(things, "row", seat);
      expect(row.length, seat).toBe(5);
      row.forEach((t, slot) => {
        const at = rowPlace(seat, slot);
        expect(Math.hypot(t.p[0] - at[0], t.p[2] - at[1]), `${seat} card ${slot}`).toBeLessThanOrEqual(tol);
        expect(t.asleep && t.where === "table" && t.data.faceUp === false).toBe(true);
        expect(cardOfThing(t)).toEqual(handsOf(deck)[seat][slot]);
        expect(undersideOf(t)).toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
      });
      // A row: the five lie on one straight line, evenly stepped, in the order dealt.
      const step: Vec3 = [row[1].p[0] - row[0].p[0], 0, row[1].p[2] - row[0].p[2]];
      for (let i = 2; i < 5; i++) {
        expect(row[i].p[0] - row[i - 1].p[0]).toBeCloseTo(step[0], 9);
        expect(row[i].p[2] - row[i - 1].p[2]).toBeCloseTo(step[2], 9);
      }
      expect(Math.hypot(step[0], step[2])).toBeGreaterThan(0.01);
      // The row lies on the seat's own side of the line.
      for (const t of row) expect(isPastTheLine([t.p[0], t.p[2]]), `${seat} row is not past the line`).toBe(false);
    }
    // The player's row is T's item 1: each card on its drawn spot.
    placeOf("cards.You").parts.forEach((part, slot) => {
      const t = cardsAt(things, "row", "You")[slot];
      expect(Math.hypot(t.p[0] - part.at[0], t.p[2] - part.at[1])).toBeLessThanOrEqual(tol);
    });
    expect(deckCards(things).length).toBe(32);
  });

  it("a dealt card flies, lands and slides to its place along a path that is a closed form of the tick", () => {
    const things = cardsOnly();
    const top = deckCards(things).pop()!;
    const t = dealCard(things, cardOfThing(top), "You", 2, 0, clock);
    const end = pathEnd(t);
    const fly = Number(t.data.pathFly);
    const slide = Number(t.data.pathSlide);
    expect(slide).toBe(Math.round(PATH.slideSeconds * clock.tickHz));
    const seen: Vec3[] = [];
    for (let tick = 0; tick <= end; tick++) { tickOf(things, tick); seen.push([t.p[0], t.p[1], t.p[2]]); }
    const felt = TABLE.feltY + halfOf(t);
    // In the air it is above the felt; once landed it lies on the felt and slows to a stop exactly at its place.
    expect(Math.max(...seen.slice(0, fly).map((p) => p[1]))).toBeGreaterThan(felt + 0.03);
    for (let n = fly; n <= end; n++) expect(seen[n][1]).toBeCloseTo(felt, 9);
    const steps = seen.slice(fly, end).map((p, i) => Math.hypot(seen[fly + i + 1][0] - p[0], seen[fly + i + 1][2] - p[2]));
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeLessThanOrEqual(steps[i - 1] + 1e-12);
    expect(Math.hypot(t.p[0] - rowPlace("You", 2)[0], t.p[2] - rowPlace("You", 2)[1])).toBe(0);
    expect(t.asleep).toBe(true);
    // No step is longer than a fast card's: the path is swept, not jumped.
    for (let n = 1; n < seen.length; n++) expect(Math.hypot(seen[n][0] - seen[n - 1][0], seen[n][2] - seen[n - 1][2])).toBeLessThan(0.08);
  });

  it("folds and discards go past the line, face down, to T's discard pile", () => {
    const things = cardsOnly();
    const deck = shuffledDeck(createRandom(config.seed).stream("things.deal"));
    const end = dealHands(things, handsOf(deck), SEAT_NAMES, 0, clock);
    let tick = 0;
    for (; tick <= end; tick++) tickOf(things, tick);
    const pileAt = placeOf("discards").at;
    // Each seat's row lies on its own side of its line, and T's discard pile lies across the line of the
    // player and of Vince. It lies on the own half of Sal (he deals; T draws the pile by his deck) and of Donnie.
    for (const seat of SEAT_NAMES) for (const t of cardsAt(things, "row", seat)) expect(isPastLineOf(seat, [t.p[0], t.p[2]])).toBe(false);
    expect(SEAT_NAMES.filter((seat) => isPastLineOf(seat, pileAt)).sort()).toEqual(["Vince", "You"]);
    // Nothing at the start of a night has crossed anyone's line but what lies in the middle.
    for (const seat of SEAT_NAMES) for (const part of placeOf(`money.${seat}`).parts) expect(isPastLineOf(seat, part.at)).toBe(false);
    let count = 0;
    for (const seat of ["Vince", "You"] as const) {
      handOf(things, seat).forEach((t, n) => discard(things, t, tick, clock, n * 3));
      for (let n = 0; n < 200; n++, tick++) tickOf(things, tick);
      count += 5;
      const pile = cardsAt(things, "discards");
      expect(pile.length).toBe(count);
      for (const t of pile) {
        expect(isPastLineOf(seat, [t.p[0], t.p[2]]), `${t.id} at ${t.p}`).toBe(true);
        expect(Math.hypot(t.p[0] - pileAt[0], t.p[2] - pileAt[1])).toBeLessThanOrEqual(tol);
        expect(t.data.faceUp).toBe(false);
        expect(t.asleep).toBe(true);
      }
      expect(handOf(things, seat).length).toBe(0);
    }
    // No two discards lie in one place: on each of T's drawn spots the cards are stacked, each on the one under it.
    const places = cardsAt(things, "discards").map((t) => t.p.map((v) => Math.round(v * 1e6)).join(","));
    expect(new Set(places).size).toBe(places.length);
    for (const t of cardsAt(things, "discards")) expect(undersideOf(t)).toBeGreaterThanOrEqual(TABLE.feltY - 1e-9);
  });
});

describe("the fan", () => {
  it("shows backs to the men and faces to the holder, from every seat", () => {
    for (const holder of SEAT_NAMES) {
      const things = cardsOnly();
      const end = dealHands(things, handsOf(deckCards(things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
      for (let tick = 0; tick <= end; tick++) tickOf(things, tick);
      const fan = pickUpRow(things, holder, holdPoseOf(holder));
      expect(fan.length, holder).toBe(5);
      const others = SEAT_NAMES.filter((s) => s !== holder);
      for (const t of fan) {
        expect(dot(faceOf(t), toward(t.p, eyesOf(holder))), `${holder}: face of ${t.id} to the holder`).toBeGreaterThan(0.9);
        for (const other of others) expect(dot(faceOf(t), toward(t.p, eyesOf(other))), `${holder}: back of ${t.id} to ${other}`).toBeLessThan(-0.1);
      }
      expect(fanShownTo(things, holder, others)).toEqual([]);
      // One fan: the cards are spread about one pivot, no two in one place, and none of them in the table.
      for (let i = 1; i < fan.length; i++) expect(Math.hypot(fan[i].p[0] - fan[i - 1].p[0], fan[i].p[1] - fan[i - 1].p[1], fan[i].p[2] - fan[i - 1].p[2])).toBeGreaterThan(0.008);
      for (const t of fan) expect(t.p[1] - 0.0445).toBeGreaterThan(TABLE.feltY);
    }
  });

  it("is what the player's row picks up as, in his hand, and turned round it shows the men his cards", () => {
    const n = night();
    const things = n.world.things;
    const end = dealHands(things, handsOf(deckCards(things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
    n.step(end + 2);
    const grip: Vec3 = [0, TABLE.feltY + 0.22, 0.42];
    setHand(n.world, "left", grip, FAN_ID);
    n.step(2);
    const fan = cardsAt(things, "fan", "You");
    expect(fan.length).toBe(5);
    for (const t of fan) {
      expect(t.heldBy).toBe("left");
      expect(t.where).toBe("hand");
      expect(dot(faceOf(t), toward(t.p, eyesOf("You")))).toBeGreaterThan(0.5);
      for (const man of MEN) expect(dot(faceOf(t), toward(t.p, eyesOf(man)))).toBeLessThan(0);
    }
    expect(fanShownTo(things, "You", MEN)).toEqual([]);
    // A single card is pinched out with the other hand: it is in that hand, and the fan is four.
    const out = fan[3].id;
    setHand(n.world, "right", [0.1, TABLE.feltY + 0.3, 0.4], out);
    n.step(2);
    expect(thingById(things, out)!.heldBy).toBe("right");
    expect(spotOf(thingById(things, out)!)).toBe("loose");
    expect(cardsAt(things, "fan", "You").length).toBe(4);
    expect(cardsOf(things).length).toBe(52);
    // The fan turned half round about the upright: now its faces are to the men.
    n.world.hands.left.wrist.q = qAxis([0, 1, 0], Math.PI);
    n.step(2);
    expect(fanShownTo(things, "You", MEN)).toContain("Sal");
  });
});

describe("money", () => {
  it("is banded stacks and rolls worth what the config says, in front of each seat", () => {
    const n = night();
    for (const seat of SEAT_NAMES) {
      const money = moneyOf(n.world.things, seat);
      const dollars = money.reduce((sum, t) => sum + stacksWorth(t) * game.stackValue, 0);
      expect(dollars, seat).toBe(game.startStacks * game.stackValue + game.startRolls * game.rollValue);
      expect(dollars).toBe(seat === "You" ? game.startMoney : game.menStartMoney);
    }
    expect(stacksWorth(moneyOf(n.world.things, "You").find((t) => t.kind === "roll")!)).toBe(game.rollValue / game.stackValue);
  });

  it("counts what crossed the line: stacks and a roll carried over by the player's hand and let go", () => {
    const n = night();
    const things = n.world.things;
    n.step(2);
    expect(pastTheLine(things, "You").stacks).toBe(0);
    const carryOver = (id: string, to: Vec3) => {
      const t = thingById(things, id)!;
      setHand(n.world, "right", [t.p[0], t.p[1] + 0.01, t.p[2]], id);
      n.step(3);
      setHand(n.world, "right", to, id);
      n.step(3);
      setHand(n.world, "right", to, null);
      n.step(40);
    };
    const stacks = moneyOf(things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1]);
    carryOver(stacks[0].id, [0.03, TABLE.feltY + 0.04, 0.1]);
    let past = pastTheLine(things, "You");
    expect(past.stacks).toBe(1);
    expect(past.dollars).toBe(game.stackValue);
    expect(past.settled).toBe(true);
    carryOver(stacks[1].id, [-0.05, TABLE.feltY + 0.04, 0.09]);
    carryOver(moneyOf(things, "You").find((t) => t.kind === "roll")!.id, [0.0, TABLE.feltY + 0.06, -0.02]);
    past = pastTheLine(things, "You");
    expect(past.stacks).toBe(2 + game.rollValue / game.stackValue);
    expect(past.money.length).toBe(3);
    // A stack set down on the far side of the middle has crossed his line too.
    carryOver(stacks[3].id, [0.02, TABLE.feltY + 0.04, -0.22]);
    expect(pastTheLine(things, "You").stacks).toBe(3 + game.rollValue / game.stackValue);
    carryOver(stacks[3].id, [-0.2, TABLE.feltY + 0.04, 0.2]);
    expect(pastTheLine(things, "You").stacks).toBe(2 + game.rollValue / game.stackValue);
    // A stack set down short of the line is not counted.
    carryOver(stacks[2].id, [0, TABLE.feltY + 0.04, LINE.radius + 0.03]);
    expect(pastTheLine(things, "You").stacks).toBe(2 + game.rollValue / game.stackValue);
    // The men's lines are the same ring: nothing of theirs has crossed.
    for (const man of MEN) expect(pastTheLine(things, man).stacks).toBe(0);
  });

  it("a pushed stack drags over the felt and stops like paper", () => {
    const n = night();
    const things = n.world.things;
    n.step(2);
    // One stack alone on clear felt, and a die beside it for the difference.
    const stack = moneyOf(things, "You").filter((t) => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
    setHand(n.world, "right", [stack.p[0], stack.p[1] + 0.01, stack.p[2]], stack.id);
    n.step(2);
    // It is put down in the middle of the table, past the ranking card: its stroke is clear of the two cards
    // (the lead's B1502, 1, Dec 6, 2026: "Move each row's stroke clear of the cards; both bars stay as they
    // are". A stack pushed over the house card rides it, 1.0 mm up: tests/table.rideover.test.ts holds that).
    const putAt: Vec3 = [0, TABLE.feltY + 0.02, 0.03];
    setHand(n.world, "right", putAt, stack.id);
    n.step(3);
    // Let go with the hand still (a hand that moves as it lets go throws), then take the hand away.
    setHand(n.world, "right", putAt, null);
    n.step(30);
    setHand(n.world, "right", [0.3, 1.2, 0.8], null);
    n.step(5);
    expect(stack.asleep).toBe(true);
    expect(stack.where).toBe("table");
    const from: Vec3 = [stack.p[0], stack.p[1], stack.p[2]];
    expect(Math.hypot(from[0] - putAt[0], from[2] - putAt[2]), "it lies where it was put down").toBeLessThan(1e-9);
    const lowCards = things.list.filter((t) => t.kind === "house_card" || t.kind === "ranking_card");
    expect(lowCards.length).toBe(2);
    let nearestCardM = Infinity;
    const readCards = () => { for (const card of lowCards) nearestCardM = Math.min(nearestCardM, gapBetween(footprintOf(stack), footprintOf(card))); };
    readCards();
    // The flat of the left hand comes up behind it and pushes it across the middle at half a metre a second.
    const speed = 0.5;
    const pushTicks = 20;
    for (let i = 0; i <= pushTicks; i++) {
      setHand(n.world, "left", [from[0], TABLE.feltY + 0.02, from[2] + 0.06 - (i * speed) / clock.tickHz], null);
      n.step(1);
      readCards();
    }
    const whenHandStopped: Vec3 = [stack.p[0], stack.p[1], stack.p[2]];
    const handWent = (pushTicks * speed) / clock.tickHz;
    const dragged = from[2] - whenHandStopped[2];
    expect(dragged, "it went with the hand").toBeGreaterThan(handWent - 0.07);
    expect(dragged).toBeLessThan(handWent + 0.03);
    expect(Math.abs(stack.p[1] - from[1]), "it stayed on the felt").toBeLessThan(1e-9);
    // The hand stops dead. Paper on felt: the stack is still within a few centimetres and a fifth of a second.
    let ticksToRest = 0;
    while (!stack.asleep && ticksToRest < 200) { n.step(1); ticksToRest++; readCards(); }
    const slidOn = Math.hypot(stack.p[0] - whenHandStopped[0], stack.p[2] - whenHandStopped[2]);
    expect(nearestCardM * 1000, "the stroke is clear of the two cards: the stack's outline's nearest to one on any tick, mm").toBeGreaterThanOrEqual(5);
    console.log(`MEASURED a pushed stack: dragged ${(dragged * 1000).toFixed(1)} mm with a hand that went ${(handWent * 1000).toFixed(1)} mm, slid on ${(slidOn * 1000).toFixed(1)} mm in ${ticksToRest} ticks after the hand stopped, its outline never nearer than ${(nearestCardM * 1000).toFixed(1)} mm to a card`);
    expect(slidOn).toBeLessThan(0.03);
    expect(ticksToRest).toBeLessThanOrEqual(Math.round(0.2 * clock.tickHz));
    expect(stack.where).toBe("table");
  });

  it("puts the pot in the middle: a man's stacks go from his pile past his line to T's item 9", () => {
    const n = night();
    const things = n.world.things;
    for (const man of MEN) pushToPot(things, man, game.anteStacks, 0, clock);
    n.step(150);
    const pot = potOf(things);
    expect(pot.length).toBe(MEN.length * game.anteStacks);
    for (const t of pot) {
      expect(Math.hypot(t.p[0], t.p[2])).toBeLessThanOrEqual(LINE.potDiscRadius);
      expect(isPastTheLine([t.p[0], t.p[2]])).toBe(true);
      expect(t.asleep).toBe(true);
      expect(t.owner).toBeNull();
    }
    expect(Math.hypot(...placeOf("pot").at)).toBe(0);
    for (const man of MEN) expect(moneyOf(things, man).filter((t) => t.kind === "stack").length).toBe(game.startStacks - game.anteStacks);
  });

  it("gives the two numbers of the line from the layout, and the view from above", () => {
    const numbers = lineNumbers();
    expect(numbers.lineFromPlayersEdgeM).toBe(lineFromPlayersEdgeM);
    expect(numbers.lineFromPlayersEdgeM).toBeCloseTo(config.seat.tableDiameterM / 2 - LINE.radius, 12);
    const money = placeOf("money.You");
    expect(numbers.moneyToLineM).toBeCloseTo(Math.hypot(money.at[0], money.at[1]) - LINE.radius, 12);
    expect(numbers.nearestStackToLineM).toBeLessThanOrEqual(numbers.farthestMoneyToLineM);
    // Inside the seated reach with room to spare: the push to the line is shorter than the reach.
    expect(numbers.farthestMoneyToLineM).toBeLessThan(config.seat.reachM);
    expect(numbers.moneyToLineM).toBeGreaterThan(0);
    expect(VIEW_FROM_ABOVE.from[0]).toBe(0);
    expect(VIEW_FROM_ABOVE.from[2]).toBe(0);
    expect(VIEW_FROM_ABOVE.from[1]).toBeGreaterThan(TABLE.feltY + 1);
    expect(VIEW_FROM_ABOVE.up).toEqual([0, 0, -1]);
    // The names kit/07-QUALITY-BAR.md gives the table's views.
    expect([VIEW_FROM_ABOVE.name, VIEW_FROM_SEAT.name]).toEqual(["table.top", "table.player"]);
    expect(VIEW_FROM_SEAT.from).toEqual(eyesOf("You"));
    // From above the whole of T's square is in the picture: half of it at the felt's height.
    const half = (VIEW_FROM_ABOVE.from[1] - TABLE.feltY) * Math.tan((VIEW_FROM_ABOVE.fieldOfViewDegrees * Math.PI) / 360);
    const farthest = Math.max(...REACH_LINE.flat().map(Math.abs), ...Object.values(PLACES).flatMap((place) => place.at.map(Math.abs)), ...SEAT_NAMES.flatMap((s) => SEATS[s].at.map(Math.abs)));
    expect(half).toBeGreaterThan(farthest);
  });
});

describe("what comes back", () => {
  it("a card thrown off the table is put back in its place through a man's hand, inside shop.returnSeconds of landing", () => {
    const n = night();
    const things = n.world.things;
    const end = dealHands(things, handsOf(deckCards(things).reverse().map(cardOfThing)), SEAT_NAMES, 0, clock, 1 / clock.tickHz);
    n.step(end + 2);
    const card = cardsAt(things, "row", "You")[1];
    const home = rowPlace("You", 1);
    release(things, card.id, [0, 0, 0]);
    setHand(n.world, "right", [card.p[0], card.p[1] + 0.02, card.p[2]], card.id);
    n.step(2);
    setHand(n.world, "right", [0.9, 1.0, 1.3], card.id);
    n.step(2);
    setHand(n.world, "right", [0.9, 1.0, 1.3], null);
    let cameBackAt = -1;
    let from: Vec3 | null = null;
    let backAt = -1;
    for (let i = 0; i < 900 && backAt < 0; i++) {
      n.step(1);
      if (things.happened.some((h) => h.what === "came_back" && h.id === card.id)) { cameBackAt = i; from = [card.p[0], card.p[1], card.p[2]]; expect(card.where).toBe("man"); }
      if (cameBackAt >= 0 && card.asleep && card.where === "table") backAt = i;
      expect(insideASolid(card.p, halfOf(card), radiusOf(card))).toBeNull();
    }
    expect(cameBackAt, "it left the table and a man took it").toBeGreaterThan(0);
    // It starts from a man's hand, not from in front of the player.
    expect(MEN.some((m) => Math.hypot(from![0] - holdPointOf(m)[0], from![2] - holdPointOf(m)[2]) < 1e-9)).toBe(true);
    expect(backAt - cameBackAt).toBeLessThanOrEqual(Math.round(config.shop.returnSeconds * clock.tickHz));
    expect(Math.hypot(card.p[0] - home[0], card.p[2] - home[1])).toBe(0);
    expect(cardsAt(things, "row", "You").length).toBe(5);
    expect(cardsOf(things).length).toBe(52);
  });
});

describe("glasses", () => {
  it("have a level that follows the state: level in the room, less when leant too far, none when knocked over", () => {
    const n = night();
    const things = n.world.things;
    n.step(2);
    const glass = thingById(things, "glass.You")!;
    const start = Number(glass.data.fill);
    expect(start).toBeGreaterThan(0);
    expect(tiltOf(glass)).toBeCloseTo(0, 9);
    const upright = liquidOf(glass);
    expect(upright.topY).toBeCloseTo(glass.p[1] + 0.085 * (start - 0.5), 9);
    expect(upright.up).toEqual([0, 1, 0]);
    // Held upright and carried: nothing is lost.
    setHand(n.world, "right", [glass.p[0], glass.p[1], glass.p[2]], glass.id);
    n.step(3);
    setHand(n.world, "right", [0.2, TABLE.feltY + 0.3, 0.4], glass.id);
    n.step(10);
    expect(Number(glass.data.fill)).toBe(start);
    // Leant a little: still all there, and the level stays level. Leant far: it keeps only what that lean can hold.
    n.world.hands.right.wrist.q = qAxis([0, 0, 1], 0.3);
    n.step(2);
    expect(tiltOf(glass)).toBeCloseTo(0.3, 6);
    expect(Number(glass.data.fill)).toBe(start);
    n.world.hands.right.wrist.q = qAxis([0, 0, 1], 1.2);
    n.step(2);
    expect(Number(glass.data.fill)).toBeCloseTo(mostFillAt(glass, 1.2), 9);
    expect(Number(glass.data.fill)).toBeLessThan(start);
    expect(liquidOf(glass).up).toEqual([0, 1, 0]);
    // Another glass knocked onto its side empties and says so.
    const other = thingById(things, "glass.Sal")!;
    tipOver(things, other);
    expect(other.data.fill).toBe(0);
    expect(things.happened.some((h) => h.what === "spill" && h.id === other.id)).toBe(true);
    n.step(120);
    expect(other.asleep).toBe(true);
    expect(insideASolid(other.p, halfOf(other), radiusOf(other))).toBeNull();
  });
});

describe("Sal's fan lies flat while his hands are at other work", () => {
  it("through gathering the cards, sliding and taking stacks back and serving (Sal's scene, the lead's B726)", () => {
    for (const action of ["gather the cards", "slide stacks back", "take stacks back", "serve"]) {
      expect(SAL_FLAT_TABLE_ACTIONS.has(action), action).toBe(true);
      expect(salActionLaysCardsDown(action, 0), action).toBe(true);
    }
    expect(salActionLaysCardsDown("idle", 0)).toBe(false);
  });

  it("after a sip cut with the glass in his hand, for the steps he carries it home and the blend after; not after a sip cut before he took it", () => {
    const sip = salGlass.performances["sal.action.sip.1"];
    const per = 4;
    // The sip began at tick 0; the next action begins at `nextStart`, and the last step of the sip that played is
    // floor((nextStart - per) / per).
    const after = (cutStep: number) => {
      const nextStart = (cutStep + 1) * per;
      const sal = { action: "idle", variant: 0, actionSince: nextStart, actionUntil: nextStart + 4000, befores: [{ action: "sip", variant: 0, since: 0 }] };
      let flatSteps = 0;
      while (salLaysCardsDown(sal, nextStart + flatSteps * per, per)) flatSteps++;
      return flatSteps;
    };
    const held = Math.floor((sip.grab + sip.back) / 2);
    const carried = Math.min(held - sip.grab, sip.back - held);
    console.log(`MEASURED sip.1 grab ${sip.grab}, back ${sip.back}: cut at step ${held}, the fan stays flat ${after(held)} steps (carried ${carried} + blend ${SAL_TRANSITION_BLEND_STEPS}); cut at step ${sip.grab - 2}: ${after(sip.grab - 2)} steps`);
    expect(carried).toBeGreaterThan(0);
    expect(after(held)).toBe(carried + SAL_TRANSITION_BLEND_STEPS);
    expect(after(sip.grab - 2)).toBe(SAL_TRANSITION_BLEND_STEPS);
    expect(after(sip.back + 2)).toBe(SAL_TRANSITION_BLEND_STEPS);
  });
});
