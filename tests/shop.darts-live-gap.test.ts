// kit/13 §§4–7. Desktop from the seat. No shop presses, staged props, skips or autoplay.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { DARTBOARD, STICK, stuckDartsOf } from "../src/shop/stuck";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

async function play(recovery: boolean) {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const v = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(v.aim, v.from) });
  night.setSource(mouse);
  const get = (id: string) => w.things.list.find(t => t.id === id)!;
  const money = () => w.game.view!.seats.You.dollars;
  const cards = () => w.game.view!.seats.You.cards.map(c => c.rank + ":" + c.suit).join(",");
  const stuck = (id: string) => stuckDartsOf(w).find(d => d.id === id);
  const board: Vec3 = [DARTBOARD.at[0], DARTBOARD.at[1], DARTBOARD.faceZ];
  const shots: { id: string; tick: number; speed: number }[] = [];
  const contact: { id: string; what: string; on: string; speed: number; tick: number }[] = [];
  const caught = new Map<string, string>(), swept = new Map<string, number>();
  const fallen: string[] = [];
  let x = 0, y = -.2, paid = 0, antes = 0, folded = 0, gaps = 0, seen = 0, mixed = 0;
  let watch = "", pot = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      const hand = w.hands.right.holds;
      engine.step(1);
      if (hand?.startsWith("bought.") && get(hand).where === "air" && w.hands.right.holds !== hand)
        shots.push({ id: hand, tick: w.tick, speed: Math.hypot(...get(hand).v) });
      for (const e of w.things.happened) if (e.id.startsWith("bought.") && e.speed > 0)
        contact.push({ id: e.id, what: e.what, on: String(e.on), speed: e.speed, tick: w.tick });
      for (const d of w.shop.dartHeld ?? []) caught.set(d.id, d.man);
      for (const s of w.shop.spends) {
        expect([s.what, s.stacks, s.to]).toEqual(["darts", 2, "house"]);
        paid++;
      }
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
        if (e.kind === "ante_paid" && e.seat === "You") antes++;
        if (e.kind === "move" && e.seat === "You" && e.move === "fold") folded++;
      }
      const view = w.game.view;
      if (watch && (cards() !== watch || view?.potDollars !== pot ||
          w.game.pending?.actor !== "You" || w.game.pending.what !== "turn"))
        throw Error("shop or throw changed the player's turn at " + w.tick);
      const gap = view?.stage === "none" && view.handNumber > 0;
      if (gap) gaps++;
      let visible = 0;
      for (const id of fallen) {
        const d = get(id), xy = mouse.screenOf(d.p);
        if (d.where === "away") {
          if (!swept.has(id)) {
            expect(gap).toBe(true);
            expect(xy![1], "clear the whole shaft, not just its middle").toBeLessThan(-1.1);
            swept.set(id, w.tick);
          }
        } else {
          if (d.where !== "floor" || swept.has(id)) throw Error("lost or revived " + id);
          if (gap && xy?.every(a => Math.abs(a) < 1)) visible++;
        }
      }
      if (visible === 2) seen++;
      if (visible === 1 && swept.size === 1) mixed++;
    }
  };
  const wait = (ok: () => boolean) => {
    for (let i = 0; i < 5000 && !ok(); i++) step();
    expect(ok(), "stalled at " + w.tick).toBe(true);
  };
  const move = (a: number, b: number, n = 20) => {
    if (Math.max(Math.abs(a), Math.abs(b)) > 1) throw Error("off screen at " + w.tick);
    for (let i = 1; i <= n; i++) {
      mouse.push(w.tick, { type: "move", x: x + (a - x) * i / n, y: y + (b - y) * i / n });
      step();
    }
    x = a; y = b;
  };
  const point = (p: Vec3, n = 20) => move(...mouse.screenOf(p)!, n);
  const press = (down: boolean, n = 1) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(n); };
  const key = (code: string, down: boolean, n = 1) => { mouse.push(w.tick, { type: "key", code, down }); step(n); };
  const tap = (code: string, n: number) => { key(code, true); key(code, false, n); };
  const right = () => { if (mouse.active() !== "right") tap("Tab", 20); };
  const lookDown = () => { move(-.9, .95, 10); press(true, 2); move(.9, -.95); press(false, 12); };
  const lookUp = (n: number) => { move(.9, -.95, 10); press(true, 2); move(-.1, .58, n); press(false, 12); };
  const ante = () => {
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
    point(stack.p); step(32); press(true, 110);
    expect(w.hands[mouse.active()].holds).toBe(stack.id);
    point([0, config.seat.tableHeightM, .1]); step(135); press(false);
    wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
    expect(w.game.view!.seats.You.cards).toHaveLength(5);
    watch = cards(); pot = w.game.view!.potDollars;
    right();
  };
  const click = (name: string) => {
    const [l, t, r, b] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(a => a.press === name)!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (l + r) / 2, (t + b) / 2));
    step(10); press(true, 8); press(false, 90);
  };
  const buy = (order: number) => {
    const priceFrom = money(), lay: Vec3 = [...get("house_card").p];
    point(lay); step(20); press(true, 60); tap("KeyF", 60); tap("Tab", 10); press(false, 30);
    if (w.shop.card.category !== "Fun and games") click("shop.category:Fun and games");
    click("shop.tile:darts"); click("shop.buy"); click("shop.back");
    tap("Tab", 10); press(true, 30); point([lay[0], .745, lay[2]], 40); step(20); press(false, 90);
    expect(get("house_card").where).toBe("table");
    const uid = "bought." + order;
    const fresh = () => w.things.list.filter(t => t.data.bought === uid && t.kind === "dart");
    wait(() => fresh().length === 3 && fresh().every(t => t.asleep));
    step(12);
    expect([paid, money(), fresh().every(d => d.owner === "You")]).toEqual([order, priceFrom - 20, true]);
    return fresh().map(d => d.id);
  };
  const pick = (id: string, settle = 0) => {
    point(get(id).p, 24); step(10); key("KeyE", true, 60);
    point(get(id).p, 18); step(10); point(get(id).p, 6); step(10);
    press(true);
    for (let i = 1; i < 120 && get(id).where !== "hand"; i++) step();
    expect(w.hands.right.holds).toBe(id);
    step(settle); key("KeyE", false, 90);
  };
  const uses = () => night.set.shop.dispatchedEvents().map(e => e.event).filter(e => e.startsWith("use.darts."));
  const sound = (id: string, source: string) => w.sound.events.some(e => e.id === id && e.source === source);
  const release = (id: string) => {
    press(false);
    wait(() => get(id).where === "away" || (get(id).asleep && get(id).where === "floor"));
    wait(() => !w.shop.dartHeld?.some(d => d.id === id));
    step(16);
  };
  const stickRail = (id: string) => {
    pick(id, 48);
    mouse.push(w.tick, { type: "wheel", dy: -1000 });
    move(.4, -.67, 24); step(20); move(.5, -1, 10);
    mouse.push(w.tick, { type: "wheel", dy: 1000 }); step(4); release(id);
    expect(contact.find(e => e.id === id && e.on === "rail")!.speed).toBeGreaterThanOrEqual(STICK.speedMps);
    expect(stuck(id)?.on).toBe("rail");
  };
  ante();
  if (recovery) {
    const [recover, fast, spare] = buy(1);
    pick(recover, 48);
    mouse.push(w.tick, { type: "wheel", dy: -500 });
    move(.14, -.49, 24); step(20); move(.35, -1, 10); release(recover);
    expect(contact.some(e => e.id === recover && e.what === "landed" && e.on === "floor")).toBe(true);
    expect([get(recover).where, get(recover).asleep, stuck(recover)]).toEqual(["floor", true, undefined]);
    expect(sound("darts.bounce", "floor")).toBe(true);
    lookDown(); pick(recover, 48);
    tap("Tab", 5); press(false, 10); lookUp(24); tap("Tab", 15);
    expect(w.hands.right.holds).toBe(recover);
    point(board, 24); step(10); press(true, 6); point(board, 24); step(20); release(recover);
    expect(stuck(recover)).toMatchObject({ on: "dartboard", bull: true });
    expect([money(), uses()]).toEqual([170, ["use.darts.bull"]]);
    stickRail(fast);
    expect(shots.map(s => s.id)).toEqual([recover, recover, fast]);
    expect(shots[1].speed).toBeGreaterThan(3);
    expect(stuck(recover)!.tick - shots[1].tick).toBeGreaterThanOrEqual(10);
    expect([get(spare).owner, get(spare).where]).toEqual(["You", "table"]);
    console.log("MEASURED recovery", { shots, contact });
    return;
  }
  const [sal, vince, donnie] = buy(1);
  for (const [id, man] of [[sal, "Sal"], [vince, "Vince"], [donnie, "Donnie"]] as const) {
    const temper = w.shop.temper[man];
    pick(id);
    point(w.men[man].headDrawn!.p, 24); step(30); point(w.men[man].headDrawn!.p, 2); step(4);
    release(id);
    const hit = contact.find(e => e.id === id && e.what === "hit" && e.on === man)!;
    expect(hit.tick).toBeGreaterThan(shots.find(s => s.id === id)!.tick);
    expect(w.shop.temper[man]).toBe(temper + 1);
    expect(sound(man === "Donnie" ? "darts.bounce" : "catch.palm", man)).toBe(true);
  }
  expect([...caught]).toEqual([[sal, "Sal"], [vince, "Vince"]]);
  expect(stuck(sal)).toBeUndefined();
  expect(stuck(vince)).toMatchObject({ by: "Vince", on: "dartboard" });
  expect(stuck(vince)!.bull).toBeUndefined();
  expect(stuck(vince)!.tick).toBeGreaterThan(stuck(vince)!.fromTick!);
  expect(uses()).toEqual(["use.darts.hit.sal", "use.darts.hit.vince", "use.darts.hit.donnie"]);
  expect(get(donnie).where).toBe("floor");
  fallen.push(donnie);
  const [bull, rail, spare] = buy(2);
  pick(bull); point(board, 24); step(20); release(bull);
  expect(stuck(bull)).toMatchObject({ on: "dartboard", bull: true });
  pick(rail, 48);
  mouse.push(w.tick, { type: "wheel", dy: -500 });
  move(.14, -.67, 24); step(20); move(.22, -1, 10); release(rail);
  expect(contact.find(e => e.id === rail && e.on === "rail")!.speed).toBeLessThan(STICK.speedMps);
  expect(get(rail).where).toBe("floor");
  fallen.push(rail);
  for (const id of fallen) {
    expect(contact.some(e => e.id === id && e.what === "landed" && e.on === "floor")).toBe(true);
    expect([get(id).where, get(id).asleep, stuck(id)]).toEqual(["floor", true, undefined]);
  }
  expect(sound("darts.bounce", "floor")).toBe(true);
  expect([money(), uses().filter(e => e === "use.darts.bull").length]).toEqual([150, 1]);
  watch = "";
  right();
  point(get(tablePort.playerCards(w).find(c => c.place === 2)!.id).p); step(32); press(true, 110);
  expect(w.hands.right.holds).toBe("fan.You");
  point([0, .74, .06]); step(100); press(false, 100); move(.45, .1);
  lookDown(); wait(() => gaps > 12);
  expect([folded, swept.size]).toEqual([1, 0]);
  expect(seen).toBeGreaterThan(12);
  lookUp(45);
  expect([...swept.keys()]).toEqual([rail, donnie]);
  expect(mixed, "only the lower dart cleared the picture").toBeGreaterThan(0);
  ante();
  expect([antes, money(), w.game.view!.handNumber]).toEqual([2, 140, 2]);
  expect([get(spare).owner, get(spare).where]).toEqual(["You", "table"]);
  const [fresh, ...spares] = buy(3);
  stickRail(fresh);
  expect(shots.map(s => s.id)).toEqual([sal, vince, donnie, bull, rail, fresh]);
  expect(shots.every(s => s.speed > .35)).toBe(true);
  expect([spare, ...spares].every(id => get(id).owner === "You" && get(id).where === "table")).toBe(true);
  expect(money()).toBe(120);
  console.log("MEASURED", { shots, contact, seen, mixed, swept: [...swept], antes, paid });
}

it("buy and throw during a turn; tidy only unseen fallen darts in the gap, ante and buy again", () => play(false));
it("re-grab a floor dart and throw it into the bull; a fast throw sticks in the rail", () => play(true));
