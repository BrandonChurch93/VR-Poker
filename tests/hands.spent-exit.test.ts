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
import { isMoney, moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";
import { lerp3, qSlerp } from "../src/hands/math";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";

beforeAll(async () => { await readTheList(); });

it("tracked fingers leave with a spent roll in the watch hand; no grip survives lamp zero or the next seat", () => {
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

  const pose = graspPose("left", config, tablePort.shape(w, id)!);
  left = { ...pose, pinch: 0, curl: CURLS.open };
  step(25);
  left = { ...pose, pinch: 1, curl: CURLS.fist };
  step(30);
  expect(w.hands.left.holds).toBe(id);
  for (let i=0;i<4000 && roll.data.spot !== "gone";i++) step(1);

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

  for (let i = 0; i < 2400 && !w.game.over; i++) {
    step(1);
    expect(w.hands.left.holds).toBe(id);
  }

  expect(w.game.over).toBe(true);
  const last = n.engine.lastInputs!;
  n.setSource({ name: "tracked", at: tick => ({ ...last, tick, presses: [] }) });
  step(1);
  expect(w.hands.left.holds).toBeNull();
  expect(w.things.list.some(t => t.heldBy === "left")).toBe(false);
  let beforeDark: unknown;
  for (let i = 0; i < 480 && !readyForLobby(w, false); i++) {
    beforeDark = { tick: w.tick, lit: w.room.lamp.level > 0, where: roll.where, path: roll.data.path, held: roll.heldBy };
    expect(w.things.terminal?.settled).toBeNull();
    step(1);
  }
  expect(beforeDark).toEqual({ tick: w.tick-1, lit:true, where:"air", path:true, held:null });
  expect(readyForLobby(w, false)).toBe(true);
  // The page may stop here. Do not rely on another tick to retire the return path.
  const spent = w.things.list.find(t => t.id === id)!;
  expect(spent).toMatchObject({ heldBy: null, where: "away", v: [0,0,0], w: [0,0,0], data: { spot: "gone", path: false } });
  expect(spent.data.mvKind).toBeUndefined();
  expect(w.things.terminal?.settled).toMatchObject({ tick: w.tick-1, lit: false, rolls: [id] });
  expect(w.game.view!.seats.You.dollars).toBe(60);
  expect(w.room.lamp.level).toBe(0);
  expect([w.hands.left.holds,w.things.handWas.left.holds]).toEqual([null,null]);
  // moneyOf counts stacks credited to a player even if the dealer is still holding them.
  // Check positions and identities as well as dollars on the very first lobby-ready tick.
  const auditMoney = () => {
    const money = w.things.list.filter(isMoney);
    const onTable = (t: (typeof money)[number]) => t.where === "table" && t.heldBy === null && t.data.path !== true;
    const misplaced = money.filter(t => t.data.spot === "pile" || t.data.spot === "pot"
      ? !onTable(t)
      : t.data.spot !== "gone" || t.where !== "away" || t.heldBy !== null || t.data.path === true);
    expect(misplaced.map(t => [t.id, t.where, t.data.spot, t.data.mvKind])).toEqual([]);
    expect(w.things.owed ?? []).toEqual([]);
    const changed = w.things.terminal!.settled!.change.flatMap(row => row.stacks).sort();
    expect(changed).toEqual([15, 16, 17, 18, 19].map(i => "stack.You." + i));
    const free = moneyOf(w.things, "You").filter(onTable);
    expect(free).toHaveLength(6);
    expect(free.every(t => t.kind === "stack")).toBe(true);
    const mine = free.map(t => t.id);
    expect(new Set(mine).size).toBe(6);
    expect(mine).toEqual(expect.arrayContaining(changed));
    const dollars = (items: typeof money) => worthOf(items) * config.game.stackValue;
    const pot = potOf(w.things);
    const paid = money.filter(t => t.kind === "stack" && t.where === "away" && t.data.spot === "gone");
    const physical = dollars(money.filter(onTable));
    expect(paid).toHaveLength(14);
    expect(physical).toBe(660);
    expect(physical + dollars(paid)).toBe(w.game.view!.totalDollars);
    expect(w.game.view!.totalDollars).toBe(800);
    expect(dollars(pot)).toBe(30);
    expect(dollars(pot)).toBe(w.game.view!.potDollars);
    const seats = (["You", "Sal", "Vince", "Donnie"] as const).map(seat => {
      const pile = moneyOf(w.things, seat);
      const lying = pile.filter(onTable);
      const bank = w.game.view!.seats[seat].dollars;
      expect(bank, seat).toBe(seat === "You" ? 60 : 190);
      expect([dollars(lying), dollars(pile)], seat).toEqual([bank, bank]);
      return lying.map(t => t.id).sort();
    });
    return [...seats, pot.map(t => t.id).sort(), paid.map(t => t.id).sort()];
  };
  const atDark = auditMoney();
  step(1);
  expect(auditMoney()).toEqual(atDark);
  expect(w.things.terminal?.settled?.rolls).toEqual([id]);
  expect(roll.where).toBe("away");
  expect(roll.data.path).toBe(false);
  expect(w.game.view!.seats.You.dollars).toBe(60);
  expect(w.game.over).toBe(true);
  expect(w.room.lamp.level).toBe(0);
  step(519);
  expect(auditMoney()).toEqual(atDark);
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
