import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import { gameSystem } from "../../src/game/system";
import { cardsOf, FAN_ID, tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// Isolate the table boundary; touch-fold separately supplies the live receipts.
const path = (variant: string) => {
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
  const slots = [0, 1, 2, 3, 4];
  hands.moves = [{ do: "cards_past_line", cards: slots }];
  const row = cardsOf(things).filter(t => t.data.spot === "deck").slice(0, 5).reverse();
  expect(row).toHaveLength(5);
  row.forEach((t, slot) => {
    Object.assign(t.data, { seat: "You", spot: "row", faceUp: false, path: false, slot });
    t.p = [.02 + .022 * slot, config.seat.tableHeightM + .001, .08];
    t.asleep = true;
  });
  r.cardsSince = 300 - Math.round(config.game.commitSeconds * ctx.clock.tickHz);
  r.toldCards = row.map(t => t.id);
  r.seenCards = r.toldCards.slice().sort().join(",");
  const first = row[0];
  switch (variant) {
    case "later prompt": game.stepNumber++; break;
    case "different round": game.view = { ...game.view, round: "before_draw" }; break;
    case "no move": game.happenings = []; break;
    case "ten reclaimed": hands.right.holds = ten.id; break;
    case "short input": slots.pop(); break;
    case "input repeated": slots[0] = 1; break;
    case "duplicate slot": first.data.slot = 1; break;
    case "duplicate ID":
      first.id = r.toldCards[0] = row[1].id;
      r.seenCards = r.toldCards.slice().sort().join(",");
      break;
    case "reader order": r.toldCards.reverse(); break;
    case "reader missing": r.toldCards.pop(); break;
    case "stale dwell key": r.seenCards = ""; break;
    case "uncommitted": r.cardsSince++; break;
    case "no timer": r.cardsSince = -1; break;
    case "refused": r.refusedCards = r.seenCards; break;
    case "gripped card": hands.left.holds = first.id; break;
    case "gripped fan": hands.right.holds = FAN_ID; break;
    case "held": first.heldBy = "left"; break;
    case "awake": first.asleep = false; break;
    case "face up": first.data.faceUp = true; break;
    case "loose": first.data.spot = "loose"; break;
    case "behind": first.p[2] = .42; break;
  }
  step(301);
  return ten.data.path;
};

it("five matched slots at the full deadline return the ten", () => expect(path("matched")).toBe(true));
for (const v of ["later prompt", "different round", "no move", "ten reclaimed", "short input", "input repeated",
  "duplicate slot", "duplicate ID", "reader order", "reader missing", "stale dwell key", "uncommitted", "no timer",
  "refused", "gripped card", "gripped fan", "held", "awake", "face up", "loose", "behind"]) {
  it("no physical return: " + v, () => expect(path(v)).not.toBe(true));
}
