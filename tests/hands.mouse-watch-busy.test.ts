import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { sub } from "../src/hands/math";
import { CURLS, pressPose, watchPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { mouseHands } from "../src/hands/sources/mouse";
import { trackedHands } from "../src/hands/sources/tracked";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function atWatch(early = false) {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  n.setSource(mouse);
  const presses: string[] = [];
  const lines: string[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      presses.push(...w.hands.presses);
      lines.push(...w.talk.started.map(l => l.lineId));
    }
  };
  const key = (code: string, down: boolean, focused = false) => mouse.push(w.tick, { type: "key", code, down, focused });
  const tap = (code: string) => { key(code, true); step(1); key(code, false); step(1); };
  const point = (p: Vec3) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
    mouse.push(w.tick, { type: "move", x, y });
    step(40);
  };
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  step(120);
  tap("KeyW");
  tap("KeyH");
  if (early) {
    for (let i = 0; i < 160 && !w.ui.helpOpen; i++) step(1);
  } else step(160);
  expect(w.ui.watchUp && w.ui.helpOpen).toBe(true);
  expect(presses).toEqual(["watch.help"]);
  return { w, mouse, presses, lines, step, key, tap, point, engine: n.engine };
}

function turnedWatch() {
  const d = atWatch();
  const { w, mouse, step } = d;
  const front = structuredClone(w.hands.head);
  const before = structuredClone(w.game.view);
  const drag = () => {
    mouse.push(w.tick, { type: "move", x: -0.97, y: 0.96 });
    mouse.push(w.tick, { type: "down" });
    mouse.push(w.tick, { type: "move", x: -0.54, y: 0.51 });
    mouse.push(w.tick, { type: "up" });
    step(1);
  };
  drag();
  const turned = structuredClone(w.hands.head);
  expect(turned.q).not.toEqual(front.q);
  return { ...d, front, before, turned, drag };
}

function returning() {
  const d = turnedWatch();
  const { w, key, step, presses, turned, front } = d;
  key("KeyR", true);
  step(Math.floor(config.clock.tickHz / 2));
  key("KeyR", false);
  step(100);
  expect(presses).toEqual(["watch.help"]);
  expect(w.hands.head).toEqual(turned);
  key("KeyR", true);
  step(config.clock.tickHz);
  expect(presses).toEqual(["watch.help"]);
  for (let i = 0; i < 160 && !presses.includes("watch.seat"); i++) step(1);
  expect(presses).toEqual(["watch.help", "watch.seat"]);
  expect(w.hands.head).toEqual(turned);
  key("KeyR", false);
  step(10);
  expect(w.hands.head.q).not.toEqual(turned.q);
  expect(w.hands.head.q).not.toEqual(front.q);
  return d;
}

for (const code of ["KeyL", "KeyR"]) {
  it.each([true, false])(`${code} release clears contact before it can finish (page cancel: %s)`, pageCancel => {
    const { w, key, mouse, step, presses, turned } = turnedWatch();
    key(code, true);
    const item = code === "KeyR" ? "seat" : "leave";
    for (let i = 0; i < 150 && moreOf(w).watch.touching !== item; i++) step(1);
    expect(moreOf(w).watch.touching).toBe(item);
    // Page blur: key-up then pointer cancellation one tick before the deadline.
    // Plain key-up: the final possible input before the recognizer runs.
    if (pageCancel) mouse.push(w.tick, { type: "down" });
    const elapsed = config.clock.tickHz - (pageCancel ? 1 : 0);
    step(elapsed - 1);
    expect(w.tick - moreOf(w).watch.touchingSince).toBe(elapsed);
    expect(presses).toEqual(["watch.help"]);
    key(code, false);
    if (pageCancel) mouse.push(w.tick, { type: "cancel" });
    step(1);
    expect(moreOf(w).watch.touching).toBeNull();
    step(130);
    expect(presses).toEqual(["watch.help"]);
    expect(w.game.view?.nightOver).toBe(false);
    expect(w.hands.head).toEqual(turned);
  }, 90_000);
}

function seatFired() {
  const d = turnedWatch();
  d.key("KeyR", true);
  for (let i = 0; i < 180 && !d.presses.includes("watch.seat"); i++) d.step(1);
  expect(d.presses).toEqual(["watch.help", "watch.seat"]);
  d.key("KeyR", false);
  return d;
}

it("an L held immediately after a pressed R leaves once after its own hold", () => {
  const { w, key, step, presses } = seatFired();
  key("KeyL", true);
  step(config.clock.tickHz);
  expect(presses).toEqual(["watch.help", "watch.seat"]);
  step(160);
  key("KeyL", false);
  step(80);
  expect(presses).toEqual(["watch.help", "watch.seat", "watch.leave"]);
  expect(w.game.view?.nightOver).toBe(true);
}, 90_000);

it("the first return tick honors a new drag even as the finger leaves R", () => {
  const { w, drag, step, turned, presses } = seatFired();
  drag();
  const chosen = structuredClone(w.hands.head);
  step(100);
  expect(w.hands.head).toEqual(chosen);
  expect(chosen.q).not.toEqual(turned.q);
  expect(presses).toEqual(["watch.help", "watch.seat"]);
}, 90_000);

it("a tracked seat hold cannot recenter the desktop even with R pending at the handoff", () => {
  const { w, engine, mouse, key, step, presses, turned } = turnedWatch();
  key("KeyR", true);
  step(3);
  const left = watchPose(config, turned.p);
  const right = pressPose(config, left, "seat", 0);
  const frame = {
    head: turned,
    left: jointsOf("left", left, 0, CURLS.loose),
    right: jointsOf("right", right, right.pinch, right.curl),
  };
  engine.setSource(trackedHands(() => frame, engine.lastInputs!));
  for (let i = 0; i < 180 && !presses.includes("watch.seat"); i++) step(1);
  expect(presses).toEqual(["watch.help", "watch.seat"]);
  engine.setSource(mouse);
  step(120);
  expect(w.hands.head).toEqual(turned);
  expect(moreOf(w).watch.touching).toBeNull();
  expect(presses).toEqual(["watch.help", "watch.seat"]);
}, 90_000);

it("a full watch seat hold returns the turned mouse eyes to room.v1, including across save/load", () => {
  const { w, mouse, step, tap, presses, front, before, engine } = returning();
  const { aim, from } = gameViews["room.v1"];
  const replay = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  replay.load(mouse.save());
  for (let i = 0; i < config.clock.tickHz; i++) {
    const expected = replay.at(w.tick, w);
    step(1);
    expect(engine.lastInputs).toEqual(expected);
    expect(w.hands.head.p).toEqual(front.p);
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  }
  expect(w.hands.head).toEqual(front);
  expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  tap("KeyH");
  step(120);
  expect(w.ui.helpOpen).toBe(false);
  expect(presses).toEqual(["watch.help", "watch.seat", "watch.help"]);
}, 90_000);

it("a fresh look during the watch seat return takes over without a later snap", () => {
  const { w, step, front, drag } = returning();
  step(20);
  const partial = structuredClone(w.hands.head);
  expect(partial.q).not.toEqual(front.q);
  drag();
  const chosen = structuredClone(w.hands.head);
  expect(chosen.q).not.toEqual(partial.q);
  step(120);
  expect(w.hands.head).toEqual(chosen);
  expect(chosen.q).not.toEqual(front.q);
}, 90_000);

for (const code of ["KeyL", "KeyR"]) {
  const action = code === "KeyL" ? "watch.leave" : "watch.seat";
  it(`${code} released during reach never starts a hold after key-up`, () => {
    const { w, key, step, presses } = atWatch();
    // Release on the way to ready, over the label, descending, and just at contact.
    for (const ticks of [1, 36, 48, 52, 54]) {
      step(130);
      key(code, true);
      step(ticks);
      key(code, false);
      for (let i = 1; i <= 100; i++) {
        step(1);
        expect(w.ui.hold, `released after ${ticks}, up +${i}`).toBeNull();
        expect(moreOf(w).watch.touching).toBeNull();
      }
    }
    expect(presses).toEqual(["watch.help"]);
    expect(w.game.view?.nightOver).toBe(false);
  }, 90_000);
  it(`${code} retried immediately after a tap has one continuous full-second hold`, () => {
    const { w, key, step, presses } = atWatch();
    step(130);
    key(code, true);
    step(1);
    key(code, false);
    key(code, true);
    for (let i = 0; i < 80 && !w.ui.hold; i++) step(1);
    const item = code === "KeyL" ? "leave" : "setSeat";
    const start = w.tick - 1;
    for (let i = 0; i < config.clock.tickHz; i++) {
      expect(w.ui.hold).toEqual({ item, fromTick: start });
      expect(presses).toEqual(["watch.help"]);
      step(1);
    }
    expect(presses).toEqual(["watch.help", action]);
    key(code, false);
    step(90);
    expect(presses).toEqual(["watch.help", action]);
    expect(w.game.view?.nightOver).toBe(code === "KeyL");
  }, 90_000);
  it(`${code} held as soon as help opens reaches the item once, after the tap`, () => {
    const { w, key, presses, step, lines } = atWatch(true);
    key(code, true);
    step(240);
    key(code, false);
    step(180);
    expect(presses).toEqual(["watch.help", action]);
    expect(w.game.view?.nightOver).toBe(code === "KeyL");
    expect(lines.filter(id => id.startsWith("E9."))).toHaveLength(code === "KeyL" ? 1 : 0);
  }, 90_000);
  it(`${code} released while the help finger is busy never presses later`, () => {
    const { w, key, presses, step } = atWatch(true);
    key(code, true);
    step(2);
    key(code, false);
    step(300);
    expect(presses).toEqual(["watch.help"]);
    expect(w.game.view?.nightOver).toBe(false);
  }, 90_000);
  it(`${code} held through an unrelated key release is still a single hold`, () => {
    const { w, key, presses, step, tap } = atWatch();
    key(code, true);
    step(50);
    tap(code === "KeyL" ? "KeyR" : "KeyL");
    step(160);
    key(code, false);
    step(80);
    expect(presses).toEqual(["watch.help", action]);
    expect(w.game.view?.nightOver).toBe(code === "KeyL");
  }, 90_000);
}

for (const kind of ["ranking_card", "house_card", "glass", "stack"] as const) {
  it(`W lowers the left wrist without acting on the ${kind} in the right hand`, () => {
    const { w, mouse, presses, step, tap, key, point } = atWatch();
    const thing = w.things.list.filter(t => t.kind === kind && (kind.endsWith("_card") || t.owner === "You"))
      .sort((a, b) => b.p[1] - a.p[1])[0];
    const before = structuredClone(w.game.view);
    point(thing.p);
    mouse.push(w.tick, { type: "down" });
    step(100);
    expect(w.hands.right.holds).toBe(thing.id);
    if (kind.endsWith("_card")) { tap("KeyF"); step(60); }
    if (kind === "ranking_card" || kind === "glass") {
      mouse.push(w.tick, { type: "cancel" });
      step(30);
    }
    expect(w.ui.watchUp).toBe(true);
    key("KeyL", true);
    step(110);
    key("KeyL", false);
    expect(presses).toEqual(["watch.help"]);
    tap("KeyW");
    step(90);
    expect(w.ui.watchUp).toBe(false);
    expect(w.ui.helpOpen).toBe(true);
    expect(w.hands.left.holds).toBeNull();
    expect(w.hands.right.holds).toBe(thing.id);
    tap("Tab");
    step(60);
    expect(mouse.active()).toBe("left");
    expect(w.hands.right.holds).toBe(thing.id);
    expect(w.hands.left.holds).toBeNull();
    expect(presses).toEqual(["watch.help"]);
    expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
    expect([...w.shop.orders, ...w.shop.held, ...w.shop.bought]).toEqual([]);
  }, 90_000);
}

it("the watch still lets the player leave during the deal, without waiting for another turn", () => {
  const { w, mouse, presses, step, tap, key, point } = atWatch();
  tap("KeyW");
  step(80);
  const stack = tablePort.playerMoney(w).filter(m => !m.pastLine && m.units === 1).sort((a, b) => b.p[1] - a.p[1])[0];
  point(stack.p);
  mouse.push(w.tick, { type: "down" });
  step(90);
  expect(w.hands[mouse.active()].holds).toBe(stack.id);
  point([-0.04, tablePort.layout(w).feltY, 0.09]);
  mouse.push(w.tick, { type: "up" });
  for (let i = 0; i < 320 && w.game.pending?.what === "ante"; i++) step(1);
  expect(w.game.pending?.actor).not.toBe("You");
  tap("KeyW");
  step(75);
  expect(w.ui.watchUp && w.ui.helpOpen).toBe(true);
  key("KeyL", true);
  let prior = w.game.pending;
  for (let i = 0; i < 200 && !presses.includes("watch.leave"); i++) {
    prior = w.game.pending;
    step(1);
  }
  key("KeyL", false);
  step(120);
  expect(prior).toMatchObject({ actor: "Sal", what: "deal" });
  expect(presses).toEqual(["watch.help", "watch.leave"]);
  expect(w.game.view?.nightOver).toBe(true);
}, 90_000);
