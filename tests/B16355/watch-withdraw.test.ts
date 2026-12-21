import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

// B16340's stepped seat. No state writes, scripted hands or injected moves.
function atTurn() {
  const n = startNight({ preset: "night.first", mode: "live", seed: 1103960688, byHands: true, autoplay: false });
  const w = n.engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  const pressed: string[] = [];
  n.setSource({ name: "mouse", at(tick, world) {
    const input = mouse.at(tick, world);
    return pressed.length ? { ...input, presses: [...input.presses, ...pressed.splice(0)] } : input;
  } });
  const presses: string[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      presses.push(...w.hands.presses.filter(p => p.startsWith("watch.")));
    }
  };
  const push = (code: string, down: boolean) => {
    expect(mouseTakesKey(w, code, false)).toBe(true);
    mouse.push(w.tick, { type: "key", code, down });
  };
  const tap = (code: string) => { push(code, true); step(3); push(code, false); step(1); };
  step(3813);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const ante = pokerKeys().press(w, "a");
  expect(ante).toBeTruthy();
  pressed.push(ante!);
  step(4777 - w.tick);
  expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
  expect(w.hands.autoplay).toBe(false);
  tap("KeyW");
  step(4831 - w.tick);
  expect(w.ui.watchUp).toBe(true);
  const help = () => {
    const open = w.ui.helpOpen;
    tap("KeyH");
    for (let i = 0; i < 160 && w.ui.helpOpen === open; i++) step(1);
    expect(w.ui.helpOpen).toBe(!open);
    expect(moreOf(w).watch.touching).toBe("watch");
    expect(w.ui.helpSince).toBe(w.tick - 1);
    return w.ui.helpSince;
  };
  const state = () => (mouse.save() as { s: {
    watchUp: boolean; watchAway?: boolean; right: { mode: string; line: { ticks: number }[]; lineTick: number };
  } }).s;
  const opening = help();
  step(20);
  return { w, mouse, opening, state, pushes: presses, help, push, step, tap };
}

it("W at closing contact +21 lowers once, only after the entire right-hand return", () => {
  const { w, opening, state, pushes, help, push, step, tap } = atTurn();
  const turn = w.game.stepNumber, close = help();
  step(20); // The world is already one tick past the event after engine.step(1).
  const requested = w.tick, { right, watchAway } = state();
  const remaining = right.line.reduce((sum, phase) => sum + phase.ticks, 0) - right.lineTick;
  console.log({ opening, close, requested, remaining, phases: right.line.length, touching: moreOf(w).watch.touching });
  expect(requested - close).toBe(21);
  expect(watchAway).toBe(true);
  expect(right.mode).toBe("reach");
  expect(remaining).toBeGreaterThan(3);
  push("KeyW", true);
  for (let i = 0; i < remaining; i++) {
    if (i === 3) push("KeyW", false);
    step(1);
    expect(state().watchUp && w.ui.watchUp).toBe(true);
    expect(w.ui.helpOpen).toBe(false);
  }
  expect(state().right).toMatchObject({ mode: "free", line: [] });
  expect(moreOf(w).watch.touching).toBeNull();
  const free = w.tick;
  step(1);
  const firstFreeUp = state().watchUp;
  step(180);
  const sounds = w.sound.events.filter(e => e.id === "watch.button" && e.action === "play").map(e => e.tick);
  console.log({ free, firstFreeUp, settledUp: w.ui.watchUp, pushes, sounds, pending: w.game.pending });
  expect(pushes).toEqual(["watch.help", "watch.help"]);
  expect(sounds).toEqual([opening, close]);
  expect(w.game.stepNumber).toBe(turn);
  expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
  expect(w.ui.helpOpen).toBe(false);
  expect([firstFreeUp, w.ui.watchUp]).toEqual([false, false]);
  tap("KeyW"); step(90);
  expect(w.ui.watchUp).toBe(true);
  tap("KeyW"); step(90);
  expect(w.ui.watchUp).toBe(false);
  expect(pushes).toHaveLength(2);
}, 90_000);

it("no automatic lower, no interrupted approach or opening tap, no stale request after newer input", () => {
  const { w, mouse, state, pushes, help, step, tap } = atTurn();
  tap("KeyW"); // opening, not closing
  step(100);
  expect(w.ui.watchUp && w.ui.helpOpen).toBe(true);
  tap("KeyH");
  tap("KeyW"); // still approaching
  step(150);
  expect(w.ui.watchUp).toBe(true);
  expect(w.ui.helpOpen).toBe(false);
  for (const next of ["none", "cancel", "pointer", "wheel", "Tab", "KeyL", "KeyR", "KeyW", "KeyH"]) {
    help(); step(100); help(); step(20);
    expect(state().watchAway).toBe(true);
    if (next !== "none") tap("KeyW");
    if (next === "cancel") mouse.push(w.tick, { type: "cancel" }); // blur, pagehide, hidden
    else if (next === "pointer") {
      mouse.push(w.tick, { type: "down" });
      mouse.push(w.tick, { type: "up" });
    } else if (next === "wheel") mouse.push(w.tick, { type: "wheel", dy: 120 });
    else if (next !== "none") tap(next);
    step(180);
    expect(w.ui.watchUp, next).toBe(true);
    expect(w.ui.helpOpen, next).toBe(next === "KeyH");
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
  }
  expect(pushes).toEqual(Array(21).fill("watch.help"));
}, 90_000);
