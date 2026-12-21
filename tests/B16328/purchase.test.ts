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
import { FAN_ID, handOf, isPastLineOf } from "../../src/scenes/table";
import assert from "node:assert/strict";
import type { ThingsSlice } from "../../src/core/world";
import { cardOfThing, cardsOf } from "../../src/scenes/table";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { computeServeGate } from "../../src/shop/system";
import { readTheList } from "../../src/sound/testing/listread";

// B16325's native opening continues into a new hand. Click targets from
// house-card-tap/desktop: all selection and purchase events come from contact.
it("pays for and handles a camera between a split fold and a new five-card deal", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 23, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(room.aim, room.from),
  });
  night.setSource(mouse);
  const events: GameEvent[] = [], inputs: string[] = [];
  const moves: typeof w.hands.moves = [];
  let opened = -1;
  const held = "left", free = "right";
  const ten = () => moneyOf(w.things, "You").find(t => t.id === "stack.You.12")!;
  const r = w.hands.more.reader;
  let fold = -1, returned = -1, dueRead = -1, latched = false;
  const v = () => w.game.view!, shop = night.set.shop.engine(), own = () => moneyOf(w.things, "You");
  const taps: string[] = [], takes: NonNullable<ThingsSlice["owedTakes"]> = [];
  let spent = 0, uid = "", paid = -1, serve = -1, delivered = -1, ended = -1;
  const camera = () => w.things.list.find(t => t.id === uid);
  const mark = (label: string, more: object = {}) => console.log(label, JSON.stringify({
    tick: w.tick - 1, hand: v().handNumber, stage: v().stage, pending: w.game.pending,
    dollars: v().seats.You.dollars, pot: v().potDollars, credit: v().player.stacksPastTheLine,
    actual: [worthOf(own()),worthOf(potOf(w.things))], holds: [w.hands.left.holds,w.hands.right.holds],
    Sal: w.men.Sal.action, uid, ...more }));
  const log = (label: string, more: object = {}) => mark(label, { ...more, moves: w.hands.moves,
    cards: handOf(w.things,"You").map(c => [c.id,c.data.spot,c.data.faceUp,c.heldBy]),
    ten: ten()?.p, reading: w.hands.reading });
  const snapshot = () => ({ touches: taps, orders: w.shop.orders, hold: w.shop.held, receipts: w.shop.bought,
    price: w.things.owed, gate: computeServeGate(w).handTakes, cash: own().map(t => [t.id,t.p]),
    camera: camera() && [camera()!.id,camera()!.p,camera()!.where,camera()!.heldBy,camera()!.owner] });
  const mine = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const cash = () => [w.game.view!.seats.You.stacks, w.game.view!.potStacks];
  const past = () => tablePort.pastTheLine(w).money;
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      if (w.hands.autoplay || w.mode !== "live") throw Error("not mouse live play");
      events.push(...w.game.happenings);
      for (const m of w.hands.moves) {
        inputs.push(m.do);
        moves.push(m);
        mark("reader", { m });
      }
      const tick = w.tick - 1;
      const raw = engine.lastInputs!;
      assert(raw.hands.left.tracked && raw.hands.right.tracked && !raw.presses.length);
      const deck = cardsOf(w.things);
      assert(deck.length === 52 && new Set(deck.map(t => t.id)).size === 52 && new Set(deck.map(t => t.data.index)).size === 52);
      const contact = night.set.shop.cardTouch();
      for (const p of contact.presses) if (!p.startsWith("shop.hover")) {
        taps.push(p);
        if (p === "shop.card.pick") opened = tick;
        mark("contact", { p, selected: w.shop.card.selected, fingers: contact.fingers.map(f => [f.side,f.touching,f.hit.press]) });
        assert(contact.fingers.some(f => f.touching && (p === "shop.card.pick" || f.hit.press === p)));
      }
      const order = shop.buying.queue.find(o => o.itemId === "camera");
      if (order) {
        if (!uid) { uid = order.uid; mark("order", { order }); }
        assert.equal(order.uid, uid);
        if (paid < 0 && order.paid && w.shop.held.some(h => h.uid === uid && h.item === "camera" && h.stacks === 4)) {
          paid = tick; mark("held", { paid, hold: w.shop.held });
        }
      }
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent" && e.to === "house") spent += e.dollars;
        if (e.kind === "hand_ended" && e.hand === 1) ended = tick;
        if (["hand_started","hand_ended","night_ended","money_spent","ante_paid","deal_done","pot_pushed","move_refused"].includes(e.kind))
          mark("event", { e });
      }
      if (v()) assert.equal(v().order.reduce((a,k) => a + v().seats[k].dollars, v().potDollars + spent), 800);
      for (const t of w.things.owedTakes ?? []) if (t.tick === tick && t.what === "camera") {
        takes.push(t); mark("price", { t });
      }
      if (uid && serve < 0 && w.shop.serve?.uid === uid) { serve = tick; mark("serve"); }
      if (uid && delivered < 0 && w.shop.bought.some(b => b.uid === uid)) {
        delivered = tick; mark("receipt", snapshot());
      }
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
    if (!ok()) mark("timeout", snapshot());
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
  const move = (a: number, b: number) => { x = a; y = b; mouse.push(w.tick, { type: "move", x, y }); };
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
  expect(handOf(w.things,"You")[1].data.faceUp).toBe(false);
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

  // Put down the latched three using the normal Tab and release gesture.
  key("Tab"); step(10); felt(0,.42); step(22); button("down"); step(100); button("up"); step(100);
  log("fan released");
  until(() => mine("ante") && v().handNumber === 2, 18000);
  step(120);
  mark("between", snapshot());
  assert(ended > returned && ended < w.tick);
  expect([w.hands.left.holds,w.hands.right.holds]).toEqual([null,null]);
  expect(v().seats.You.dollars).toBe(190);
  expect(worthOf(own())).toBe(19);
  expect(ten()).toBeDefined();
  const oldMoney = own().map(t => t.id), priorPot = v().potDollars;
  const activate = (side: "left"|"right") => {
    if (mouse.active() !== side) { key("Tab"); step(15); }
    expect(mouse.active()).toBe(side);
  };
  const house = w.things.list.find(t => t.kind === "house_card")!;
  activate(house.p[0] < 0 ? "left" : "right");
  const tap = (control: string, actual = control) => {
    const region = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === control)!;
    const [u,t,a,b] = region.uv;
    const target = cardPointOfUv(cardPoseOfWorld(w)!, (u+a)/2, (t+b)/2);
    const n = taps.length;
    mark("aim", { control, target, xy: mouse.screenOf(target), active: mouse.active(), how: cardPoseOfWorld(w)?.how });
    point(target);
    button("down"); step(8); button("up"); step(120);
    if (taps.length === n) mark("missed", snapshot());
    expect(taps.slice(n)).toEqual([actual]);
    expect(house.heldBy).toBeNull();
    assert(mine("ante"));
  };
  const category = "shop.category:Fun and games";
  tap(category,"shop.card.pick"); tap(category); tap("shop.tile:camera");
  expect(w.shop.card.selected).toBe("camera");
  tap("shop.buy");
  until(() => delivered >= 0 && camera()?.where === "table" && !!camera()?.asleep, 6000);
  step(80);
  mark("settled", snapshot());
  const debit = events.filter(e => e.kind === "money_spent");
  expect(debit).toMatchObject([{ what:"camera", dollars:40, stacks:4, to:"house" }]);
  expect(w.shop.bought).toMatchObject([{ uid, item:"camera" }]);
  const bought = camera()!;
  expect(bought).toMatchObject({ kind:"camera", owner:"You", data:{ bought:uid } });
  assert(paid > ended && serve > paid && delivered > serve && mine("ante"));
  const collected = takes.flatMap(t => t.things);
  expect(new Set(collected).size).toBe(4);
  expect(collected).toHaveLength(4);
  for (const t of takes) expect(t).toMatchObject({ hand:"Sal", kind:"purchase", to:"house", spent:debit[0].tick });
  expect(takes.at(-1)?.left).toBe(0);
  expect([...collected, ...own().map(t => t.id)].sort()).toEqual(oldMoney.slice().sort());
  expect([v().seats.You.dollars, v().potDollars, worthOf(own()), spent]).toEqual([150,priorPot,15,40]);
  expect([shop.givenBack, shop.buying.queue, w.shop.held]).toEqual([[],[],[]]);

  // Actual pickup and placement, with ordinary reach if necessary.
  activate(bought.p[0] < 0 ? "left" : "right");
  point(bought.p);
  button("down"); step(170);
  mark("pickup", snapshot());
  if (!bought.heldBy && !w.hands[mouse.active()].holds) {
    button("up"); step(90); point(bought.p);
    mouse.push(w.tick,{type:"key",code:"KeyE",down:true}); step(60);
    for (let i = 0; i < 6; i++) { aim(bought.p); step(12); }
    button("down"); step(150);
    mouse.push(w.tick,{type:"key",code:"KeyE",down:false}); step(60);
    mark("lean pickup", snapshot());
  }
  expect(bought.heldBy).toBe(mouse.active());
  expect(w.hands[mouse.active()].holds).toBe(uid);
  point([mouse.active() === "right" ? .29 : -.29,config.seat.tableHeightM,.16]);
  step(60); button("up"); step(150);
  mark("placed", snapshot());
  expect(bought.heldBy).toBeNull();
  expect(bought.where).toBe("table");
  expect(bought.owner).toBe("You");
  expect(mine("ante")).toBe(true);
  const top = own().filter(t => t.kind === "stack" && t.asleep && t.where === "table")
    .sort((a,b) => b.p[1]-a.p[1] || b.p[0]-a.p[0])[0];
  activate(top.p[0] < 0 ? "left" : "right");
  mark("new ante", { id:top.id, collected, refusedInPrice:collected.includes("stack.You.12") });
  expect(collected).not.toContain(top.id);
  const second = drag(top.id);
  expect(events.filter(e => e.tick === second && e.kind === "ante_paid")).toMatchObject([{ seat:"You", hand:2, stacks:1, dollars:10 }]);
  const fresh = () => handOf(w.things,"You");
  until(() => events.some(e => e.kind === "deal_done" && e.hand === 2) && fresh().length === 5 &&
    fresh().every(c => !c.data.path && c.asleep && c.where === "table" && !c.heldBy), 9000);
  const next = fresh(), referee = night.set.game.night()!.result().refereeProblems;
  mark("new deal", { ...snapshot(), oldMoney, collected, ante:top.id, referee, inputs, next:next.map(t => [t.id,t.owner,t.data.slot,t.data.spot]), logical:v().seats.You.cards,
    men:Object.values(w.men).map(m => [m.action,m.from.length]) });
  expect(next.map(cardOfThing)).toEqual(v().seats.You.cards);
  expect(new Set(next.map(t => t.id)).size).toBe(5);
  expect(next.every((t,i) => t.owner === "You" && t.data.slot === i && t.data.spot === "row")).toBe(true);
  expect([v().handNumber,v().seats.You.dollars,worthOf(own()),v().potDollars,worthOf(potOf(w.things))]).toEqual([2,140,14,40,4]);
  expect([...collected,top.id,...own().map(t => t.id)].sort()).toEqual(oldMoney.slice().sort());
  expect(events.filter(e => e.kind === "money_spent")).toEqual(debit);
  expect(events.filter(e => e.kind === "ante_paid" && e.seat === "You")).toHaveLength(2);
  expect(events.filter(e => e.kind === "deal_done")).toHaveLength(2);
  expect(w.shop.bought).toMatchObject([{ uid, item:"camera" }]);
  expect(w.things.list.filter(t => t.data.bought === uid)).toMatchObject([{ id:uid,kind:"camera",owner:"You" }]);
  expect(taps).toEqual(["shop.card.pick",category,"shop.tile:camera","shop.buy"]);
  // The shop itself adds each notification on the following tick
  // (shop/system.ts gives). They are not mouse presses or extra wagers.
  const notices = [
    { name:"buy.card", man:null, happenedTick:opened },
    { name:"buy.camera", man:null, happenedTick:delivered },
  ];
  assert(opened > ended && opened < paid);
  const dispatched = night.set.shop.dispatchedEvents();
  mark("notifications", { dispatched, moves, seen:events.filter(e => e.kind === "thing_done") });
  expect(dispatched).toMatchObject(notices.map(n => ({
    event:n.name, man:null, dispatchedTick:n.happenedTick, givenTick:n.happenedTick + 1,
  })));
  expect(events.filter(e => e.kind === "thing_done")).toMatchObject(notices.map(n => ({
    ...n, hand:2, tick:n.happenedTick + 1,
  })));
  expect(inputs).toEqual(["push_stacks","knock","push_stacks","cards_past_line","thing","thing","push_stacks"]);
  expect(moves).toStrictEqual([
    { do:"push_stacks", stacks:1 }, { do:"knock" }, { do:"push_stacks", stacks:1 },
    { do:"cards_past_line", cards:[1] }, ...notices.map(n => ({ do:"thing", ...n })),
    { do:"push_stacks", stacks:1 },
  ]);
  expect(collected).toEqual(["stack.You.12","stack.You.10","stack.You.8","stack.You.6"]);
  expect(top.id).toBe("stack.You.13");
  expect(shop.buying.purchaseHistory).toMatchObject([{ uid, itemId:"camera", priceDollars:40 }]);
  expect(Object.values(w.men).map(m => m.from.length)).toEqual([12,12,12]);
  expect(referee).toEqual([]);
},240000);
