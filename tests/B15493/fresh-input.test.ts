// Two independent live input traces. Same seed and route as B15483; neither
// case changes game state directly or supplies a scripted player move.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { gameSystem } from "../../src/game/system";
import { movesSystem } from "../../src/hands/moves";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { handsSystem } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { system as ui } from "../../src/ui/system";

const draw = { actor: "You", what: "draw" };

function playToBoundary() {
  const started = performance.now();
  const mouse = mouseHands(config, tablePort);
  const keys = pokerKeys();
  const queued: string[] = [];
  const engine = createEngine({
    seed: 5, mode: "live", autoplay: false,
    systems: [handsSystem(tablePort), movesSystem(tablePort), gameSystem(), ui],
    source: { name: "mouse", at(tick, world) {
      const input = mouse.at(tick, world);
      input.presses.push(...queued.splice(0));
      return input;
    } },
  });
  const w = engine.world;
  const letter = (key: "a" | "d") => {
    const stamp = keys.press(w, key);
    if (!stamp) throw Error("Illegal shortcut " + key + " at " + w.tick);
    queued.push(stamp);
  };
  const knock = (code: "Space" | "KeyK", down: boolean) => {
    if (down) expect(mouseTakesKey(w, code, false)).toBe(true);
    mouse.push(w.tick, { type: "key", code, down });
  };
  let answered = -1;
  while (w.tick < 1752) {
    const { pending, view, stepNumber } = w.game;
    if (!pending || !view) throw Error("Missing live game");
    if (pending.actor === "You" && answered !== stepNumber) {
      answered = stepNumber;
      if (pending.what === "ante" || (pending.what === "turn" && view.toCallStacks > 0)) letter("a");
      else if (pending.what === "turn") {
        knock("KeyK", true);
        engine.step(1);
        knock("KeyK", false);
      } else throw Error("Unexpected prompt " + pending.what);
    }
    engine.step(1);
  }
  expect(w.tick).toBe(1752);
  expect(w.game.pending).toEqual({ actor: "Donnie", what: "draw" });
  expect(w.game.stepNumber).toBe(17);
  expect(w.game.nextStepTick).toBe(1753);

  const trace = {
    contacts: [] as { tick: number; side: string }[],
    lifts: [] as { tick: number; side: string; struckAt: number }[],
    moves: [] as unknown[], refused: [] as unknown[],
    swaps: [] as { tick: number; count: number }[],
  };
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    for (const { side } of w.hands.more.knocks) trace.contacts.push({ tick, side });
    for (const { side, struckAt } of w.hands.more.knockMoves) trace.lifts.push({ tick, side, struckAt });
    for (const move of w.hands.moves) trace.moves.push({ tick, move });
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") trace.refused.push(e);
      if (e.kind === "cards_swapped" && e.seat === "You") trace.swaps.push({ tick: e.tick, count: e.count });
    }
  };
  const enterDraw = (early: boolean) => {
    if (early) knock("Space", true);
    step();
    if (early) knock("Space", false);
    step();
    expect(w.game.happenings).toContainEqual(expect.objectContaining({
      kind: "draw_turn_started", seat: "You", tick: 1753,
    }));
    expect(w.game.pending).toEqual(draw);
    expect(w.game.stepNumber).toBe(18);
    expect(w.game.view?.seats.You.swapped).toBeNull();
  };
  // Keep observing through the hand's recovery, including any late refusal.
  const finish = (tick: number, count: number) => {
    expect(w.game.pending).not.toEqual(draw);
    expect(w.game.view?.seats.You.swapped).toBe(count);
    for (let i = 0; i < 30; i++) step();
    console.log(JSON.stringify({ tick, count, trace, elapsedMs: performance.now() - started }));
    expect(trace.contacts).toHaveLength(1);
    expect(trace.lifts).toHaveLength(1);
    expect(trace.swaps).toEqual([{ tick, count }]);
    expect(trace.refused).toEqual([]);
  };
  return { w, keys, letter, knock, step, trace, enterDraw, finish };
}

it("D trades only card two on the exact lift tick of an out-of-turn Space", () => {
  const { w, keys, letter, step, trace, enterDraw, finish } = playToBoundary();
  enterDraw(true);
  // A digit toggles a mark, not a mouse gesture or a queued move.
  expect(keys.press(w, "2")).toBeNull();
  expect(keys.marks(w)).toEqual([1]);
  while (w.tick < 1773) step();
  expect(w.tick).toBe(1773);
  expect(w.game.pending).toEqual(draw);
  expect(w.game.stepNumber).toBe(18);
  expect(keys.marks(w)).toEqual([1]);
  expect(trace.contacts).toEqual([{ tick: 1771, side: "right" }]);
  expect(trace.lifts).toEqual([]);
  letter("d");
  step();
  finish(1773, 1);
  expect(trace.lifts).toEqual([{ tick: 1773, side: "right", struckAt: 1771 }]);
  expect(trace.moves).toEqual([{ tick: 1773, move: { do: "cards_past_line", cards: [1] } }]);
});

it("Space begun on my draw keeps all five exactly once on the physical lift", () => {
  const { w, knock, step, trace, enterDraw, finish } = playToBoundary();
  enterDraw(false);
  const down = w.tick;
  knock("Space", true);
  step();
  knock("Space", false);
  while (w.tick < down + 120 && !trace.lifts.length) step();
  expect(trace.contacts).toHaveLength(1);
  expect(trace.lifts).toHaveLength(1);
  const contact = trace.contacts[0]!;
  const lift = trace.lifts[0]!;
  expect(contact.tick).toBeGreaterThan(down);
  expect(lift.struckAt).toBe(contact.tick);
  expect(lift.side).toBe(contact.side);
  expect(lift.tick).toBeGreaterThan(contact.tick);
  finish(lift.tick, 0);
  expect(trace.moves).toEqual([{ tick: lift.tick, move: { do: "knock" } }]);
});
