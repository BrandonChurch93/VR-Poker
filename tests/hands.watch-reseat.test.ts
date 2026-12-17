// The watch works through the same input readers as the live page. A held
// click, a controller button, or a pose at the end of a night is not a
// request to buy, leave or grab something in the next one.
import { beforeAll, expect, it } from "vitest";
import { nightKeeper, readyForLobby } from "../src/capture/remember";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand } from "../src/core/headset";
import { stillInputs, type Pose } from "../src/core/world";
import { add, lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { pressPose, restPose, watchPose } from "../src/hands/poses";
import { handPoints, jointsOf } from "../src/hands/skeleton";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const first = stillInputs(0, config);
function visits() {
  const keeper = nightKeeper("live", () => null);
  const sit = () => startNight({
    mode: "live", preset: "night.first", seed: 1987, byHands: true,
    autoplay: false, memory: keeper.start(),
  });
  const night = sit();
  const { engine } = night, w = engine.world;
  const again = () => {
    expect(w.game.view?.nightEndReason).toBe("left");
    for (let i = 0; i < 2400 && !w.game.over; i++) engine.step(1);
    expect(w.game.over).toBe(true);
    const last = engine.lastInputs!;
    night.setSource({ name: "still", at: tick => ({ ...last, tick, presses: [] }) });
    for (let i = 0; i < 480 && !readyForLobby(w, false); i++) engine.step(1);
    expect(readyForLobby(w, false)).toBe(true);
    expect(w.room.lamp.level).toBe(0);
    expect(keeper.keep(w)).toBe(true);
    return sit();
  };
  return { night, again };
}

it("an unreleased shop click followed by tracked Leave cannot buy or open an item on the next mouse visit", () => {
  const { night, again } = visits();
  const w = night.engine.world;
  const step = (count: number) => night.engine.step(count);
  for (let i = 0; i < 5400 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending?.what).toBe("ante");
  const mouse = mouseHands(config, tablePort);
  night.setSource(mouse);
  const point = (p: Pose["p"]) => {
    const [x, y] = mouse.screenOf(p)!;
    mouse.push(w.tick, { type: "move", x, y });
    step(20);
  };
  const key = (code: string) => {
    for (const down of [true, false]) {
      mouse.push(w.tick, { type: "key", code, down });
      step(1);
    }
  };
  const pressTile = (press: string) => {
    const spot = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press);
    expect(spot, press).toBeTruthy();
    const [u, v, r, b] = spot!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (u + r) / 2, (v + b) / 2));
    step(10);
    mouse.push(w.tick, { type: "down" });
    step(8);
  };
  point(w.things.list.find(t => t.kind === "house_card")!.p);
  step(20);
  mouse.push(w.tick, { type: "down" });
  step(60);
  key("KeyF"); step(60);
  key("Tab"); step(10);
  mouse.push(w.tick, { type: "up" });
  step(30);
  expect(cardStateOfWorld(w).open).toBe(true);
  pressTile("shop.category:Fun and games");
  mouse.push(w.tick, { type: "up" });
  step(90);
  pressTile("shop.tile:boombox");
  step(20);
  expect(cardStateOfWorld(w).selectedItemId).toBe("boombox");

  // No mouse-up. Switch to tracked finger joints and leave using the watch.
  const up = watchPose(config, first.head.p);
  let right = restPose("right", config);
  const xr = headsetSource(() => ({
    head: first.head,
    left: { ...noHeadsetHand(), joints: jointsOf("left", up, up.pinch, up.curl) },
    right: { ...noHeadsetHand(), joints: jointsOf("right", right, right.pinch, right.curl) },
  }), night.engine.lastInputs!);
  night.setSource(xr);
  step(60);
  expect(w.ui.watchUp).toBe(true);
  right = pressPose(config, w.hands.left.wrist, "watch", 0);
  step(12);
  expect(w.ui.helpOpen).toBe(true);
  right = pressPose(config, w.hands.left.wrist, "leave", 0.07);
  step(12);
  right = pressPose(config, w.hands.left.wrist, "leave", 0);
  step(130);
  const next = again(), a = next.engine.world;
  const fresh = mouseHands(config, tablePort);
  next.setSource(fresh);
  for (let i = 0; i < 120; i++) {
    next.engine.step(1);
    expect(a.hands.presses).toEqual([]);
    expect(cardStateOfWorld(a)).toMatchObject({ open: false, selectedItemId: null, detailFocus: null });
    expect([a.hands.left.holds, a.hands.right.holds]).toEqual([null, null]);
    expect(a.things.list.some(t => t.kind === "boombox")).toBe(false);
  }
  const [x, y] = fresh.screenOf(a.things.list.find(t => t.kind === "house_card")!.p)!;
  fresh.push(a.tick, { type: "move", x, y });
  next.engine.step(40);
  fresh.push(a.tick, { type: "down" });
  next.engine.step(60);
  expect(cardStateOfWorld(a).open).toBe(true);
}, 90_000);

it("two controllers: the visible fingertip taps Help, holds Leave, then taps once on a new visit", () => {
  const { night, again } = visits();
  const frame = (wrist: Pose) => ({
    grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q },
    trigger: 0, squeeze: 0, joints: null,
  });
  let left: Pose = restPose("left", config), right: Pose = restPose("right", config);
  const source = () => headsetSource(() => ({ head: first.head, left: frame(left), right: frame(right) }), first);
  let n = night, w = n.engine.world, xr = source();
  n.setSource(xr);
  const events: [number, string][] = [];
  const step = (count: number) => {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      for (const press of w.hands.presses) events.push([w.tick, press]);
      if (w.hands.left.holds || w.hands.right.holds) throw new Error("unexpected controller grip");
    }
  };
  const move = (pose: Pose) => {
    const start = right;
    for (let i = 1; i <= 18; i++) {
      right = { p: lerp3(start.p, pose.p, i / 18), q: qSlerp(start.q, pose.q, i / 18) };
      step(1);
    }
    step(8);
  };
  // An unpressed controller has a curled index. Aim what is actually shown,
  // rather than placing its wrist as if the player had a straight finger.
  const aim = (item: "watch" | "leave", off: number) => {
    const p = pressPose(config, w.hands.left.wrist, item, off);
    const c = controllerHand("right", frame(p), first.hands.right);
    const target = handPoints("right", p, p.pinch, p.curl).tips[1];
    const shown = handPoints("right", p, c.pinch, c.curl).tips[1];
    return { p: add(p.p, sub(target, shown)), q: p.q };
  };
  const show = () => {
    left = watchPose(config, first.head.p);
    step(40);
    expect(xr.kinds()).toEqual({ left: "controller", right: "controller" });
    expect(w.ui.watchUp).toBe(true);
  };
  const tap = () => {
    move(aim("watch", 0.07));
    move(aim("watch", 0));
    expect(w.ui.helpOpen).toBe(true);
    move(aim("watch", 0.07));
  };
  for (let i = 0; i < 5400 && w.game.pending?.actor !== "You"; i++) step(1);
  expect(w.game.pending?.what).toBe("ante");
  show();
  move(pressPose(config, w.hands.left.wrist, "watch", 0));
  expect(moreOf(w).watch.touching).toBeNull();
  expect(events).toEqual([]);
  tap();
  move(aim("leave", 0.07));
  move(aim("leave", 0));
  expect(moreOf(w).watch.touching).toBe("leave");
  const since = moreOf(w).watch.touchingSince;
  step(120);
  expect(events.map(e => e[1])).toEqual(["watch.help", "watch.leave"]);
  expect(events[1]![0] - 1 - since).toBe(config.clock.tickHz);
  n = again();
  w = n.engine.world;
  left = restPose("left", config);
  right = restPose("right", config);
  xr = source();
  n.setSource(xr);
  events.length = 0;
  step(120);
  expect(events).toEqual([]);
  expect(w.ui.helpOpen).toBe(false);
  show();
  // Lift clear of the face before approaching. Crossing it would be a tap.
  const hover = aim("watch", 0.07);
  move({ p: add(hover.p, [0.12, 0, 0]), q: hover.q });
  expect(events).toEqual([]);
  tap();
  expect(events.map(e => e[1])).toEqual(["watch.help"]);
}, 90_000);
