// THE TABLE UNIT: the system that owns world.things (src/core/CONTRACT.md). Phase 2: a blockout. Every shape
// is a plain unlit stand-in that flags itself (draw.ts); the layout, the rules and the timing are real.
//
// One tick, always in this order, so the same seed and the same inputs give the same things:
//   1. what the game said a tick ago is shown (cards dealt, a man's stacks pushed, the pot pushed)
//   2. the player's two hands, left then right: let go, take, carry, knock, push
//   3. things on a computed path move to where the path is at this tick
//   4. the free things take clock.physicsSubsteps steps of the same length
//   5. glasses lose what they lean past; strays of shop.alwaysComeBack are put back
import type { Ctx, FrameInfo, HandSide, Inputs, Stage, System, Vec3, World } from "../../core/world";
import { HAND_SIDES } from "../../core/world";
import type { Card, GameEvent, SeatName } from "../../game/events";
import { indexOf } from "../../game/cards";
import { config } from "../../core/config";
import { SIM, stepFreeThings } from "./things";
import { cardId, cardsAt, cardsOf, dealCard, dealHands, discard, gatherCards, handOf, holdPoseOf, layFanDown, pickUpRow, spotOf, stepPaths } from "./cards";
import { breakRoll, bringStacks, potOf, potTo, pushToPot, stacksWorth, takeWhereItLies, toPot } from "./money";
import { FAN_ID, bringBackStrays, carry, fanHoldOf, gripPointOf, gripPoseOf, hold, pastTheLine, pushWith, readKnock, release, knockAt } from "./queries";
// The one place of "no second knock from the same hand inside this time" is the hands unit's own number.
import { handsTuning } from "../../hands/tuning";
import { setTable } from "./setup";
import { stepLiquids } from "./glass";

export * from "./layout";
export * from "./kinds";
export * from "./things";
export * from "./cards";
export * from "./money";
export * from "./queries";
export * from "./setup";
export * from "./glass";
export * from "./port";

type Clock = Ctx["clock"];

/** The seat's cards as the table has them against the cards the game says he holds: give up what he no longer holds, deal what is new. */
const matchHand = (world: World, seat: SeatName, tick: number, clock: Clock) => {
  const view = world.game.view;
  if (!view) return;
  const things = world.things;
  const held = view.seats[seat].cards as readonly Card[];
  const wanted = new Set(held.map((c) => cardId(indexOf(c))));
  const mine = handOf(things, seat);
  const free: number[] = [];
  let n = 0;
  for (const t of mine) {
    if (wanted.has(t.id)) continue;
    free.push(Number(t.data.slot));
    discard(things, t, tick, clock, n++ * 6);
  }
  const have = new Set(mine.map((t) => t.id));
  const used = new Set(mine.filter((t) => wanted.has(t.id)).map((t) => Number(t.data.slot)));
  for (const card of held) {
    if (have.has(cardId(indexOf(card)))) continue;
    let slot = free.shift();
    if (slot === undefined) for (slot = 0; used.has(slot); slot++);
    used.add(slot);
    const t = things.list.find((x) => x.id === cardId(indexOf(card)));
    if (t && spotOf(t) !== "deck") { t.data.spot = "deck"; t.data.seat = ""; }
    dealCard(things, card, seat, slot, tick, clock, (n++ + 2) * 6);
  }
};

/** Shows what the game said. The table decides nothing of the game: it moves the things the game names. */
const show = (world: World, e: GameEvent, tick: number, clock: Clock) => {
  const things = world.things;
  const view = world.game.view;
  switch (e.kind) {
    case "ante_paid":
    case "move": {
      if (e.kind === "move" && e.move === "fold") {
        let n = 0;
        if (cardsAt(things, "fan", e.seat).length > 0 && e.seat !== "You") layFanDown(things, e.seat, false);
        for (const t of handOf(things, e.seat)) if (t.heldBy === null) discard(things, t, tick, clock, n++ * 4);
        break;
      }
      if (e.stacks <= 0) break;
      // The player's own stacks already lie past the line where he pushed them; a man's are pushed for him.
      const there = e.seat === "You" ? takeWhereItLies(things, "You", e.stacks) : 0;
      if (there < e.stacks) pushToPot(things, e.seat, e.stacks - there, tick, clock);
      if (e.kind === "move" && e.stacksSlidBack > 0) potTo(things, e.seat, e.stacksSlidBack, tick, clock);
      break;
    }
    case "keys_matched":
      pushToPot(things, e.man, e.stacks, tick, clock);
      break;
    case "stacks_returned":
      potTo(things, e.seat, e.stacks, tick, clock);
      break;
    case "roll_broken":
      breakRoll(things, "You", tick, clock);
      break;
    case "man_tops_up":
      bringStacks(things, e.man, e.man, Math.round(e.dollars / config.game.stackValue), tick, clock);
      break;
    case "deal_started":
    case "hand_ended":
      if (cardsOf(things).some((t) => spotOf(t) !== "deck")) gatherCards(things, tick, clock);
      break;
    case "deal_done": {
      if (!view) break;
      const hands: Partial<Record<SeatName, readonly Card[]>> = {};
      for (const seat of e.seatsDealt) hands[seat] = view.seats[seat].cards;
      dealHands(things, hands, view.order.filter((s) => e.seatsDealt.includes(s)), tick, clock);
      break;
    }
    case "cards_swapped":
      if (e.count > 0) {
        if (e.seat !== "You" && cardsAt(things, "fan", e.seat).length > 0) layFanDown(things, e.seat, false);
        matchHand(world, e.seat, tick, clock);
      }
      break;
    case "turn_started":
      // A man looks at his cards when his turn comes: his row comes up as a fan. (A snap for now: his reach is the men's units' acting.)
      if (e.seat !== "You" && cardsAt(things, "row", e.seat).some((t) => !t.data.path)) pickUpRow(things, e.seat, holdPoseOf(e.seat));
      break;
    case "hand_shown":
      // His cards go down face up in his row. The player's are left alone while a hand of his holds them.
      if (cardsAt(things, "fan", e.seat).every((t) => t.heldBy === null)) {
        for (const t of cardsAt(things, "row", e.seat)) if (!t.data.path) t.data.spot = "fan";
        layFanDown(things, e.seat, true);
      }
      break;
    case "pot_pushed": {
      // Sal pushes the pot: each winner's even share; what cannot be shared stays in the middle.
      const share = Math.floor(potOf(things).reduce((sum, t) => sum + stacksWorth(t), 0) / Math.max(1, e.to.length));
      for (const seat of e.to) potTo(things, seat, share, tick, clock);
      break;
    }
    case "keys_staked": {
      const keys = things.list.find((t) => t.kind === "keys");
      if (keys && keys.heldBy === null && !pastTheLine(things, "You").keys) toPot(things, keys, tick, clock);
      break;
    }
    default:
      break;
  }
};

const handPoint = (world: World, side: HandSide): Vec3 => gripPointOf(world.hands[side].wrist);

export const system: System = {
  name: "things",
  slot: "things",

  init(world: World) {
    world.things.list = [];
    world.things.made = {};
    world.things.happened = [];
    setTable(world.things);
    for (const side of HAND_SIDES) world.things.handWas[side] = { p: handPoint(world, side), holds: null };
  },

  step(world: World, _inputs: Inputs, tick: number, ctx: Ctx) {
    const things = world.things;
    const clock = ctx.clock;
    things.happened = [];

    // 1. The game's happenings of the tick before (the game steps after the things).
    for (const e of world.game.happenings) show(world, e, tick, clock);

    // 2. The hands.
    for (const side of HAND_SIDES) {
      const hand = world.hands[side];
      const was = things.handWas[side];
      const now = handPoint(world, side);
      // The hands unit (src/hands) says where the held thing is and how fast the real hand moves. Until it
      // steps (a stand-in hand, a test that sets a wrist), the stand-in grip point of queries.ts is used.
      const more = world.hands.more?.[side];
      const held = hand.holds !== null && more?.thing ? more.thing : null;
      const byGrip = held !== null;
      let knockTick = was.knockTick;
      const grip = held ? (hand.holds === FAN_ID ? fanHoldOf(held) : held) : gripPoseOf(hand.wrist);
      const v: Vec3 = was.byGrip && more ? [more.v[0], more.v[1], more.v[2]] : [(now[0] - was.p[0]) * clock.tickHz, (now[1] - was.p[1]) * clock.tickHz, (now[2] - was.p[2]) * clock.tickHz];
      const w: Vec3 = was.byGrip && more ? [more.w[0], more.w[1], more.w[2]] : [0, 0, 0];
      const speed = Math.hypot(v[0], v[1], v[2]);
      if (speed > SIM.maxSpeed) for (let i = 0; i < 3; i++) v[i] *= SIM.maxSpeed / speed;
      if (was.holds !== hand.holds) {
        if (was.holds !== null) release(things, was.holds, v, w);
        if (hand.holds !== null) hold(things, hand.holds, side, grip, byGrip);
      }
      if (hand.holds !== null) carry(things, hand.holds, side, grip, byGrip);
      else if (was.holds === null) {
        // A knock the hands unit read from the real knuckles comes first; the stand-in reading of the
        // wrist is for a hand nobody steps. One knock is one knock: none again from the same hand at once.
        const told = world.hands.more?.knocks.find((k) => k.side === side);
        const free = was.knockTick === undefined || tick - was.knockTick >= Math.round(handsTuning.knockAgainSeconds * clock.tickHz);
        if (free && (told ? knockAt(things, side, told.at, told.speed) : readKnock(things, side, was.p, now, null, clock.tickHz))) knockTick = tick;
        pushWith(things, was.p, now, null, clock.tickHz);
      }
      things.handWas[side] = { p: now, holds: hand.holds, ...(byGrip ? { byGrip } : {}), ...(knockTick !== undefined ? { knockTick } : {}) };
    }

    // 3 and 4. Paths, then the free things.
    stepPaths(things, tick);
    stepFreeThings(things, clock);

    // 5. Liquids and strays.
    stepLiquids(things);
    bringBackStrays(things, tick, clock);
  },

  async build(stage: Stage, ctx: Ctx) {
    const { buildTable } = await import("./draw");
    buildTable(stage, ctx);
  },
  draw(world: Readonly<World>, frame: FrameInfo) {
    drawer?.(world, frame);
  },
};

/** Set by draw.ts when the browser has built the stand-ins. Nothing of the state lives here. */
let drawer: ((world: Readonly<World>, frame: FrameInfo) => void) | null = null;
export const setDrawer = (fn: typeof drawer) => {
  drawer = fn;
};
export { FAN_ID, potOf, stacksWorth };
