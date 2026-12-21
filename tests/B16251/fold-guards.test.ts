import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { stillInputs } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { gameSystem } from "../../src/game/system";
import { tableSystem } from "../../src/scenes/table";
import { makeThing } from "../../src/scenes/table/things";

// Constructed table boundary: the live pair separately proves the actual
// event order. Each row changes one condition of the table's two receipts.
const bench = (variant: string) => {
  const table = tableSystem();
  const { world: w, ctx } = createEngine({ seed: 5, mode: "live", autoplay: false, systems: [table, gameSystem()] });
  const { game, hands, things } = w;
  const r = hands.more.reader;
  const offer = makeThing(things, "stack", [-.065, config.seat.tableHeightM + .003, .074],
    { owner: "You", data: { spot: "pile" } });
  const his = makeThing(things, "stack", [.09, config.seat.tableHeightM + .003, -.07],
    { owner: "Sal", data: { spot: "pile" } });
  const step = (tick: number) => {
    w.tick = tick;
    table.step(w, stillInputs(tick, config), tick, ctx);
  };
  const start = game.view!;
  game.view = { ...start, turn: "You", handNumber: 1, stage: "after_draw", round: "after_draw",
    seats: { ...start.seats, You: { ...start.seats.You, inHand: true, folded: false } },
    player: { ...start.player, stacksPastTheLine: variant === "no credit" ? 0 : 1 } };
  game.stepNumber = 22;
  r.toldStacks = 1;
  r.seenStacks = offer.id;
  r.stacksSince = 5;
  hands.moves = variant === "no push" ? [] : [{ do: "push_stacks", stacks: 1 }];
  game.happenings = variant === "no refusal" ? [] : [
    { tick: 200, hand: 1, kind: "move_refused", tried: "push_stacks", reason: "too_few", words: "too few" },
  ];
  step(201);
  expect(offer.data.path).not.toBe(true);
  hands.moves = [];
  game.happenings = [];
  step(202);
  expect(offer.data.path).not.toBe(true);
  const before = game.view;
  game.view = { ...before, turn: "Sal", seats: { ...before.seats, You: { ...before.seats.You, folded: true, inHand: false } },
    player: { ...before.player, stacksPastTheLine: 0 } };
  game.stepNumber = variant === "later prompt" ? 24 : 23;
  const at = { tick: 202, hand: 1 };
  const fold: GameEvent = { ...at, kind: "move", seat: variant === "other fold" ? "Sal" : "You", round: "after_draw",
    move: "fold", stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null,
    foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null };
  game.happenings = variant === "refused X" ? [
    { ...at, kind: "move_refused", tried: "cards_past_line", reason: "not_now", words: "not now" },
  ] : [fold];
  hands.moves = [{ do: "cards_past_line", cards: [0, 1, 2, 3, 4] }];
  if (variant !== "no X") r.shortcutFoldTick = 202;
  switch (variant) {
    case "left": case "right": hands[variant].holds = offer.id; break;
    case "new ID": offer.id = r.seenStacks = "different.ten"; break;
    case "stale reader": r.seenStacks = "other.ten"; break;
    case "wrong count": r.toldStacks = 2; break;
    case "unsettled": r.unsettledStacks = 1; break;
    case "replaced": r.stacksSince++; break;
    case "awake": offer.asleep = false; break;
    case "pot": offer.data.spot = "pot"; break;
    case "claimed": offer.data.takeSince = 202; break;
    case "second stack": makeThing(things, "stack", [.08, .743, .08], { owner: "You", data: { spot: "pile" } }); break;
    case "deal": game.happenings.push({ ...at, kind: "deal_done", seatsDealt: [] }); break;
    case "stake": game.happenings.push({ ...at, kind: "keys_staked" }); break;
    case "pay": game.happenings.unshift({ ...at, kind: "money_spent", what: "hairspray", dollars: 20, stacks: 2, to: "house" }); break;
  }
  step(203);
  expect(his.owner).toBe("Sal");
  expect(his.data.path).not.toBe(true);
  return offer;
};

it("only after the accepted X, the confirmed ten starts its normal path home", () => {
  const t = bench("unchanged");
  expect(t.owner).toBe("You");
  expect(t.data).toMatchObject({ path: true, pathT0: 203, spot: "pile" });
});
for (const row of ["no credit", "no push", "no refusal", "later prompt", "other fold", "refused X", "no X",
  "left", "right", "new ID", "stale reader", "wrong count", "unsettled", "replaced", "awake", "pot",
  "claimed", "second stack", "deal", "stake", "pay"]) {
  it("no fold return: " + row, () => expect(bench(row).data.path).not.toBe(true));
}
