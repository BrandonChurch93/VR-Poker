import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { qLying } from "../../src/scenes/table/kinds";
import { cardsOf, cardOfThing, FAN_ID, holdPoseOf, poseFan, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// Constructed table boundary, based on B16267. split.test.ts supplies the real controller receipt.
const path = (variant: string, side: "left" | "right" = "right", faceUp = false) => {
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const ten = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const step = (tick: number) => {
    w.tick = tick;
    table.step(w, stillInputs(tick, config), tick, ctx);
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
  const before = game.view;
  game.view = { ...before, turn: "Sal", seats: { ...before.seats, You: { ...before.seats.You, folded: true, inHand: false } },
    player: { ...before.player, stacksPastTheLine: 0 } };
  game.stepNumber = 23;
  game.happenings = [{ tick: 300, hand: 1, kind: "move", seat: "You", round: "after_draw",
    move: "fold", stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null,
    foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null }];
  const slot = 2, slots = [slot];
  hands.moves = [{ do: "cards_past_line", cards: slots }];
  const five = cardsOf(things).filter(t => t.data.spot === "deck").slice(0, 5);
  const dealt = five.map(cardOfThing);
  const v = game.view;
  game.view = { ...v, seats: { ...v.seats, You: { ...v.seats.You, cards: dealt } } };
  five.forEach((t, i) => {
    t.owner = "You";
    Object.assign(t.data, { seat: "You", spot: i === slot ? "loose" : "fan", faceUp: false, path: false, slot: i });
  });
  const other = side === "left" ? "right" : "left";
  hands[side].holds = FAN_ID;
  const fan = poseFan(things, "You", holdPoseOf("You"), side);
  expect(fan).toHaveLength(4);
  const one = five[slot];
  one.p = [.04, config.seat.tableHeightM + .001, .06];
  one.where = "table";
  one.asleep = true;
  one.data.faceUp = faceUp;
  one.q = qLying(0, faceUp);
  r.cardsSince = 300 - Math.round(config.game.commitSeconds * ctx.clock.tickHz);
  r.toldCards = [one.id];
  r.seenCards = one.id;
  const first = fan[0];
  switch (variant) {
    case "wrong slot": slots[0] = 1; break;
    case "two slots": slots.push(3); break;
    case "duplicate slot": first.data.slot = slot; break;
    case "different deal": dealt.reverse(); break;
    case "missing card": dealt.pop(); break;
    case "another owner": first.owner = "Sal"; break;
    case "not told": r.toldCards = []; break;
    case "wrong told": r.toldCards = [first.id]; break;
    case "extra told": r.toldCards.push(first.id); break;
    case "wrong seen": r.seenCards = first.id; break;
    case "refused": r.refusedCards = one.id; break;
    case "early": r.cardsSince++; break;
    case "no clock": r.cardsSince = -1; break;
    case "behind": one.p[2] = .42; break;
    case "awake": one.asleep = false; break;
    case "row": one.data.spot = "row"; break;
    case "regripped": hands[other].holds = one.id; break;
    case "lost grip": hands[side].holds = null; break;
    case "two grips": hands[other].holds = FAN_ID; break;
    case "lost fan tracking": hands[side].tracked = false; break;
    case "lost free tracking": hands[other].tracked = false; break;
    case "wrong side": first.heldBy = other; break;
    case "missing grip": first.heldBy = null; break;
    case "not in hand": first.where = "table"; break;
    case "not fan": first.data.spot = "loose"; break;
    case "two across":
      first.data.spot = "loose";
      first.heldBy = null;
      first.asleep = true;
      first.where = "table";
      first.p = [.09, config.seat.tableHeightM + .001, .06];
      break;
  }
  step(301);
  if (variant === "matched") {
    expect(hands[side].holds).toBe(FAN_ID);
    expect(fan.every(t => t.heldBy === side && t.data.spot === "fan")).toBe(true);
    expect(one.data.spot).toBe("discards");
    expect(ten.data.pathT0).toBe(301);
  }
  return ten.data.path;
};

for (const side of ["left", "right"] as const) for (const up of [false, true]) {
  it(`one loose card, face ${up ? "up" : "down"}, ${side} fan intact`, () => {
    expect(path("matched", side, up)).toBe(true);
  });
}
for (const variant of ["wrong slot", "two slots", "duplicate slot", "different deal", "missing card", "another owner",
  "not told", "wrong told", "extra told", "wrong seen", "refused", "early", "no clock", "behind", "awake", "row",
  "regripped", "lost grip", "two grips", "lost fan tracking", "lost free tracking", "wrong side", "missing grip",
  "not in hand", "not fan", "two across"]) {
  it("no split return: " + variant, () => expect(path(variant)).not.toBe(true));
}
