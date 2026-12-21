// B15501: same live engine boundary as B15493. No browser or direct world
// edits. "cancel" is the event main.ts forwards on blur after releasing keys.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { gameSystem } from "../../src/game/system";
import { movesSystem } from "../../src/hands/moves";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { handsSystem, moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { system as ui } from "../../src/ui/system";

it.each([false, true])("H during watch withdrawal: focus cancel=%s", (cancel) => {
  const mouse = mouseHands(config, tablePort);
  const engine = createEngine({
    seed: 5, mode: "live", autoplay: false, source: mouse,
    systems: [handsSystem(tablePort), movesSystem(tablePort), gameSystem(), ui],
  });
  const w = engine.world;
  const presses: string[] = [];
  const changes: number[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      const wasOpen = w.ui.helpOpen;
      engine.step(1);
      presses.push(...w.hands.presses);
      if (w.ui.helpOpen !== wasOpen) changes.push(w.tick);
    }
  };
  const tap = (code: "KeyW" | "KeyH") => {
    expect(mouseTakesKey(w, code, false)).toBe(true);
    mouse.push(w.tick, { type: "key", code, down: true });
    step(1);
    mouse.push(w.tick, { type: "key", code, down: false });
    step(1);
  };
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) step(1);
  step(120);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const prompt = w.game.stepNumber;
  tap("KeyW");
  step(120);
  tap("KeyH");
  for (let i = 0; i < 160 && !w.ui.helpOpen; i++) step(1);
  expect(w.ui.helpOpen).toBe(true);
  expect(moreOf(w).watch.touching).toBe("watch");
  // Wait for the first tick OFF the dial, not just an arbitrary delay after H.
  for (let i = 0; i < 80 && moreOf(w).watch.touching === "watch"; i++) step(1);
  expect(moreOf(w).watch.touching).toBeNull();
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  tap("KeyH");
  // Read a snapshot only: prove this was a deferred tap, not a put-down,
  // an already-started second reach, or a held R/L command.
  expect(mouse.save()).toMatchObject({ s: { watchAway: true, helpWaits: true } });
  expect(presses).toEqual(["watch.help"]);
  const queued = w.tick;
  if (cancel) mouse.push(w.tick, { type: "cancel" });
  step(180);
  const settled = { open: w.ui.helpOpen, presses: [...presses], changes: [...changes] };
  const fresh = w.tick;
  tap("KeyH");
  step(180);
  console.log({ cancel, queued, fresh, settled, changes, presses, open: w.ui.helpOpen });
  expect(w.game.stepNumber).toBe(prompt);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect(w.ui.watchUp).toBe(true);
  expect(settled.open).toBe(cancel);
  expect(settled.presses).toEqual(cancel ? ["watch.help"] : ["watch.help", "watch.help"]);
  expect(settled.changes).toHaveLength(settled.presses.length);
  expect(presses).toEqual([...settled.presses, "watch.help"]);
  expect(changes).toHaveLength(presses.length);
  expect(changes[changes.length - 1]).toBeGreaterThan(fresh);
  expect(w.ui.helpOpen).toBe(!cancel);
}, 60_000);
