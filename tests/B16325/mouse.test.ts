import { expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { FAN_ID, handOf, heldPoseOf, fanCardPose, fanStepOf, isPastLineOf } from "../../src/scenes/table";
import { qUnit } from "../../src/scenes/table/kinds";
import { jointsOf } from "../../src/hands/skeleton";
import { readTheList } from "../../src/sound/testing/listread";

// Real desktop source: seed-23 short offer from mouse-delay, then a Tab-latched
// fan and two drags as in hands.mouse-free-return. No input or state injection.
it("returns the same short ten after a native mouse fold with a latched fan and a parked card", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 23, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(room.aim, room.from),
  });
  night.setSource(mouse);
  const events: GameEvent[] = [], inputs: string[] = [];
  const held = "left", free = "right";
  const ten = () => moneyOf(w.things, "You").find(t => t.id === "stack.You.12")!;
  const r = w.hands.more.reader;
  let fold = -1, returned = -1, dueRead = -1, latched = false;
  const log = (label: string, more: object = {}) => {
    const raw = engine.lastInputs!, view = w.game.view!, t = ten();
    const cards = handOf(w.things, "You"), packet = cards.filter(c => c.data.spot === "fan");
    const pose = w.hands.more[held].thing;
    const grip = pose ? heldPoseOf(w.things, FAN_ID, pose) : null;
    console.log(label, JSON.stringify({ sample: raw.tick, state: w.tick, ...more,
      turn: view.turn, round: view.round, stage: view.stage, pending: w.game.pending, step: w.game.stepNumber,
      bank: view.seats.You.dollars, pot: view.potDollars, credit: view.player.stacksPastTheLine,
      batch: w.game.happenings, moves: w.hands.moves, reading: w.hands.reading, presses: raw.presses,
      fov: raw.desktopFovYDegrees, raw: ([held, free] as const).map(s => {
        const h = raw.hands[s], m = w.hands.more[s];
        return { side: s, tracked: h.tracked, holds: h.holds, pinch: h.pinch, curl: h.curl, wrist: h.wrist,
          joints: h.joints?.length, match: JSON.stringify(h.joints) === JSON.stringify(jointsOf(s,h.wrist,h.pinch,h.curl)),
          grip: w.hands[s].grip, actual: w.hands[s].holds, history: w.things.handWas[s], grabbedAt: m.grabbedAt,
          letGoAt: m.letGoAt, lastHeld: m.lastHeld, thing: m.thing, inHand: m.thingInHand };
      }), cards: cards.map(c => [c.id,c.data.slot,c.data.spot,c.heldBy,c.where,c.asleep,c.data.path,c.p,c.q]),
      exact: packet.map((c,i) => { if (!grip) return false;
        const p = fanCardPose({ p: grip.p, q: qUnit(grip.q) }, i, packet.length, fanStepOf("You"));
        return JSON.stringify([p.p,p.q]) === JSON.stringify([c.p,c.q]); }),
      ten: t && [t.id,t.p,t.asleep,t.data.path,t.data.pathT0,t.heldBy], past: past(),
      since: r.stacksSince, seen: r.seenStacks, told: r.toldStacks, cardsSince: r.cardsSince,
      seenCards: r.seenCards, toldCards: r.toldCards, shortcut: r.shortcutFoldTick ?? null }));
  };
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const cash = () => [w.game.view!.seats.You.stacks, w.game.view!.potStacks];
  const past = () => tablePort.pastTheLine(w).money;
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      if (w.hands.autoplay || w.mode !== "live") throw Error("not mouse live play");
      events.push(...w.game.happenings);
      for (const m of w.hands.moves) inputs.push(m.do);
      const tick = w.tick - 1;
      if (latched && fold < 0) {
        expect(w.hands[held].holds).toBe(FAN_ID);
        expect(engine.lastInputs!.presses).toEqual([]);
      }
      if (w.hands.reading.some(m => m.input.do === "cards_past_line" && m.commitTick === w.tick)) {
        dueRead = w.tick;
        log("due next");
      }
      if (w.game.happenings.some(e => e.kind === "move" && e.move === "fold" && e.seat === "You")) {
        fold = tick;
        log("accepted");
      }
      if (fold >= 0 && tick === fold + 1) log("applied", { started: ten()?.data.path === true });
      if (fold >= 0 && returned < 0) {
        const t = ten();
        if (t && t.where === "table" && t.asleep && !t.data.path && !t.heldBy && !isPastLineOf("You",[t.p[0],t.p[2]])) {
          returned = tick;
          log("home");
        }
      }
    }
  }
  function until(ok: () => boolean, limit = 5000) {
    while (!ok() && limit-- > 0) step();
    expect(ok(), JSON.stringify([w.tick, w.game.pending, inputs, cash()])).toBe(true);
  }
  let x = 0, y = -.2;
  function point(p: Vec3) {
    const xy = mouse.screenOf(p);
    if (!xy || xy.some(v => Math.abs(v) > 1)) throw Error("offscreen " + p);
    const x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (xy[0] - x0) * i / 28;
      y = y0 + (xy[1] - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
    step(18);
  }
  function drag(id: string, dx = -.04) {
    const t = moneyOf(w.things, "You").find(a => a.id === id)!;
    const before = inputs.length;
    point(t.p);
    mouse.push(w.tick, { type: "down" });
    step(90);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    point([dx, tablePort.layout(w).feltY, .09]);
    expect([w.hands.left.holds, w.hands.right.holds]).toContain(id);
    mouse.push(w.tick, { type: "up" });
    until(() => inputs.length > before, 480);
    expect(inputs.slice(before)).toEqual(["push_stacks"]);
    return w.tick - 1;
  }
  until(() => mine("ante"));
  step(120);
  const ante = drag("stack.You.14");
  expect(events.filter(e => e.tick === ante && e.kind === "ante_paid")).toMatchObject([{ seat: "You", stacks: 1 }]);
  until(() => mine("turn"));
  step(60);
  mouse.push(w.tick, { type: "key", code: "Space", down: true });
  step(2);
  mouse.push(w.tick, { type: "key", code: "Space", down: false });
  until(() => inputs.includes("knock"), 240);
  until(() => mine("turn"));
  step(30);
  expect(w.game.view!.toCallStacks).toBe(2);
  const due = [12, 25, 45].map(s => w.game.waitingSince + s * config.clock.tickHz);
  const before = cash(), prompt = w.game.stepNumber;
  const short = drag("stack.You.12");
  expect(short).toBeLessThan(due[0]);
  expect(events.filter(e => e.kind === "move_refused")).toMatchObject([{ tick: short, reason: "too_few" }]);
  expect(past()).toEqual([{ id: "stack.You.12", units: 1 }]);
  log("short");
  const move = (x: number, y: number) => mouse.push(w.tick, { type: "move", x, y });
  const aim = (p: Vec3) => {
    const xy = mouse.screenOf(p);
    if (!xy || !xy.every(v => Math.abs(v) <= 1)) throw Error("offscreen " + JSON.stringify([p,xy]));
    move(...xy);
  };
  const button = (type: "down" | "up") => mouse.push(w.tick, { type });
  const key = (code: string) => {
    mouse.push(w.tick, { type: "key", code, down: true }); step();
    mouse.push(w.tick, { type: "key", code, down: false });
  };
  const take = (id: string) => {
    aim(w.things.list.find(t => t.id === id)!.p);
    step(32); button("down"); step(110);
  };
  const felt = (x: number, z: number) => aim([x, config.seat.tableHeightM, z]);
  const original = handOf(w.things, "You").map(c => c.id);
  expect(new Set(original).size).toBe(5);
  const [rear, offered] = original;
  const fan = original.slice(2);
  const behind = () => tablePort.playerCards(w).some(c => c.id === rear && c.heldBy === null && c.atRest && c.onFelt && !c.pastLine && !c.inFan);
  step(30);
  move(0, .94); button("down"); step(2); move(0, .71); step(35); button("up"); step(20);
  key("Tab"); step(10);
  if (mouse.active() !== held) { key("Tab"); step(10); }
  expect(mouse.active()).toBe(held);
  take(original[2]);
  log("lift");
  expect(w.hands[held].holds).toBe(FAN_ID);
  key("KeyF"); step(70); key("Tab"); step(6); button("up"); step(12);
  expect(mouse.active()).toBe(free);
  latched = true;
  take(rear);
  log("first pull");
  expect(w.hands[free].holds).toBe(rear);
  felt(.18, .29); step(80); button("up"); step(100);
  log("parked");
  expect(behind()).toBe(true);
  expect(tablePort.pastTheLine(w).cards).toEqual([]);
  expect(w.game.stepNumber).toBe(prompt);
  expect(w.game.view!.player.stacksPastTheLine).toBe(1);
  take(offered);
  log("second pull");
  expect(w.hands[free].holds).toBe(offered);
  expect(behind()).toBe(true);
  felt(.07, .085); step(60); button("up"); felt(.25, .38);
  until(() => fold >= 0, 600);
  expect(fold).toBe(dueRead);
  expect(fold - r.cardsSince).toBe(Math.round(config.game.commitSeconds * config.clock.tickHz));
  expect(w.hands.moves).toEqual([{ do: "cards_past_line", cards: [1] }]);
  expect(r.toldCards).toEqual([offered]);
  expect(r.shortcutFoldTick).not.toBe(fold);
  expect(behind()).toBe(true);
  expect(engine.lastInputs!.hands[held].holds).toBe(FAN_ID);
  expect(engine.lastInputs!.hands[free].holds).toBeNull();
  expect(w.game.view!.player.stacksPastTheLine).toBe(0);
  expect(w.game.view!.seats.You.folded).toBe(true);
  expect(cash()).toEqual(before);
  expect(past()).toEqual([{ id: "stack.You.12", units: 1 }]);
  step();
  expect(handOf(w.things, "You").map(t => t.id)).toEqual(fan);
  expect(w.hands[held].holds).toBe(FAN_ID);
  expect(cash()).toEqual(before);
  const tenStarted = ten().data.pathT0 === fold + 1 && ten().data.path === true;
  until(() => returned >= 0 || mine("ante") || w.tick > fold + 180, 240);
  log("result", { short, fold, dueRead, tenStarted, returned, inputs });
  expect(tenStarted, "the original short ten should start home as the physical fold is shown").toBe(true);
  expect(returned).toBeGreaterThan(fold);
  expect(past()).toEqual([]);
  expect(worthOf(moneyOf(w.things, "You"))).toBe(before[0]);
  expect(w.game.view!.seats.You.stacks).toBe(before[0]);
  expect(w.game.view!.handNumber).toBe(1);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(1);
  expect(inputs).toEqual(["push_stacks","knock","push_stacks","cards_past_line"]);
}, 120000);
