import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { nightKeeper, readyForLobby } from "../src/capture/remember";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { CURLS, graspPose, pressPose, restPose, watchPose } from "../src/hands/poses";
import { jointsOf } from "../src/hands/skeleton";
import { trackedHands } from "../src/hands/sources/tracked";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { moneyOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { lerp3, qSlerp } from "../src/hands/math";

beforeAll(async () => { await readTheList(); });

for (const kind of ["roll", "stack", "fan"] as const) it(`tracked fingers leave with a ${kind} in the watch hand; no grip survives lamp zero or the next seat`, () => {
  const keeper = nightKeeper("live", () => null);
  const sit = () => startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false, memory: keeper.start() });
  const n = sit();
  const w = n.engine.world;
  const first = stillInputs(0, config);
  let left = restPose("left", config), right = restPose("right", config);
  const tracked = trackedHands(() => ({
    head: first.head,
    left: jointsOf("left", left, left.pinch, left.curl),
    right: jointsOf("right", right, right.pinch, right.curl),
  }), first);
  n.setSource(tracked);
  const presses: string[] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      presses.push(...w.hands.presses);
    }
  };
  for (let i = 0; i < 5400 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  step(90);
  const money = (which: "stack" | "roll") => moneyOf(w.things, "You").filter(t => t.kind === which).sort((a,b) => b.p[1]-a.p[1])[0]!;
  if (kind === "fan") {
    const m = mouseHands(config, tablePort);
    n.setSource(m);
    const [x, y] = m.screenOf(money("stack").p)!;
    m.push(w.tick, { type: "move", x, y });
    m.push(w.tick, { type: "down" });
    step(90);
    const [u, v] = m.screenOf([-0.04, tablePort.layout(w).feltY, 0.09])!;
    m.push(w.tick, { type: "move", x: u, y: v });
    step(50);
    m.push(w.tick, { type: "up" });
    for (let i = 0; i < 4800 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
    step(100);
    n.setSource(tracked);
  }
  const id = kind === "fan" ? "fan.You" : money(kind).id;
  const pose = graspPose("left", config, tablePort.shape(w, id)!);
  left = { ...pose, pinch: 0, curl: CURLS.open };
  step(25);
  left = { ...pose, pinch: 1, curl: kind === "fan" ? CURLS.pinchRest : CURLS.fist };
  step(30);
  expect(w.hands.left.holds).toBe(id);
  const up = watchPose(config, first.head.p);
  for (let i = 1; i <= 45; i++) {
    left = { ...left, p: lerp3(pose.p, up.p, i/45), q: qSlerp(pose.q, up.q, i/45) };
    step(1);
  }
  step(30);
  expect(w.ui.watchUp).toBe(true);
  right = pressPose(config, w.hands.left.wrist, "watch", 0);
  step(12);
  expect(w.ui.helpOpen).toBe(true);
  right = pressPose(config, w.hands.left.wrist, "leave", 0.07);
  step(12);
  right = pressPose(config, w.hands.left.wrist, "leave", 0);
  for (let i = 0; i < 130 && !w.game.view?.nightOver; i++) {
    expect(w.hands.left.holds).toBe(id);
    expect(w.things.list.filter(t => t.heldBy === "left" && (kind === "fan" ? t.kind === "card" : t.id === id))).toHaveLength(kind === "fan" ? 5 : 1);
    step(1);
  }
  expect(presses).toEqual(["watch.help", "watch.leave"]);
  expect(w.game.view?.nightEndReason).toBe("left");
  expect(w.hands.left.holds).toBe(id);
  const balance = w.game.view!.seats.You.dollars;
  for (let i = 0; i < 2400 && !w.game.over; i++) {
    step(1);
    expect(w.hands.left.holds).toBe(id);
  }
  expect(w.game.over).toBe(true);
  // LiveSource repeats the last pose after the farewell, even with the hand shut.
  const last = n.engine.lastInputs!;
  n.setSource({ name: "tracked", at: tick => ({ ...last, tick, presses: [] }) });
  step(1);
  expect(w.hands.left.holds).toBeNull();
  expect(w.things.list.some(t => t.heldBy === "left")).toBe(false);
  for (let i = 0; i < 480 && !readyForLobby(w, false); i++) step(1);
  expect(w.game.view!.seats.You.dollars).toBe(balance);
  expect(w.room.lamp.level).toBe(0);
  expect(keeper.keep(w)).toBe(true);
  const next = sit();
  next.engine.step(5);
  const fresh = next.engine.world;
  for (const a of [fresh, w]) {
    for (const side of ["left", "right"] as const) {
      const h = a.hands[side], m = a.hands.more[side];
      expect([h.holds, h.grip, h.gripBlend, m.thing, m.thingInHand, m.thingFrom, a.things.handWas[side].holds])
        .toEqual([null, null, 0, null, null, null, null]);
    }
    expect(a.things.list.filter(t => t.heldBy === "left" || t.heldBy === "right").map(t => t.id)).toEqual([]);
  }
}, 90_000);

it("neither named mouse grip can return on the repeated last frame", () => {
  const n = startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const m = mouseHands(config, tablePort);
  n.setSource(m);
  const step = (ticks: number) => n.engine.step(ticks);
  const key = (code: string, ticks = 1) => {
    m.push(w.tick, { type: "key", code, down: true });
    step(ticks);
    m.push(w.tick, { type: "key", code, down: false });
    step(1);
  };
  for (let i = 0; i < 5400 && w.game.pending?.actor !== "You"; i++) step(1);
  key("KeyW"); key("KeyH"); step(150);
  key("KeyL", 120); step(60);
  expect(w.game.view?.nightEndReason).toBe("left");
  key("KeyW"); step(50);
  for (const kind of ["roll", "glass"]) {
    const target = w.things.list.find(t => t.owner === "You" && t.kind === kind)!;
    const [x, y] = m.screenOf(target.p)!;
    m.push(w.tick, { type: "move", x, y });
    m.push(w.tick, { type: "down" });
    step(90);
    expect(w.hands[m.active()].holds).toBe(target.id);
    if (kind === "roll") {
      key("Tab");
      m.push(w.tick, { type: "up" });
      step(5);
    }
  }
  expect(w.game.over).toBe(false);
  for (let i = 0; i < 2400 && !w.game.over; i++) step(1);
  expect(w.game.over).toBe(true);
  const last = n.engine.lastInputs!;
  for (const side of ["left", "right"] as const) {
    expect(last.hands[side].holds).toBeTruthy();
    expect(w.hands[side].holds).toBe(last.hands[side].holds);
  }
  n.setSource({ name: "mouse", at: tick => ({ ...last, tick, presses: [] }) });
  for (let i = 0; i < 90; i++) {
    step(1);
    expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
    expect(w.things.list.some(t => t.heldBy === "left" || t.heldBy === "right")).toBe(false);
  }
}, 90_000);
