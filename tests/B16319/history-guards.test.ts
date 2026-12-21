import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { qLying } from "../../src/scenes/table/kinds";
import { cardsOf, cardOfThing, FAN_ID, carry, heldPoseOf, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// B16309 table boundary, not a simulated controller run. Here the only
// cards not across are in the fan. two-across.test.ts supplies live input.
const path = (variant: string, side: "left" | "right", slots: number[]) => {
  const fan = [0, 1, 2, 3, 4].filter(i => !slots.includes(i));
  const other = side === "right" ? "left" : "right";
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const ten = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const step = (tick: number) => {
    w.tick = tick;
    const input = stillInputs(tick, config);
    if (tick >= 300) input.hands[side].pinch = 1;
    if (variant === "named fan" && tick === 300) input.hands[side].holds = FAN_ID;
    if (variant === "named free" && tick === 301) input.hands[other].holds = null;
    table.step(w, input, tick, ctx);
  };
  const start = game.view!;
  game.view = { ...start, turn: "You", handNumber: 1, stage: "after_draw", round: "after_draw",
    seats: { ...start.seats, You: { ...start.seats.You, inHand: true, folded: false } },
    player: { ...start.player, stacksPastTheLine: 1 } };
  game.stepNumber = 22;
  r.toldStacks = 1;
  r.seenStacks = ten.id;
  r.stacksSince = 5;
  hands.moves = [{ do: "push_stacks", stacks: 1 }];
  game.happenings = [
    { tick: 200, hand: 1, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "too few" },
  ];
  step(201);
  expect(ten.data.path).not.toBe(true);
  const five = cardsOf(things).filter(t => t.data.spot === "deck").slice(0, 5);
  const dealt = five.map(cardOfThing);
  five.forEach((t, i) => {
    t.owner = "You";
    const offered = slots.includes(i);
    Object.assign(t.data, { seat: "You", spot: fan.includes(i) ? "fan" : "loose", faceUp: false, path: false, slot: i });
    t.p = [(i - 2) * .08, config.seat.tableHeightM + .00015, offered ? -.08 : .38];
    t.where = "table";
    t.asleep = true;
    t.q = qLying(0, false);
  });
  const palm = { p: [side === "right" ? .18 : -.18, 1.05, .56] as [number, number, number], q: qLying(0, true) };
  hands[side].holds = FAN_ID;
  hands[side].grip = "pinch";
  hands.more[side].thing = palm;
  hands.more[side].thingInHand = { p: [0, 0, 0], q: qLying(0, true) };
  hands[side].wrist = palm;
  things.handWas[side].holds = FAN_ID;
  things.handWas[side].byGrip = true;
  carry(things, FAN_ID, side, heldPoseOf(things, FAN_ID, palm));
  const ids = slots.map(i => five[i].id);
  game.view = { ...game.view, seats: { ...game.view.seats, You: { ...game.view.seats.You, cards: dealt } } };
  game.pending = { actor: "You", what: "turn" };
  game.happenings = [];
  hands.moves = [];
  r.cardsSince = 300 - Math.round(config.game.commitSeconds * ctx.clock.tickHz);
  r.seenCards = ids.slice().sort().join(",");
  hands.reading = [{ sinceTick: r.cardsSince, commitTick: 300, input: { do: "cards_past_line", cards: slots.slice() } }];
  const grip = hands.more[side], free = hands.more[other];
  if (variant !== "no history") {
    grip.grabbedAt = 100;
    free.grabbedAt = r.cardsSince - 12;
    free.letGoAt = r.cardsSince;
    free.lastHeld = ids[0]; // not necessarily the highest numbered slot
  }
  switch (variant) {
    case "negative": grip.grabbedAt = -1; break;
    case "fractional fan": grip.grabbedAt += .5; break;
    case "fractional pull": free.grabbedAt += .5; break;
    case "fractional release": free.letGoAt -= .5; break;
    case "invalid pull": free.grabbedAt = NaN; break;
    case "invalid fan": grip.grabbedAt = -Infinity; break;
    case "invalid release": free.letGoAt = NaN; break;
    case "same grab": grip.grabbedAt = free.grabbedAt; break;
    case "stale grab": grip.grabbedAt = free.grabbedAt + 1; break;
    case "same release": free.letGoAt = free.grabbedAt; break;
    case "stale release": free.letGoAt = free.grabbedAt - 1; break;
    case "during count": free.letGoAt++; break;
    case "wrong card": free.lastHeld = five[fan[0]].id; break;
    case "wrong object": free.lastHeld = ten.id; break;
    case "missing release": free.lastHeld = null; break;
    case "no prior grip": delete things.handWas[side].byGrip; break;
    case "no reading": hands.reading = []; break;
  }
  step(300);
  expect(ten.data.path).not.toBe(true);
  const before = game.view;
  game.view = { ...before, turn: "Sal", turnStartedTick: 300, seats: { ...before.seats,
    Sal: { ...before.seats.Sal, inHand: true, folded: false },
    You: { ...before.seats.You, folded: true, inHand: false } },
    player: { ...before.player, stacksPastTheLine: 0 } };
  game.stepNumber = 23;
  game.pending = { actor: "Sal", what: "turn" };
  game.happenings = [{ tick: 300, hand: 1, kind: "move", seat: "You", round: "after_draw",
    move: "fold", stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null,
    foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null },
    { tick: 300, hand: 1, kind: "turn_started", seat: "Sal", round: "after_draw", toCallStacks: 0,
      toCallDollars: 0, mayCheck: true, mayBet: true, mayRaise: false, raisesLeft: 1, playersFirstTurnFacingABet: false }];
  hands.reading = [];
  hands.moves = [{ do: "cards_past_line", cards: slots }];
  r.toldCards = ids;
  switch (variant) {
    // Each of these four would still be valid in isolation on tick 301.
    case "changed fan grab": grip.grabbedAt++; break;
    case "changed free grab": free.grabbedAt++; break;
    case "changed release": free.letGoAt--; break;
    case "changed card": free.lastHeld = ids[1]; break;
    case "lost release": free.lastHeld = null; break;
    case "lost tracking": hands[other].tracked = false; break;
    case "drift": five[fan[0]].p[0] += .01; break;
    case "moved offered": five[slots[0]].asleep = false; break;
    case "wrong order": r.toldCards = ids.slice().reverse(); break;
    case "extra payment": hands.moves.push({ do: "push_stacks", stacks: 1 }); break;
    case "not accepted": game.happenings = [{ tick: 300, hand: 1, kind: "move_refused", tried: "cards_past_line", reason: "not_now", words: "no" }]; break;
  }
  step(301);
  if (variant === "matched") {
    expect(ten.data.pathT0).toBe(301);
    expect(five.filter((_, i) => !fan.includes(i)).every(t => t.data.spot === "discards")).toBe(true);
    expect(hands[side].holds).toBe(FAN_ID);
    expect(fan.every(i => five[i].data.spot === "fan" && five[i].heldBy === side)).toBe(true);
  }
  return ten.data.path;
};

for (const side of ["left", "right"] as const) {
  for (let mask = 1; mask < 31; mask++) {
    const slots = [0, 1, 2, 3, 4].filter(i => mask & (1 << i));
    if (slots.length < 2) continue;
    it(side + " holds the remainder after crossing " + slots, () => {
      expect(path("matched", side, slots)).toBe(true);
    });
  }
  it.each([
    "no history", "negative", "fractional fan", "fractional pull", "fractional release",
    "invalid pull", "invalid fan", "invalid release", "same grab", "stale grab", "same release",
    "stale release", "during count", "wrong card", "wrong object", "missing release", "no prior grip",
    "no reading", "named fan", "named free", "changed fan grab", "changed free grab", "changed release",
    "changed card", "lost release", "lost tracking", "drift", "moved offered", "wrong order",
    "extra payment", "not accepted",
  ])(side + " rejects %s", variant => expect(path(variant, side, [0, 2])).not.toBe(true));
}
