import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { qLying } from "../../src/scenes/table/kinds";
import { cardsOf, cardOfThing, FAN_ID, carry, heldPoseOf, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// Constructed table boundary, based on B16309. squeeze.test.ts supplies the real controller receipt.
const path = (side: "left" | "right", variant: string, changeAt = 300) => {
  const slots = [2], fan = [1, 3, 4];
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const ten = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const step = (tick: number) => {
    w.tick = tick;
    const input = stillInputs(tick, config);
    if (tick >= 300) {
      const raw = input.hands[side];
      raw.pinch = .30;
      raw.curl = [.6, .75, .95, .95, .95];
      if (tick === changeAt) switch (variant) {
        case "pinch band": raw.pinch = .55; raw.curl.fill(0); break;
        case "curl band": raw.pinch = 0; raw.curl.fill(.55); break;
        case "open": raw.pinch = 0; raw.curl.fill(0); break;
        case "release boundary": raw.pinch = .4; raw.curl.fill(.45); break;
        case "relaxed open": raw.curl.fill(.30); break;
        case "negative": raw.pinch = -.01; break;
        case "large": raw.pinch = 1.01; break;
        case "NaN": raw.pinch = NaN; break;
        case "infinity": raw.pinch = Infinity; break;
        case "short": raw.curl.pop(); break;
        case "extra": raw.curl.push(1); break;
        case "sparse": Reflect.deleteProperty(raw.curl, 1); break;
        case "missing": Reflect.deleteProperty(raw, "curl"); break;
        case "curl NaN": raw.curl[2] = NaN; break;
        case "curl infinity": raw.curl[3] = Infinity; break;
        case "curl negative": raw.curl[0] = -.01; break;
        case "curl large": raw.curl[4] = 1.01; break;
        case "tracking": raw.tracked = false; break;
        case "viewer gap": input.xrViewerGap = true; break;
        case "recovery": hands.more[side].recoveryStep = true; break;
        case "injected": raw.holds = FAN_ID; break;
      }
    }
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
  if (variant === "drift") five[1].p[0] += .005;
  if (variant === "lost fan") hands[side].tracked = false;
  if (variant === "release") hands[side].holds = null;
  step(301);
  if (ten.data.path === true) {
    expect(ten.data.pathT0).toBe(301);
    expect(five.filter((_, i) => !fan.includes(i)).every(t => t.data.spot === "discards")).toBe(true);
    expect(hands[side].holds).toBe(FAN_ID);
    expect(fan.every(i => five[i].data.spot === "fan" && five[i].heldBy === side)).toBe(true);
  }
  return ten.data.path;
};


for (const side of ["left", "right"] as const) {
  for (const variant of ["full squeeze", "pinch band", "curl band"]) {
    it(side + " keeps the existing grip via " + variant, () => expect(path(side, variant)).toBe(true));
  }
  for (const variant of ["drift", "lost fan", "release"]) {
    it(side + " rejects a changed fan: " + variant, () => expect(path(side, variant)).not.toBe(true));
  }
  for (const tick of [300, 301]) {
    for (const variant of ["open", "release boundary", "relaxed open", "negative", "large", "NaN", "infinity",
      "short", "extra", "sparse", "missing", "curl NaN", "curl infinity", "curl negative", "curl large",
      "tracking", "viewer gap", "recovery", "injected"]) {
      it(side + " rejects " + variant + " on " + tick, () => expect(path(side, variant, tick)).not.toBe(true));
    }
  }
}
