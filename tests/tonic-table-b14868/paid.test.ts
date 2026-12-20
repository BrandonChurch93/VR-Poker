// B14868. A single live mouse source from the first tap to the next hand.
// No direct presses, prescribed outcomes, private input poses or time jumps.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { aimAtHead, HAIR_AIM, lookUpHolding } from "../helpers/aim-at-head";

beforeAll(async () => { console.log((await readTheList()).said); });

for (const man of ["Donnie", "Vince"] as const) it(man + ": pay, cut, repair, ante and fold by mouse", () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, shop = night.set.shop;
  const view = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(view.aim, view.from), fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource(mouse);
  const side = man === "Vince" ? "left" : "right";
  const cut = man === "Vince" ? "use.clippers.hair.vince" : "use.clippers.mustache.donnie";
  const grow = "use.tonic.grow." + man.toLowerCase();
  const log = (...values: unknown[]) => console.log(JSON.stringify([man, w.tick, ...values]));
  const bank = () => w.game.view!.seats.You.dollars;
  const pile = () => worthOf(moneyOf(w.things, "You")) * config.game.stackValue;
  const presses: string[] = [], paid: [string, number][] = [], words: [string, number | undefined][] = [];
  const events = shop.dispatchedEvents();
  let x = 0, y = -.2, seen = 0, antes = 0, folds = 0, lastAction = "";
  const snapshot = () => log(w.game.pending, w.shop.card?.category, w.shop.card?.selected,
    w.hands.left.holds, w.hands.right.holds, w.shop.hair, w.things.list.filter(t => t.data?.bought).map(t => [t.id, t.where, t.p]));
  function step(n = 1) {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      const touch = shop.cardTouch();
      for (const p of touch.presses) if (!p.startsWith("shop.hover:")) {
        expect(touch.fingers.some(f => f.touching && (p === "shop.card.pick" || f.hit.press === p))).toBe(true);
        presses.push(p); log(p);
      }
      for (const h of w.game.happenings) {
        if (h.kind === "money_spent") { paid.push([h.what, h.dollars]); log(h.what, h.dollars, bank()); }
        if (h.kind === "ante_paid" && h.seat === "You") { antes++; log("ante", bank()); }
        if (h.kind === "move" && h.seat === "You" && h.move === "fold") { folds++; log("fold"); }
        if (h.kind === "hand_ended" || h.kind === "shuffle_started") log(h.kind);
      }
      for (; seen < events.length; seen++) log(events[seen].event, events[seen].moment, w.shop.hair);
      for (const l of w.talk.started) if (l.what === "line" && l.speaker === man) {
        words.push([l.lineId, l.setOffTick]); log(l.lineId, l.setOffTick, l.endTick);
      }
      const action = w.men[man].action;
      if (action !== lastAction) { log(action); lastAction = action; }
    }
  }
  function wait(done: () => boolean, label: string, limit = 5400) {
    for (let i = 0; i < limit && !done(); i++) step();
    if (!done()) snapshot();
    expect(done(), label + " at " + w.tick).toBe(true);
  }
  const push = (event: MouseEvent) => mouse.push(w.tick, event);
  function go(a: number, b: number, n: number) {
    if (Math.max(Math.abs(a), Math.abs(b)) > 1) throw Error("offscreen " + [w.tick, a, b]);
    for (let i = 1; i <= n; i++) {
      push({ type: "move", x: x + (a - x) * i / n, y: y + (b - y) * i / n });
      step();
    }
    x = a; y = b;
  }
  const point = (p: Vec3, n = 20) => go(...mouse.screenOf(p)!, n);
  const down = () => push({ type: "down" }), up = () => push({ type: "up" });
  const key = (code: string, down: boolean) => push({ type: "key", code, down });
  const tab = () => { key("Tab", true); step(3); key("Tab", false); step(10); };
  function tap(id: string, result = id) {
    const region = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === id);
    const [u, v, r, b] = region!.uv, before = presses.length;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (u + r) / 2, (v + b) / 2));
    step(10); down(); step(8); up(); step(120);
    expect(presses.slice(before), id).toEqual([result]);
  }
  const pending = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  wait(() => pending("ante"), "ante"); step(120);
  const initial = bank(), normal = { ...w.shop.hair };
  log("opening", initial, pile(), normal);
  expect(pile()).toBe(initial);
  const category = "shop.category:Bad ideas";
  tap(category, "shop.card.pick"); tap(category);
  for (const item of ["clippers", "tonic"]) {
    tap("shop.tile:" + item); tap("shop.buy"); tap("shop.back");
    wait(() => w.shop.bought.some(b => b.item === item), item);
    step(120); snapshot();
    const left = initial - (item === "clippers" ? 30 : 60);
    expect([bank(), pile(), w.shop.card!.dollars]).toEqual([left, left, left]);
  }
  expect(paid).toEqual([["clippers", 30], ["tonic", 30]]);
  expect([bank(), pile()]).toEqual([initial - 60, initial - 60]);
  if (side === "left") tab();
  for (const tool of ["clippers", "tonic"]) {
    const uid = w.shop.bought.find(b => b.item === tool)!.uid;
    const thing = w.things.list.find(t => t.id === uid)!;
    point(thing.p); step(10); key("KeyE", true); step(60);
    for (let i = 0; i < 4; i++) { point(thing.p, 6); step(8); }
    down(); wait(() => w.hands[side].holds === uid, "grip " + uid, 150);
    log("took", uid, side); key("KeyE", false); step(90);
    lookUpHolding({ world: w, mouse, step, go, down, up, key: (_, state) => key("Tab", state) }, man);
    const target: Vec3 = tool === "clippers" && man === "Donnie" ? [0, -.058 / .198, .123 / .142] : HAIR_AIM[man];
    const aim = () => aimAtHead(w, man, target);
    point(aim()); step(10); key("KeyE", true);
    for (let i = 0; i < 240; i++) {
      if (i === 120 || i === 180) key("KeyT", true);
      if (i === 140 || i === 200) key("KeyT", false);
      point(aim(), 1);
      if (w.hands[side].holds !== uid) throw Error("lost " + uid + " at " + w.tick);
    }
    key("KeyE", false); step(90); up(); step(150);
    snapshot();
    expect(w.hands[side].holds).toBeNull();
    expect(w.shop.hair).toEqual(tool === "tonic" ? normal : man === "Vince" ?
      { ...normal, vinceHairCut: true } : { ...normal, donnieMustacheWhole: false });
    const event = tool === "clippers" ? cut : grow;
    expect(events.filter(e => e.event === event)).toHaveLength(1);
    const answer = events.find(e => e.event === event)!;
    wait(() => answer.givenTick !== null && w.men[man].action === "idle" &&
      !night.set.talk.talk()!.talk.shopMomentPending(event, answer.dispatchedTick), "recover " + event);
    const line = tool === "clippers" ? (man === "Donnie" ? "G5.05" : "G5.06") : (man === "Donnie" ? "G5.11" : "G5.12");
    expect(words).toContainEqual([line, answer.dispatchedTick]);
    log("idle", event, answer.givenTick, bank(), pile());
    // Undo the helper's ordinary drag on empty space, with both hands free.
    const dx = man === "Donnie" ? .24 : -.24;
    const edge = dx > 0 ? -.96 : .96;
    go(edge + dx, .95, 20); down(); step(2); go(edge, .45, 20); up(); step(60);
  }
  if (side === "left") tab();
  const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack")
    .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
  point(stack.p); step(32); down(); step(110);
  // Cash automatically goes to the nearer free hand, not necessarily the tool hand.
  log("ante grip", mouse.active(), w.hands.left.holds, w.hands.right.holds, stack.id);
  expect(w.hands[mouse.active()].holds).toBe(stack.id);
  point([0, config.seat.tableHeightM, .1]); step(135); up(); step();
  wait(() => pending("turn"), "deal");
  expect(antes).toBe(1);
  const card = tablePort.playerCards(w).find(c => c.place === 2)!;
  point(w.things.list.find(t => t.id === card.id)!.p); step(32); down(); step(110);
  point([0, .74, .06]); step(100); up(); step(100); go(.45, .1, 20);
  wait(() => pending("ante") && w.game.view!.handNumber === 2, "second ante", 12000);
  expect(folds).toBe(1);
  expect(w.shop.hair).toEqual(normal);
  // Vince turns during the stroke: bare skin buzzes and raises a warning, not a second cut.
  expect(events.filter(e => e.event.startsWith("use.")).map(e => e.event)).toEqual(
    man === "Donnie" ? [cut, grow] : [cut, "use.clippers.skin.vince", grow]);
  if (man === "Vince") {
    const warning = events.find(e => e.event === "temper.vince.2")!;
    expect(words).toContainEqual(["H2.04", warning.dispatchedTick]);
  }
  expect(paid).toHaveLength(2);
  log("second ante", bank(), pile(), w.shop.hair);
}, 120_000);
