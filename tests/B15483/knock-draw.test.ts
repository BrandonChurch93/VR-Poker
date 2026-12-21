// One input-boundary reproduction, not a browser or a full-room test. Seed and
// call/check route: hands.shortcuts.test.ts. No scripted moves or state edits.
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

it("a desktop knock begun before my draw cannot decide it for me", () => {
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
  const log = (event: string, detail: unknown = null) => console.log(JSON.stringify({
    event, tick: w.tick, step: w.game.stepNumber, pending: w.game.pending,
    due: w.game.nextStepTick, swapped: w.game.view?.seats.You.swapped, detail,
  }));
  const letter = (key: string) => {
    const stamped = keys.press(w, key);
    log(key, stamped);
    if (!stamped) throw Error("Not a legal key at this prompt: " + key);
    queued.push(stamped);
  };
  const knock = (code: "Space" | "KeyK", down: boolean) => {
    if (down) expect(mouseTakesKey(w, code, false)).toBe(true);
    log(code + (down ? " down" : " up"));
    mouse.push(w.tick, { type: "key", code, down });
  };
  const swaps: number[] = [];
  let draw = -1, strike = -1, lift = -1;
  const step = () => {
    const tick = w.tick;
    engine.step(1);
    for (const event of w.game.happenings) {
      if (event.kind === "draw_turn_started" && event.seat === "You") draw = event.tick;
      if (event.kind === "cards_swapped" && event.seat === "You") swaps.push(event.count);
      if (event.kind === "draw_turn_started" || event.kind === "cards_swapped" || event.kind === "move_refused")
        log("game", event);
    }
    if (w.hands.more.knocks.length) {
      strike = tick;
      log("contact", { tick, knocks: w.hands.more.knocks });
    }
    if (w.hands.more.knockMoves.length) {
      lift = tick;
      log("lift", { tick, knocks: w.hands.more.knockMoves });
    }
    if (w.hands.moves.length) log("reader", { tick, moves: w.hands.moves });
  };
  try {
    let answered = -1;
    while (w.tick < 12000 && !w.game.over) {
      const p = w.game.pending, view = w.game.view;
      if (!p || !view) throw Error("Missing live game");
      // Donnie precedes You. If he folded, open_draw itself starts our turn.
      const before = p.what === "open_draw" ? !view.seats.Donnie.inHand :
        p.what === "draw" && p.actor === "Donnie";
      if (before && w.game.nextStepTick === w.tick + 1) break;
      if (p.actor === "You" && answered !== w.game.stepNumber) {
        answered = w.game.stepNumber;
        if (p.what === "ante" || (p.what === "turn" && view.toCallStacks > 0)) letter("a");
        else if (p.what === "turn") {
          knock("KeyK", true);
          step();
          knock("KeyK", false);
        } else throw Error("Missed the fixed boundary before " + p.what);
      }
      step();
    }
    expect(w.tick).toBeLessThan(12000);
    expect(w.game.pending?.actor).not.toBe("You");
    expect(w.game.nextStepTick).toBe(w.tick + 1);
    expect(w.game.view?.seats.You.swapped).toBeNull();
    const down = w.tick;
    knock("Space", true);
    step();
    knock("Space", false);
    step();
    log("handoff");
    expect(w.game.pending).toEqual({ actor: "You", what: "draw" });
    expect(draw).toBe(down + 1);
    for (let i = 0; i < 120 && lift <= down; i++) step();
    log("before fresh D", { down, draw, strike, lift, swaps });
    expect(strike).toBeGreaterThan(draw);
    expect(lift).toBeGreaterThan(strike);
    expect(swaps, "the early Space must not keep all five").toEqual([]);
    expect(w.game.pending).toEqual({ actor: "You", what: "draw" });
    letter("d");
    step();
    expect(swaps).toEqual([0]);
    expect(w.game.pending).not.toEqual({ actor: "You", what: "draw" });
  } finally {
    log("end", { elapsedMs: performance.now() - started, draw, strike, lift, swaps });
  }
});
