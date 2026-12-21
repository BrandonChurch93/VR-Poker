import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { qLying } from "../../src/scenes/table/kinds";
import { cardsOf, cardOfThing, FAN_ID, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// Constructed table boundary, based on B16281. felt.test.ts supplies the real controller receipt.
const path = (variant: string, slots = [2]) => {
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const ten = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const step = (tick: number) => {
    w.tick = tick;
    const input = stillInputs(tick, config);
    if (tick === 300) {
      if (variant === "injected") input.presses.push('move:{"do":"cards_past_line","cards":[2]}');
      if (variant === "gap") input.xrViewerGap = true;
      if (variant === "blocked") input.xrWatchBlocked = true;
      if (variant === "handover") input.xrHandoverAt = tick;
      if (variant === "pickup") input.hands.right.pendingPickup = ten.id;
      if (variant === "lost") input.hands.left.tracked = false;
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
    Object.assign(t.data, { seat: "You", spot: offered ? "loose" : "row", faceUp: false, path: false, slot: i });
    t.p = [(i - 2) * .08, config.seat.tableHeightM + .00015, offered ? -.08 : .38];
    t.where = "table";
    t.asleep = true;
    t.q = qLying(0, false);
  });
  const ids = slots.map(i => five[i].id);
  game.view = { ...game.view, seats: { ...game.view.seats, You: { ...game.view.seats.You, cards: dealt } } };
  game.pending = { actor: "You", what: "turn" };
  game.happenings = [];
  hands.moves = [];
  r.cardsSince = 300 - Math.round(config.game.commitSeconds * ctx.clock.tickHz);
  r.seenCards = ids.slice().sort().join(",");
  hands.reading = [{ sinceTick: r.cardsSince, commitTick: 300, input: { do: "cards_past_line", cards: slots.slice() } }];
  switch (variant) {
    case "absent": hands.reading = []; break;
    case "early": ++r.cardsSince; ++hands.reading[0].sinceTick; break;
    case "stale": --r.cardsSince; --hands.reading[0].sinceTick; break;
    case "deadline": ++hands.reading[0].commitTick; break;
    case "wrong pending": hands.reading[0].input = { do: "cards_past_line", cards: [1] }; break;
    case "prior grip": things.handWas.right.holds = FAN_ID; break;
    case "prior actor": game.pending = { actor: "Vince", what: "turn" }; break;
    case "prior move": hands.moves = [{ do: "push_stacks", stacks: 1 }]; break;
    case "already told": r.toldCards = ids.slice(); break;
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
  const rear = five[0], offered = five[2];
  switch (variant) {
    case "wrong deal": dealt.reverse(); break;
    case "owner": rear.owner = "Sal"; break;
    case "rank": rear.data.rank = -1; break;
    case "pose": rear.p[0] += .01; break;
    case "face": offered.data.faceUp = true; break;
    case "leftover pose": hands.more.left.thing = hands.left.wrist; break;
    case "wrong seat": rear.data.seat = "Sal"; break;
    case "duplicate": rear.data.slot = 2; break;
    case "duplicate id": rear.id = offered.id; break;
    case "not told": r.toldCards = []; break;
    case "extra told": r.toldCards.push(rear.id); break;
    case "wrong told": r.toldCards = [rear.id]; break;
    case "wrong seen": r.seenCards = rear.id; break;
    case "refused": r.refusedCards = offered.id; break;
    case "wrong slot": slots[0] = 1; break;
    case "extra slot": slots.push(2); break;
    case "late": r.cardsSince--; break;
    case "moving": rear.asleep = false; break;
    case "velocity": rear.v[0] = 1; break;
    case "crossing": rear.p[2] = -.08; break;
    case "gone": offered.p[2] = .38; break;
    case "path": rear.data.path = true; break;
    case "fan": rear.data.spot = "fan"; break;
    case "held": rear.heldBy = "left"; break;
    case "grip": hands.right.holds = FAN_ID; break;
    case "new loss": hands.left.tracked = false; break;
    case "recovery": hands.more.right.recoveryStep = true; break;
    case "closed": hands.more.left.awaitingOpen = true; break;
    case "extra": hands.moves.push({ do: "push_stacks", stacks: 1 }); break;
    case "wrong turn": game.pending = { actor: "Vince", what: "turn" }; break;
    case "missing turn": game.happenings = game.happenings.slice(0, 1); break;
    case "wrong step": game.stepNumber++; break;
    case "pot": game.view = { ...game.view, potStacks: game.view.potStacks + 1 }; break;
    case "not accepted": game.happenings = [{ tick: 300, hand: 1, kind: "move_refused", tried: "cards_past_line", reason: "not_now", words: "no" }]; break;
  }
  step(301);
  if (variant === "matched") {
    expect(ten.data.pathT0).toBe(301);
    expect(five.every(t => t.data.spot === "discards")).toBe(true);
  }
  return ten.data.path;
};

for (let mask = 1; mask < 31; mask++) {
  const slots = [0, 1, 2, 3, 4].filter(i => mask & (1 << i));
  it("returns the same ten for settled slots " + slots.join(","), () => {
    expect(path("matched", slots)).toBe(true);
  });
}

it.each([
  "absent", "early", "stale", "deadline", "wrong pending", "prior grip", "prior actor", "prior move", "already told",
  "injected", "gap", "blocked", "handover", "pickup", "lost",
  "wrong deal", "owner", "rank", "pose", "face", "leftover pose", "wrong seat", "duplicate", "duplicate id", "not told", "extra told", "wrong told",
  "wrong seen", "refused", "wrong slot", "extra slot", "late", "moving", "velocity", "crossing", "gone",
  "path", "fan", "held", "grip", "new loss", "recovery", "closed", "extra", "wrong turn", "missing turn",
  "wrong step", "pot", "not accepted",
])("no felt receipt: %s", variant => expect(path(variant)).not.toBe(true));
