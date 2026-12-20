import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { Vec3 } from "../src/core/world";
import { fakeTable } from "../src/hands/fake-table";
import { qAxis } from "../src/hands/math";
import { movesSystem } from "../src/hands/moves";
import type { TablePort } from "../src/hands/port";
import { HAND } from "../src/hands/skeleton";
import { handsSystem } from "../src/hands/system";
import { KINDS } from "../src/scenes/table/kinds";

const wait = Math.round(config.game.cardsSeenSeconds * config.clock.tickHz);
// Static reader fixture: five faces up the y axis, spaced 8 cm along x. At half distance
// to Vince the first face projects to +/-15.875 mm; the second starts at +24.125 mm.
function sight(kind: string, turn = 0, mirror = false) {
  const t = fakeTable(config), p = t.port;
  const blocker = "other-grip";
  const [x, y, z] = (KINDS[kind] ?? KINDS.card).size;
  const card = KINDS.card.size;
  let at: Vec3 = [0, 0, 0];
  const port: TablePort = {
    ...p,
    layout: w => ({ ...p.layout(w), menEyes: { Vince: [0, 1, 0], Sal: [0.5, 1, 0], Donnie: [0, -1, 0] } }),
    playerCards: w => p.playerCards(w).map(c => ({ ...c, heldBy: mirror ? "left" : "right", faceNormal: [0, 1, 0] })),
    shape(w, id) {
      if (id === blocker) return {
        id, kind, p: at, q: qAxis([0, 1, 0], turn), where: "hand", flat: KINDS[kind].flat,
        radius: x / 2, halfHeight: y / 2, flatHalf: [x / 2, z / 2],
      };
      const i = p.playerCards(w).findIndex(c => c.id === id);
      const s = p.shape(w, id);
      return !s || i < 0 ? s : { ...s, p: [0.08 * i, 0, 0], q: [0, 0, 0, 1], flatHalf: [card[0] / 2, card[2] / 2], halfHeight: card[1] / 2 };
    },
  };
  const hands = { ...handsSystem(p), step() {} };
  const engine = createEngine({ config, seed: 5, systems: [hands, t.system, movesSystem(port)] });
  t.dealRow(engine.world);
  const hand = engine.world.hands[mirror ? "right" : "left"];
  const palm = kind === "empty";
  hand.holds = palm ? null : blocker;
  hand.tracked = true;
  return (pos: Vec3, ticks = wait + 1) => {
    at = pos;
    if (palm) hand.wrist = { p: [at[0], at[1] - HAND.palmCollider[1], at[2] - HAND.palmCollider[2]], q: [0, 0, 0, 1] };
    const given: [number, string[]][] = [];
    for (let i = 0; i < ticks; i++) {
      for (const m of engine.step(1).hands.moves) if (m.do === "show_cards_to") given.push([i, [...m.men].sort()]);
    }
    return given;
  };
}

it("only the interior of an empty opposite palm screens a whole face", () => {
  expect(sight("empty")([0, 0.65, 0])).toEqual([[wait, ["Sal"]]]);
  expect(sight("empty")([-0.028, 0.65, 0])).toEqual([[wait, ["Sal", "Vince"]]]);
  expect(sight("empty")([0, 0.35, 0])).toEqual([[wait, ["Sal", "Vince"]]]);
});

it.each([false, true])("both joint lines of the palm, not the finger gaps (mirror %s)", mirror => {
  const palm = () => sight("empty", 0, mirror);
  // Half-depth at this distance is 15.58 mm, just inside the joint lines at +/-24 mm.
  for (const z of [-0.010, 0.006]) expect(palm()([0, 0.65, z])).toEqual([[wait, ["Sal"]]]);
  expect(palm()([0, 0.65, 0.030])).toEqual([[wait, ["Sal", "Vince"]]]);
});

it.each(["house_card", "ranking_card", "stack"])("%s hides only the first face from Vince, not Sal", kind => {
  const left = 0.02 - KINDS[kind].size[0] / 2;
  expect(sight(kind)([left, 0.5, 0])).toEqual([[wait, ["Sal"]]]);
});

it("one obstructed tick after 59 intervals restarts only Vince's clock", () => {
  const step = sight("house_card");
  const clear: Vec3 = [-0.12, 0.5, 0];
  expect(step(clear, wait)).toEqual([]);
  expect(step([-0.075, 0.5, 0], 1)).toEqual([[0, ["Sal"]]]);
  expect(step(clear, 2 * wait + 1)).toEqual([[wait, ["Vince"]]]);
});

it.each([
  ["near miss", -0.112, 0.5], ["part still visible", -0.09, 0.5],
  ["beyond the eye", 0, 1.1], ["behind the fan", 0, -0.1],
] as const)("does not veto a clear or partial view: %s", (_, x, y) => {
  expect(sight("house_card")([x, y, 0])).toEqual([[wait, ["Sal", "Vince"]]]);
});

it("uses oriented dimensions and ignores transparent and player-card proxies", () => {
  const at: Vec3 = [-0.075, 0.5, 0];
  expect(sight("house_card", Math.PI / 2)(at)).toEqual([[wait, ["Sal", "Vince"]]]);
  for (const kind of ["glass", "card"]) expect(sight(kind)([0, 0.5, 0])).toEqual([[wait, ["Sal", "Vince"]]]);
});
