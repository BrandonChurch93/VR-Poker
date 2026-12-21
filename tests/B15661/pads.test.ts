// Desktop only. Use actual camera coordinates, browser-order inputs and the
// real pose reader, never named presses, assigned grips or synthetic timers.
import { beforeAll, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { handsBench } from "../../src/hands/bench";
import { config } from "../../src/core/config";
import { stillSource } from "../../src/core/engine";
import type { Vec3 } from "../../src/core/world";
import { startNight } from "../../src/capture/worldtake";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { sub, toRoom } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moreOf } from "../../src/hands/system";
import { watchButton } from "../../src/hands/watch-seat";
import { helpOnWrist, helpSheetAt } from "../../src/ui/help";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
type Pad = "seat" | "leave";
type XY = [number, number];
const second = config.clock.tickHz;
const seed = 15661;
const item = (p: Pad) => p === "seat" ? "setSeat" : "leave";

function desk(aspect = 16 / 9) {
  const night = startNight({ mode: "live", preset: "night.later", seed, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, aspect), aspect, ahead: sub(aim, from) });
  night.setSource(mouse);
  const send = (e: MouseEvent) => mouse.push(w.tick, e);
  const move = ([x,y]: XY) => send({ type: "move", x, y });
  const key = (code: string, down: boolean) => send({ type: "key", code, down });
  const down = (xy: XY) => { move(xy); send({ type: "down" }); };
  const up = (xy: XY) => { move(xy); send({ type: "up" }); };
  const project = (p: Vec3) => {
    const xy = mouse.screenOf(p)!;
    expect(Math.max(...xy.map(Math.abs))).toBeLessThan(1);
    return xy;
  };
  const pad = (p: Pad) => {
    const layout = helpOnWrist(config);
    expect(helpSheetAt(w, config)?.heightM).toBeCloseTo(layout.heightM, 8);
    return project(toRoom(w.hands.left.wrist, layout.spots[item(p)].at));
  };
  const dial = () => project(toRoom(w.hands.left.wrist, watchButton(w.hands.left.wrist, config).at));
  const presses: [string, number][] = [];
  const moves: string[] = [];
  const ledger: { tick: number; move: (typeof w.hands.moves)[number] }[] = [];
  const picks: number[] = [];
  const grips = new Set<string>();
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      const t = w.tick;
      engine.step(1);
      for (const p of w.hands.presses) presses.push([p, t]);
      for (const m of w.hands.moves) {
        moves.push(m.do);
        ledger.push({ tick: t, move: structuredClone(m) });
      }
      if (night.set.shop.cardTouch().presses.includes("shop.card.pick")) picks.push(t);
      for (const h of [w.hands.left, w.hands.right]) if (h.holds) grips.add(h.holds);
    }
  };
  const tap = (code: string) => { key(code,true); step(); key(code,false); step(); };
  const funds = () => [w.game.view!.seats.You.stacks, w.game.view!.potStacks, w.shop.orders.length, w.shop.bought.length];
  for (let t = 0; t < 5000 && w.game.pending?.actor !== "You"; t++) step();
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  step(120);
  const balance = funds(), front = structuredClone(w.hands.head);
  tap("KeyW"); tap("KeyH"); step(175);
  expect(w.ui.watchUp && w.ui.helpOpen).toBe(true);
  expect(presses.map(([p]) => p)).toEqual(["watch.help"]);
  presses.length = moves.length = 0;
  ledger.length = 0;
  grips.clear();
  const unchanged = () => {
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    expect(funds()).toEqual(balance);
    expect(w.game.over || w.game.view!.nightOver).toBe(false);
    expect(moves).toEqual([]);
    expect([...grips]).toEqual([]);
  };
  return { w, engine, mouse, project, pad, dial, move, down, up, key, tap, step, send, presses, moves, grips, unchanged, funds, front,
    ledger, picks, shop: night.set.shop };
}

// Run independent seats so a failure on one pad cannot hide the other.
for (const method of ["key", "pointer"] as const) for (const p of ["seat","leave"] as const) {
  it(method + " on " + p + ": requires a full second of real contact after travel; fires once", () => {
    const d = desk(p === "seat" ? 1.6 : 16 / 9);
    const { w, presses, step } = d;
    if (p === "seat") {
      d.down([-.97,.96]); d.up([-.87,.9]); step(30);
      expect(w.hands.head.q).not.toEqual(d.front.q);
    }
    const at = d.pad(p), code = p === "seat" ? "KeyR" : "KeyL";
    d.move(at); step(80);
    expect(presses).toEqual([]);
    expect(w.ui.hold).toBeNull();
    const start = w.tick;
    if (method === "key") d.key(code,true); else d.down(at);
    let contact: number | null = null, continuous = 0, longest = 0;
    for (let i = 0; i < 200 && !presses.length; i++) {
      step();
      const watch = moreOf(w).watch;
      if (watch.touching === p) {
        contact ??= watch.touchingSince;
        longest = Math.max(longest, ++continuous);
      } else continuous = 0;
    }
    const fired = presses[0]?.[1] ?? null;
    if (method === "key") d.key(code,false); else d.up(at);
    step(100);
    console.log(JSON.stringify({ method, p, at, start, contact, travel: contact === null ? null : contact - start,
      longest, fired, hold: fired === null || contact === null ? null : fired - contact,
      presses, moves: d.moves, grips: [...d.grips], funds: d.funds(), pending: w.game.pending, over: w.game.view?.nightOver }));
    expect(contact).not.toBeNull();
    expect(contact!).toBeGreaterThan(start);
    expect(fired).toBe(contact! + second);
    expect(longest).toBe(second + 1);
    expect(presses.map(([name]) => name)).toEqual(["watch." + p]);
    if (p === "leave") {
      expect(d.moves.filter(m => m === "leave")).toHaveLength(1);
      expect(w.game.view!.nightOver).toBe(true);
    } else {
      expect(w.hands.head).toEqual(d.front);
      d.unchanged();
    }
  }, 90_000);
}

it("no hover, short hold, slide-in, off-and-back, cross-pad or delayed commit; fresh attempt required", () => {
  const d = desk(), { w, step } = d;
  const at = d.pad("leave"), other = d.pad("seat");
  const idle = () => {
    expect(w.ui.hold).toBeNull();
    expect(moreOf(w).watch.touching).toBeNull();
    expect(d.presses).toEqual([]);
    expect(w.hands.head).toEqual(d.front);
    d.unchanged();
  };
  d.move(at); step(170); idle();
  d.down(at); d.up(at); step(125); idle();
  d.down(at); step(second); d.up(at); step(140); idle();
  // Drift off the pad while remaining on the paper.
  const sheet = helpSheetAt(w,config)!;
  const away = d.project(sheet.p);
  for (const how of ["sameTick","return","otherPad","up","cancel","source"] as const) {
    d.down(at);
    for (let i = 0; i < 140 && !w.ui.hold; i++) step();
    expect(w.ui.hold?.item, how).toBe("leave");
    const first = moreOf(w).watch.touchingSince;
    step(first + second - w.tick);
    expect(w.tick - first).toBe(second);
    if (how === "source") {
      d.engine.setSource(stillSource(config)); step(8); d.engine.setSource(d.mouse);
      d.move(away); d.move(at);
    } else if (how === "cancel") { d.send({ type: "cancel" }); d.move(away); d.move(at); }
    else if (how === "up") d.up(at);
    else {
      d.move(how === "otherPad" ? other : away);
      if (how !== "sameTick") { step(); idle(); step(16); }
      d.move(at);
    }
    step(); idle(); step(160);
    if (how === "sameTick" || how === "return" || how === "otherPad") d.up(at);
    step(60); idle();
    console.log("cancel", how, "contact", first, "no late action", w.tick);
  }
  // No mouse-up following source loss. A fresh press must work.
  d.down(at); step(85); expect(w.ui.hold?.item).toBe("leave");
  d.tap("KeyH"); d.up(at); step(220);
  expect(d.presses.map(([p]) => p)).toEqual(["watch.help"]);
  expect(w.ui.helpOpen).toBe(false);
  d.unchanged();
}, 90_000);

it("an ordinary drag starting outside cannot slide onto Leave; no stale pad after Help closes", () => {
  const d = desk(), { w, step } = d;
  const at = d.pad("leave");
  const start: XY = [-.97,.96];
  d.down(start); d.move(at); step(155);
  expect(w.hands.head.q).not.toEqual(d.front.q);
  expect(w.ui.hold).toBeNull();
  d.up(at); step(80);
  d.unchanged();
  expect(d.presses).toEqual([]);
  // Use a new ordinary look to return to the front via R, not a pose override.
  d.key("KeyR",true); step(170); d.key("KeyR",false); step(125);
  expect(w.hands.head).toEqual(d.front);
  d.tap("KeyH"); step(150);
  expect(helpSheetAt(w,config)).toBeNull();
  d.down(at); step(160); d.send({ type:"cancel" }); step(90);
  expect(d.presses.map(([p]) => p)).toEqual(["watch.seat","watch.help"]);
  expect(w.game.view!.nightOver).toBe(false);
}, 90_000);

// B15872: run the production point mapper + pointermove listener, not a
// reimplementation. As in B15668, substitute the stage, here without Chromium.
async function capturedMove(send: (event: MouseEvent) => void) {
  const main = readFileSync("src/main.ts", "utf8");
  const start = main.indexOf("const point = (e: PointerEvent");
  const end = main.indexOf('canvas.addEventListener("pointerdown"', start);
  if (start < 0 || end <= start) throw Error("Check canvas listener boundaries");
  const { transformWithOxc } = await import("vite");
  const { code } = await transformWithOxc(main.slice(start, end), "B15872-listener.ts");
  const box = { left: 33, top: 17, width: 1280, height: 720 };
  const canvas = Object.assign(new EventTarget(), { getBoundingClientRect: () => box });
  const unused = () => { throw Error("Unexpected pointer cancellation"); };
  const events: MouseEvent[] = [];
  runInNewContext(code, {
    canvas, window: new EventTarget(), pointer: { id: 9, box },
    cancelIfShifted: unused, letGoAll: unused, cancelPointer: unused,
    api: { seated: () => true, mouse: (e: MouseEvent) => { events.push(e); send(e); return true; } },
  });
  const pixel = ([x,y]: XY) => ({ clientX: box.left + (x+1)*640, clientY: box.top + (1-y)*360 });
  return (at: XY, path?: XY[]) => {
    events.length = 0;
    canvas.dispatchEvent(Object.assign(new Event("pointermove"), pixel(at), {
      pointerId: 9, buttons: 1, ...(path && { getCoalescedEvents: () => path.map(pixel) }),
    }));
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ type: "move", x: expect.closeTo(at[0], 10), y: expect.closeTo(at[1], 10) });
  };
}

for (const p of ["leave", "seat"] as const) it("B15872 coalesced off-and-back cancels " + p + " until a fresh press", async () => {
  const d = desk(), { w, step } = d;
  const move = await capturedMove(d.send);
  const at = d.pad(p), away = d.project(helpSheetAt(w, config)!.p);
  const touch = () => {
    d.down(at);
    for (let i = 0; i < 140 && !w.ui.hold; i++) step();
    expect(w.ui.hold?.item).toBe(item(p));
    const first = moreOf(w).watch.touchingSince;
    move(at); step();
    move(at, []); step();
    move(at, [[at[0] + 0.00001, at[1]], at]); step();
    expect(w.ui.hold?.item).toBe(item(p));
    step(first + second - w.tick);
    expect(w.tick - first).toBe(second);
    expect(d.presses).toEqual([]);
    return first;
  };
  touch();
  move(at, [at, away, at]); // parent event ends on the original pad
  step();
  expect(d.presses).toEqual([]);
  expect(w.ui.hold).toBeNull();
  move(at, [at]); step(160);
  d.up(at); step(60);
  expect(d.presses).toEqual([]);
  d.unchanged();
  const retry = touch();
  step(20); d.up(at); step(80);
  expect(d.presses).toEqual([["watch." + p, retry + second]]);
  expect(d.moves.filter(m => m === "leave")).toHaveLength(p === "leave" ? 1 : 0);
}, 90_000);

it("B15872 coalesced samples do not steer an ordinary cash drag", async () => {
  const drag = async (path?: XY[]) => {
    const bench = handsBench({ seed: 5 }), { world, table } = bench;
    table.setMoney(world, 8);
    const mouse = mouseHands(config, table.port);
    bench.engine.setSource(mouse);
    const send = (e: MouseEvent) => mouse.push(world.tick, e);
    const move = await capturedMove(send);
    const id = "stack.You.1", stack = () => table.port.shape(world, id)!;
    // Same physical pickup as hands.canvas-wheel.test.ts.
    for (let i = 1; i <= 24; i++) {
      const aim = mouse.screenOf(stack().p)!;
      const u = i / 24, t = u * u * (3 - 2 * u);
      send({ type: "move", x: aim[0] * t, y: -0.2 + (aim[1] + 0.2) * t });
      bench.tick();
    }
    for (let i = 0; i < 15; i++) bench.tick();
    send({ type: "down" });
    for (let i = 0; i < 240 && world.hands[mouse.active()].holds !== id; i++) bench.tick();
    for (let i = 0; i < 60; i++) bench.tick();
    expect(world.hands[mouse.active()].holds).toBe(id);
    move([0.1, -0.2], path);
    for (let i = 0; i < 30; i++) bench.tick();
    expect(world.hands[mouse.active()].holds).toBe(id);
    return { position: stack().p, hand: world.hands[mouse.active()].wrist, mouse: mouse.save() };
  };
  expect(await drag([[-0.8, 0.8], [0.1, -0.2]])).toEqual(await drag());
}, 90_000);

it("outside-pad dial, H and ordinary house-card pickup remain available; occupied hand cannot leave", () => {
  const d = desk(), { w, step } = d;
  const dial = d.dial();
  d.down(dial); d.up(dial); step(170);
  expect(w.ui.helpOpen).toBe(false);
  d.tap("KeyH"); step(170);
  expect(w.ui.helpOpen).toBe(true);
  const house = w.things.list.find(t => t.kind === "house_card")!;
  const xy = d.project(house.p), before = d.funds();
  const started = w.tick;
  d.down(xy);
  let grab = -1;
  for (let i = 0; i < 140; i++) {
    const tick = w.tick;
    step();
    if (grab === -1 && w.hands.right.holds === house.id &&
        w.things.list.some(t => t.id === house.id && t.heldBy === "right")) grab = tick;
  }
  expect(w.hands.right.holds).toBe(house.id);
  d.send({ type: "cancel" }); step(30);
  // Prove the complete setup before beginning a new gesture ledger.
  const reopened = d.presses[1]?.[1];
  const dispatch = d.shop.dispatchedEvents();
  console.log(JSON.stringify({ started, grab, reopened, picks: d.picks, dispatch, setup: d.ledger, before, now: d.funds() }));
  expect(grab).toBeGreaterThanOrEqual(started);
  expect(d.presses.map(([p]) => p)).toEqual(["watch.help","watch.help"]);
  expect(reopened).toBeLessThan(started);
  expect(d.picks).toEqual([grab]);
  expect(dispatch).toEqual([{ event: "buy.card", man: null, moment: "G1.m01", raisedTick: grab, dispatchedTick: grab, givenTick: grab + 1 }]);
  expect(d.ledger).toEqual([
    { tick: reopened, move: { do: "thing", name: "watch.help", man: null, happenedTick: reopened } },
    { tick: grab + 1, move: { do: "thing", name: "buy.card", man: null, happenedTick: grab } },
  ]);
  expect(d.moves).toEqual(["thing", "thing"]);
  expect(d.funds()).toEqual(before);
  const setupRows = d.ledger.length;
  d.moves.length = 0;
  const at = d.pad("leave");
  d.down(at); step(155);
  expect(w.ui.hold).toBeNull();
  expect(w.hands.right.holds).toBe(house.id);
  d.send({ type: "cancel" }); step(90);
  console.log(JSON.stringify({ occupied: d.ledger.slice(setupRows), held: w.hands.right.holds, funds: d.funds() }));
  expect(w.hands.right.holds).toBe(house.id);
  expect(d.ledger.slice(setupRows)).toEqual([]);
  expect(d.shop.dispatchedEvents()).toHaveLength(1);
  expect(d.presses.map(([p]) => p)).toEqual(["watch.help","watch.help"]);
  expect(d.moves).toEqual([]);
  expect(d.funds()).toEqual(before);
  expect(w.game.view!.nightOver).toBe(false);
}, 90_000);
