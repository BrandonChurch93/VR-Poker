// THE HELD HOUSE CARD AND A REACH PAST IT (the lead's B9162, Dec 16, 2026). The whole table, seed 1987, the mouse's own
// events and nothing else. The card is read in one hand (hands.mouse-price.test.ts); a lighter and a glass are bought
// on it and served: the glass rests at (0.180, 0.100), behind the held print as the leaned eyes see it.
// (1) leaned with E, the pointer on the glass, a press: the hand takes the glass and nothing is bought. RED on
//     ad36203b5 (MEASURED: nothing taken, the card $180 to $170, an order made: the pointer's ray met the print in
//     its Buy plate, uv 0.93, 0.54); green with the change proposed for src/hands/sources/mouse.ts (the hands' file):
//     a press on the thing the lean was begun for, the pointer then clear of the print, is the take.
// (2) sat back, a press on Buy buys once, as before.
// (3) A MEASURE, NOT A BAR OF THE BUY: leaned with E, the pointer on the middle of Buy (uv 0.70, 0.50): on ad36203b5
//     and with the change alike the fingertip stands on the print off the plate (uv 0.79, 0.68) and nothing is
//     bought. Told to the lead; the row holds only that no thing is taken and nothing is bought twice.
// By ticks, never by seconds. A headset is UNKNOWN.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard } from "../src/shop/touch";

const start = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const made = createEngine({ seed: 1987, systems });
  const world = made.world;
  // every tick's happenings are read: the house is paid by a money_spent of that tick
  let spent = 0;
  /** Where the free hand's fingertip stood on the print for two ticks running, as the shop reads it (u, v), while `on`: the first such place. */
  const trace: { on: boolean; uv: [number, number] | null; was: [number, number] | null } = { on: false, uv: null, was: null };
  const engine = {
    step: (n: number) => {
      for (let i = 0; i < n; i++) {
        made.step(1);
        for (const h of world.game.happenings as readonly { kind: string; to?: string }[]) if (h.kind === "money_spent" && h.to === "house") spent++;
        if (trace.on) {
          const pose = cardPoseOfWorld(world);
          const side: HandSide = world.hands.left.holds === null ? "left" : "right";
          const f = pose ? fingerOnCard(world, side, pose, cardStateOfWorld(world), config) : null;
          const now: [number, number] | null = f && f.uv && f.touching ? [f.uv[0], f.uv[1]] : null;
          if (trace.uv === null && now && trace.was && Math.hypot(now[0] - trace.was[0], now[1] - trace.was[1]) < 1e-6) trace.uv = now;
          trace.was = now;
        }
      }
    },
    setSource: made.setSource.bind(made),
  };
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  let x = 0, y = -0.2;
  const push = (e: MouseEvent) => mouse.push(world.tick, e);
  const move = (to: Vec3, n = 20) => {
    const s = mouse.screenOf(to)!;
    const x0 = x, y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + ((s[0] - x0) * i) / n;
      y = y0 + ((s[1] - y0) * i) / n;
      push({ type: "move", x, y });
      engine.step(1);
    }
  };
  const key = (code: string) => {
    push({ type: "key", code, down: true });
    engine.step(1);
    push({ type: "key", code, down: false });
    engine.step(1);
  };
  const card = world.things.list.find((t) => t.kind === "house_card")!;
  const takeAndRead = (): HandSide => {
    move(card.p);
    engine.step(20);
    push({ type: "down" });
    engine.step(60);
    key("KeyF");
    engine.step(60);
    const holder: HandSide = world.hands.left.holds === card.id ? "left" : "right";
    if (mouse.active() === holder) key("Tab");
    engine.step(10);
    push({ type: "up" });
    engine.step(30);
    return holder;
  };
  const regions = () => getHouseCardLayout(cardStateOfWorld(world), config).regions;
  const has = (press: string) => regions().some((r) => r.press === press);
  const spot = (press: string): Vec3 => {
    const [u0, v0, u1, v1] = regions().find((r) => r.press === press)!.uv;
    return cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2);
  };
  const click = (press: string) => {
    move(spot(press));
    engine.step(10);
    push({ type: "down" });
    engine.step(8);
    push({ type: "up" });
    engine.step(90);
  };
  /** A thing bought on the card and served: the thing at rest on the table. */
  const buy = (item: string) => {
    if (!has(`shop.tile:${item}`)) {
      if (has("shop.back")) click("shop.back");
      for (const c of regions().filter((r) => r.press?.startsWith("shop.category:")).map((r) => r.press!)) {
        if (has(`shop.tile:${item}`)) break;
        click(c);
      }
    }
    const n = world.shop!.bought.length;
    click(`shop.tile:${item}`);
    click("shop.buy");
    for (let i = 0; i < 3000; i++) {
      engine.step(1);
      const made = world.things.list.filter((t) => typeof t.data?.bought === "string" && t.where !== "away").at(-1);
      if (world.shop!.bought.length > n && made && made.asleep === true && made.data?.path !== true && world.shop!.serve === null) return made;
    }
    throw new Error(`the ${item} was not served`);
  };
  /** The lighter, then the glass (the browser's order, B9162): the glass comes to rest beside the lighter. */
  const buyGlass = () => {
    buy("lighter");
    return buy("glass");
  };
  /** Is this point of the room under the held card's print, as the pointer sees it? */
  const underPrint = (p: Vec3): boolean => {
    const pose = cardPoseOfWorld(world);
    const at = mouse.screenOf(p);
    if (!pose || !at) return false;
    const q = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([a, b]) => mouse.screenOf(cardPointOfUv(pose, a, b))!);
    let inside = false;
    for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
      const a = q[i]!, b = q[j]!;
      if (a[1] > at[1] !== b[1] > at[1] && at[0] < ((b[0] - a[0]) * (at[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
  const paid = () => spent;
  return { engine, world, mouse, card, move, push, key, takeAndRead, click, spot, buyGlass, paid, underPrint, trace, regions };
};

describe("the held house card and a reach past it", () => {
  it("(1) leaned with E, the pointer on the served glass, a press: the free hand takes the glass; nothing is bought, the card stays held", () => {
    const t = start();
    const { world, engine, push, card } = t;
    const holder = t.takeAndRead();
    const free: HandSide = holder === "left" ? "right" : "left";
    const glass = t.buyGlass();
    const dollars = world.shop!.card!.dollars, bought = world.shop!.bought.length, paid = t.paid();
    expect(world.shop!.card!.view).toBe("detail");
    t.move(glass.p);
    engine.step(10);
    push({ type: "key", code: "KeyE", down: true });
    engine.step(60);
    t.move(glass.p, 18);
    engine.step(10);
    t.move(glass.p, 6);
    engine.step(10);
    const head = world.hands.head!.p;
    const under = t.underPrint(glass.p);
    console.log(`the reach past the held card, MEASURED: the card in the ${holder} hand; the glass at (${glass.p[0].toFixed(3)}, ${glass.p[2].toFixed(3)}), under the print as the pointer sees it: ${under}`);
    t.trace.on = true;
    push({ type: "down" });
    let at = -1;
    for (let i = 0; i < 120 && at < 0; i++) {
      engine.step(1);
      if (world.hands[free].holds === glass.id) at = i + 1;
    }
    push({ type: "key", code: "KeyE", down: false });
    engine.step(90);
    console.log(`the reach past the held card, MEASURED: head (${head.map((v) => v.toFixed(3)).join(", ")}) when pressed; the ${free} hand holds the glass ${at} ticks after the button went down; card $${dollars} to $${world.shop!.card!.dollars}; bought ${bought} to ${world.shop!.bought.length}; orders ${world.shop!.orders.length}; paid to the house ${paid} to ${t.paid()}`);
    expect(at).toBeGreaterThan(0);
    expect(world.hands[free].holds).toBe(glass.id);
    expect(world.hands[holder].holds).toBe(card.id);
    expect(world.shop!.card!.dollars).toBe(dollars);
    expect(world.shop!.bought.length).toBe(bought);
    expect(world.shop!.orders.length).toBe(0);
    expect(t.paid()).toBe(paid);
  }, 240_000);

  it("(2) sat back, a press on Buy buys once more, as before", () => {
    const t = start();
    const { world } = t;
    t.takeAndRead();
    t.buyGlass();
    const dollars = world.shop!.card!.dollars as number, paid = t.paid();
    t.click("shop.buy");
    const t0 = world.tick;
    for (let i = 0; i < 3000 && t.paid() === paid; i++) t.engine.step(1);
    t.engine.step(600);
    console.log(`Buy sat back, MEASURED: card $${dollars} to $${world.shop!.card!.dollars}; paid to the house ${paid} to ${t.paid()}, ${world.tick - t0 - 600} ticks after the press; bought ${world.shop!.bought.length}`);
    expect(world.shop!.card!.dollars as number).toBeLessThan(dollars);
    expect(t.paid()).toBe(paid + 1);
  }, 240_000);

  it("(3) a measure, not a bar of the Buy: leaned with E, the pointer on the middle of Buy, a press: where the fingertip touches the print and what is bought are printed; no thing is taken, the card stays held, at most one thing is bought", () => {
    const t = start();
    const { world, engine, push, card } = t;
    const holder = t.takeAndRead();
    const free: HandSide = holder === "left" ? "right" : "left";
    t.buyGlass();
    const dollars = world.shop!.card!.dollars as number, paid = t.paid();
    t.move(t.spot("shop.buy"));
    engine.step(10);
    push({ type: "key", code: "KeyE", down: true });
    engine.step(60);
    // the lean carries the held card with it: the pointer is brought to Buy again until the head has stopped
    let stillAt = -1;
    for (let i = 0; i < 40 && stillAt < 0; i++) {
      const was = [...world.hands.head!.p];
      t.move(t.spot("shop.buy"), 6);
      engine.step(10);
      if (was.every((v, k) => v === world.hands.head!.p[k])) stillAt = i;
    }
    t.move(t.spot("shop.buy"), 6);
    const head = world.hands.head!.p;
    const plate = t.regions().find((r) => r.press === "shop.buy")!.uv;
    t.trace.on = true;
    push({ type: "down" });
    engine.step(8);
    push({ type: "up" });
    engine.step(90);
    push({ type: "key", code: "KeyE", down: false });
    engine.step(90);
    for (let i = 0; i < 3000 && t.paid() === paid && world.shop!.card!.dollars !== dollars; i++) engine.step(1);
    const uv = t.trace.uv;
    console.log(`Buy leaned, MEASURED: head (${head.map((v) => v.toFixed(3)).join(", ")}) when pressed, still on try ${stillAt}; the Buy plate uv ${plate.map((v) => v.toFixed(2)).join(", ")}; the fingertip stood on the print at ${uv ? `uv ${uv[0].toFixed(2)}, ${uv[1].toFixed(2)}` : "no place"}; card $${dollars} to $${world.shop!.card!.dollars}; paid to the house ${paid} to ${t.paid()}; the ${free} hand holds ${world.hands[free].holds}`);
    expect(world.hands[free].holds).toBeNull();
    expect(world.hands[holder].holds).toBe(card.id);
    expect(t.paid() - paid).toBeLessThanOrEqual(1);
  }, 240_000);
});
