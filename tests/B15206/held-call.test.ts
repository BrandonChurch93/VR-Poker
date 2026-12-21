import assert from "node:assert/strict";
import { it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { mouseCode } from "../../src/hands/desktop-letters";
import { sub } from "../../src/hands/math";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands, mouseTakesKey } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { readTheList } from "../../src/sound/testing/listread";

// The opening from player-answer-path/mouse-delay. Here a key is pressed
// during each grip, and the second ten never crosses the line by hand.
it("keeps a full and a partial call open during a grip; only a fresh A completes it", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 23, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(room.aim, room.from),
  });
  const keys = pokerKeys(), presses: string[] = [], events: GameEvent[] = [];
  night.setSource({ name: "mouse", at(tick, world) {
    return { ...mouse.at(tick, world), presses: presses.splice(0) };
  } });
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const view = () => w.game.view!;
  const bank = () => [view().seats.You.stacks, view().potStacks];
  const physical = () => [worthOf(moneyOf(w.things, "You")), worthOf(potOf(w.things))];
  const holds = () => w.hands[mouse.active()].holds;
  function step(count = 1) {
    for (let i = 0; i < count; i++) {
      engine.step(1);
      events.push(...w.game.happenings);
    }
  }
  function until(done: () => boolean, limit = 5000) {
    while (!done() && limit-- > 0) step();
    assert(done(), JSON.stringify([w.tick, w.game.pending, holds(), w.hands.moves]));
  }
  let x = 0, y = -.2;
  function point(p: Vec3) {
    const xy = mouse.screenOf(p);
    assert(xy && xy.every(c => Math.abs(c) <= 1));
    const x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (xy[0] - x0) * i / 28;
      y = y0 + (xy[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
    step(18);
  }
  function take(id: string) {
    point(moneyOf(w.things, "You").find(t => t.id === id)!.p);
    mouse.push(w.tick, { type: "down" });
    step(90);
    assert.equal(holds(), id);
  }
  function putAcross(id: string) {
    point([-.04, tablePort.layout(w).feltY, .09]);
    assert.equal(holds(), id);
    mouse.push(w.tick, { type: "up" });
    until(() => w.hands.moves.some(m => m.do === "push_stacks"), 480);
  }
  function call() {
    // Printed A on an AZERTY keyboard must not switch the active hand.
    const e = { key: "a", code: "KeyQ", shiftKey: false };
    assert(!mouseTakesKey(w, mouseCode(e), false));
    const stamped = keys.press(w, e.key);
    assert(stamped);
    presses.push(stamped);
    step();
  }
  until(() => mine("ante"));
  step(120);
  take("stack.You.14");
  putAcross("stack.You.14");
  until(() => mine("turn"));
  step(60);
  mouse.push(w.tick, { type: "key", code: "Space", down: true });
  step(2);
  mouse.push(w.tick, { type: "key", code: "Space", down: false });
  until(() => w.hands.moves.some(m => m.do === "knock"), 240);
  until(() => mine("turn"));
  step(30);
  assert.equal(view().toCallStacks, 2);
  const before = bank(), prompt = w.game.stepNumber;
  function unchanged(credit: number) {
    assert(mine("turn"));
    assert.equal(w.game.stepNumber, prompt);
    assert.equal(view().player.stacksPastTheLine, credit);
    assert.deepEqual(bank(), before);
    assert.deepEqual(physical(), before);
    assert(!w.hands.moves.length && !w.hands.more.reader.afterChange);
  }
  function blocked(id: string, credit: number) {
    take(id);
    assert(tablePort.playerThingsBusy(w, "money"));
    const tick = w.tick;
    call();
    unchanged(credit);
    assert.equal(holds(), id);
    return tick;
  }
  const full = blocked("stack.You.12", 0);
  putAcross("stack.You.12");
  step(90);
  unchanged(1);
  const partial = blocked("stack.You.13", 1);
  // Explicit button-up over the pile, not a cancel or a second drag to the pot.
  mouse.push(w.tick, { type: "up" });
  for (let i = 0; i < 180; i++) {
    step();
    unchanged(1);
  }
  assert(!holds() && !tablePort.playerThingsBusy(w, "money"));
  assert.deepEqual(tablePort.pastTheLine(w).money, [{ id: "stack.You.12", units: 1 }]);
  const retry = w.tick;
  call();
  assert.deepEqual(w.hands.moves, [{ do: "push_stacks", stacks: 1 }]);
  assert.equal(w.game.stepNumber, prompt + 1);
  assert.deepEqual(bank(), [before[0] - 2, before[1] + 2]);
  assert.deepEqual(physical(), bank());
  until(() => mine("draw"));
  assert.deepEqual(events.flatMap(e => e.kind === "move_refused" ? [e.reason] : []), ["too_few"]);
  assert.deepEqual(events.flatMap(e => e.kind === "move" && e.seat === "You" && e.move === "call"
    ? [[e.tick, e.stacks, e.stacksSlidBack]] : []), [[retry, 2, 0]]);
  console.log({ full, partial, retry, before, next: w.game.pending, draw: w.tick, cash: bank() });
}, 30_000);
