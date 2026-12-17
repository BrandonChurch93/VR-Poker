// THE NIGHT'S END WITH CHANGE UNDER WAY, PLAYED (the lead's B9420, B9430, Dec 16, 2026; src/scenes/table/terminal.ts).
// The night and the hands are those of tests/hands.spent-exit.test.ts (the wrist guide's builder's harness, copied
// here unedited to the leave: seed 1987, live, tracked fingers; four things bought by the mouse; the spent roll
// gripped by the watch hand; the leave pressed on the watch). What differs: the watch hand OPENS a counted number of
// ticks after the leave is taken, so the dealer's "break a roll" is under way when the night ends.
//   345 ticks: on the last lit tick his five stacks of change are in the air on their ways, the roll away.
//   400 ticks: on the last lit tick the five are in the dealer's hand, his action written on them, the roll away.
// ASKED of both: on the first dark tick (the lobby's) no stack or roll is in a man's hand, in the air, on a way or
// in a hand; his stacks that lie are the game's dollars; and 520 ticks on, nothing of any money differs.
// Ticks are counted; no wall time is read. MEASURED in Node. NOT HERE: anything seen or heard; a headset.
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
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";


beforeAll(async () => { await readTheList(); });

const leaveWithTheRollLetGo = (openAfter: number) => {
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
  const m = mouseHands(config, tablePort);
  n.setSource(m);
  const point = (p: typeof left.p) => {
    const [x,y] = m.screenOf(p)!;
    m.push(w.tick, { type: "move", x, y });
    step(20);
  };
  const key = (code: string) => {
    for (const down of [true, false]) {
      m.push(w.tick, { type: "key", code, down });
      step(1);
    }
  };
  const click = (press: string) => {
    const spot = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!;
    expect(spot, press).toBeTruthy();
    const [u,v,r,b] = spot.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (u+r)/2, (v+b)/2));
    step(10);
    m.push(w.tick, { type: "down" }); step(8);
    m.push(w.tick, { type: "up" }); step(90);
  };
  point(w.things.list.find(t => t.kind === "house_card")!.p); step(20);
  m.push(w.tick, { type: "down" }); step(60);
  key("KeyF"); step(60); key("Tab"); step(10);
  m.push(w.tick, { type: "up" }); step(30);
  for (const [tag, item, count] of [["Fun and games","boombox",2], ["Fun and games","camera",1], ["Bad ideas","extinguisher",1]] as const) {
    click("shop.category:" + tag);
    click("shop.tile:" + item);
    for (let i=0;i<count;i++) click("shop.buy");
    click("shop.back");
  }
  n.setSource(tracked);
  step(5);
  const roll = moneyOf(w.things, "You").find(t => t.kind === "roll")!;
  const id = roll.id;
  console.log("buy", w.tick, w.shop.bought.length, w.shop.orders.length, w.shop.held.length, id, w.game.view!.seats.You.dollars);
  const pose = graspPose("left", config, tablePort.shape(w, id)!);
  left = { ...pose, pinch: 0, curl: CURLS.open };
  step(25);
  left = { ...pose, pinch: 1, curl: CURLS.fist };
  step(30);
  expect(w.hands.left.holds).toBe(id);
  for (let i=0;i<4000 && roll.data.spot !== "gone";i++) step(1);
  console.log("debit", w.tick, roll.data.spot, roll.heldBy, w.shop.held, w.game.view!.seats.You.dollars);
  expect(roll.data.spot).toBe("gone");
  expect(roll.heldBy).toBe("left");
  expect(w.game.view!.seats.You.dollars).toBe(20);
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
    expect(roll.heldBy).toBe("left");
    step(1);
  }
  expect(presses.filter(p => p.startsWith("watch."))).toEqual(["watch.help", "watch.leave"]);
  expect(w.game.view?.nightEndReason).toBe("left");
  expect(w.hands.left.holds).toBe(id);
  const read = () => [w.tick, w.game.over, w.room.lamp.level, w.hands.left.holds, w.things.handWas.left.holds];
  console.log("commit", read());
  const commit = w.tick;
  const money = () => w.things.list.filter(t => t.kind === "stack" || t.kind === "roll");
  const loose = () => money().filter(t => t.where !== "away" && (t.where === "man" || t.where === "air" || t.where === "hand" || t.heldBy !== null || t.data.path === true));
  for (let i = 0; i < 2400 && !w.game.over; i++) {
    if (w.tick === commit + openAfter) left = { ...left, pinch: 0, curl: CURLS.open };
    step(1);
  }
  expect(w.game.over).toBe(true);
  const last = n.engine.lastInputs!;
  n.setSource({ name: "tracked", at: tick => ({ ...last, tick, presses: [] }) });
  let lastLit: { tick: number; where: string[]; way: boolean[]; roll: string } | null = null;
  for (let i = 0; i < 480 && !readyForLobby(w, false); i++) {
    const five = loose().filter(t => t.kind === "stack");
    lastLit = { tick: w.tick, where: five.map(t => t.where), way: five.map(t => t.data.path === true), roll: roll.where };
    expect(w.things.terminal?.settled ?? null).toBeNull();
    step(1);
  }
  expect(readyForLobby(w, false)).toBe(true);
  const snap = () => JSON.stringify(money().map(t => [t.id, t.owner, t.where, t.heldBy, t.data.spot, t.p.map(q => Math.round(q * 1e4))]));
  const lying = () => moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && t.data.path !== true).length;
  const firstDark = { tick: w.tick, lamp: w.room.lamp.level, loose: loose().map(t => `${t.id} ${t.where}`), lying: lying(), dollars: w.game.view!.seats.You.dollars, settled: w.things.terminal?.settled ?? null };
  const at = snap();
  let differ = 0;
  for (let i = 0; i < 520; i++) { step(1); if (snap() !== at) differ++; }
  return { lastLit: lastLit!, firstDark, differ, looseAfter: loose().map(t => `${t.id} ${t.where}`), lyingAfter: lying(), dollarsAfter: w.game.view!.seats.You.dollars, roll: roll.where };
};

it("the watch hand opens 345 ticks after the leave: his change is in the air on its ways on the last lit tick; on the first dark tick all of it lies and is his count; 520 ticks on nothing differs", () => {
  const r = leaveWithTheRollLetGo(345);
  console.log(`MEASURED terminal, leave ways, open +345: last lit tick ${r.lastLit.tick}: ${r.lastLit.where.join(",")} (roll ${r.lastLit.roll}); first dark ${r.firstDark.tick}: loose ${r.firstDark.loose.length}, lying ${r.firstDark.lying}, dollars ${r.firstDark.dollars}, ways ${JSON.stringify(r.firstDark.settled?.ways)}; +520: ticks that differ ${r.differ}`);
  expect([r.lastLit.where, r.lastLit.way, r.lastLit.roll]).toEqual([["air", "air", "air", "air", "air"], [true, true, true, true, true], "away"]);
  expect(r.firstDark.lamp).toBe(0);
  expect(r.firstDark.loose).toEqual([]);
  expect(r.firstDark.settled).toMatchObject({ tick: r.firstDark.tick - 1, lit: false, change: [], rows: [] });
  expect(r.firstDark.settled!.ways.length).toBe(5);
  expect(r.firstDark.lying * 10).toBe(r.firstDark.dollars);
  expect([r.differ, r.looseAfter, r.lyingAfter * 10, r.roll]).toEqual([0, [], r.dollarsAfter, "away"]);
}, 90_000);

it("the watch hand opens 400 ticks after the leave: his change is in the dealer's hand, written, on the last lit tick; on the first dark tick all of it lies and is his count; 520 ticks on nothing differs", () => {
  const r = leaveWithTheRollLetGo(400);
  console.log(`MEASURED terminal, leave ways, open +400: last lit tick ${r.lastLit.tick}: ${r.lastLit.where.join(",")} (roll ${r.lastLit.roll}); first dark ${r.firstDark.tick}: loose ${r.firstDark.loose.length}, lying ${r.firstDark.lying}, dollars ${r.firstDark.dollars}, change ${JSON.stringify(r.firstDark.settled?.change.map(c => [c.state, c.stacks.length]))}; +520: ticks that differ ${r.differ}`);
  expect([r.lastLit.where, r.lastLit.roll]).toEqual([["man", "man", "man", "man", "man"], "away"]);
  expect(r.firstDark.loose).toEqual([]);
  expect(r.firstDark.settled!.change.map(c => [c.state, c.stacks.length])).toEqual([["written", 5]]);
  expect(r.firstDark.settled!.ways).toEqual([]);
  expect(r.firstDark.lying * 10).toBe(r.firstDark.dollars);
  expect([r.differ, r.looseAfter, r.lyingAfter * 10, r.roll]).toEqual([0, [], r.dollarsAfter, "away"]);
}, 90_000);
