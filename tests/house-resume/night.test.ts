// The input-level counterpart to the browser tab switch. cancel is the
// source event sent by main.ts on blur; this test does not fire DOM events.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

it("interrupt Detail with the tile still down; keep the card, back out and play one ante", () => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16/9, fovDegrees: eyesFovDegrees(config, 16/9), ahead: sub(aim, from) });
  n.setSource(mouse);
  const id = "house_card", card = () => w.things.list.find(t => t.id === id)!;
  const y = tablePort.layout(w).feltY;
  const presses: string[] = [], payments: number[] = [], trace: unknown[] = [], moves: unknown[] = [];
  const faults: Record<string, number> = {};
  let held = false, keepDetail = false, playing = false, grip = "", phase = "sit";
  const fail = (why: string) => { faults[why] ??= w.tick; };
  const mark = (label: string) => {
    phase = label;
    trace.push({ label, tick: w.tick, active: mouse.active(), holder: card().heldBy, p: [...card().p], sleeping: card().asleep,
      open: w.shop.cardOpen, view: w.shop.card?.view, item: w.shop.card?.selected, cash: w.game.view?.seats.You.dollars,
      pot: w.game.view?.potDollars, pending: w.game.pending });
  };
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      n.engine.step(1);
      const { shop, hands } = w;
      if (hands.autoplay || n.engine.lastInputs!.presses.length) fail("shortcut");
      if (shop.orders.length || shop.bought.length || shop.spends.length || shop.held.length || shop.serve) fail("order");
      if (held && (card().heldBy !== "right" || hands.right.holds !== id || hands.left.holds || !shop.cardOpen)) fail("lost");
      if (keepDetail && (shop.card?.view !== "detail" || shop.card.selected !== "lighter")) fail("detail");
      const now = HANDS();
      if (grip !== now) { trace.push([w.tick, phase, now]); grip = now; }
      const seen = n.set.shop.cardTouch();
      for (const p of seen.presses) if (!p.startsWith("shop.hover:")) {
        presses.push(p);
        const f = seen.fingers.find(f => f.touching);
        trace.push([w.tick, p, seen.pose?.heldBy, f?.side, f?.hit.press, f?.gapM]);
        if ((p === "shop.tile:lighter" || p === "shop.back") &&
            (seen.pose?.heldBy !== "right" || f?.side !== "left" || f.hit.press !== p)) fail("finger");
      }
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent" || e.kind === "move_refused") fail(e.kind);
        if (e.kind === "ante_paid" && e.seat === "You") {
          if (!playing) fail("early ante");
          payments.push(e.dollars); trace.push([w.tick, "ante", e.dollars]);
        }
      }
      for (const m of hands.moves) {
        moves.push(m);
        if (m.do === "push_stacks" && !playing) fail("early play");
      }
    }
  };
  const HANDS = () => [w.hands.left.holds, w.hands.right.holds].join("/");
  const move = (p: Vec3, ticks = 30) => {
    const xy = mouse.screenOf(p)!;
    expect(xy && xy.every(v => Math.abs(v) < 1)).toBe(true);
    mouse.push(w.tick, { type: "move", x: xy[0], y: xy[1] }); step(ticks);
  };
  const button = (type: "down" | "up" | "cancel", ticks: number) => { mouse.push(w.tick, { type }); step(ticks); };
  const key = (code: string, ticks: number) => {
    mouse.push(w.tick, { type: "key", code, down: true });
    mouse.push(w.tick, { type: "key", code, down: false }); step(ticks);
  };
  const point = (press: string) => {
    const [a,b,c,d] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const p = cardPointOfUv(cardPoseOfWorld(w)!, (a+c)/2, (b+d)/2);
    trace.push([w.tick, press, [(a+c)/2, (b+d)/2], p]);
    move(p);
  };
  try {
    for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) step(1);
    step(120); mark("ready");
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    move(card().p); button("down", 90);
    expect(w.hands.right.holds).toBe(id); held = true;
    key("KeyF", 60); key("Tab", 12); button("up", 30); mark("read");
    expect(mouse.active()).toBe("left");
    point("shop.tile:lighter"); button("down", 60); mark("detail");
    expect(w.shop.card?.selected).toBe("lighter"); keepDetail = true;
    // The page forgets the captured pointer on blur. A release outside
    // that page sends no further event to this source.
    button("cancel", 1); mark("cancel"); step(180); mark("return");
    expect(w.game.view!.seats.You.dollars).toBe(200);
    expect(presses).toEqual(["shop.card.pick", "shop.tile:lighter"]);
    point("shop.back"); keepDetail = false; button("down", 8); button("up", 100); mark("grid");
    expect(w.shop.card?.view).toBe("grid");
    expect(presses.at(-1)).toBe("shop.back");
    key("Tab", 20); move([.005,y,.286]); button("down", 30); key("KeyF", 60);
    move([.005,y,.286], 65); held = false; button("up", 180); mark("released");
    expect(card()).toMatchObject({ heldBy: null, where: "table", asleep: true });
    expect(w.shop.cardOpen).toBe(false);
    expect(HANDS()).toBe("/");
    expect(w.game.view!.seats.You.dollars).toBe(200);
    expect(w.game.view!.potDollars).toBe(30);
    playing = true;
    const stack = w.things.list.find(t => t.id === "stack.You.14")!;
    move(stack.p); button("down", 110);
    expect([w.hands.left.holds,w.hands.right.holds]).toContain(stack.id);
    move([0,y,.1],135); button("up", 1);
    for (let j = 0; j < 4000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); j++) step(1);
    mark("played");
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect(payments).toEqual([10]);
    expect(w.game.view!.seats.You.dollars).toBe(190);
    expect(w.game.view!.potDollars).toBe(40);
    expect(presses).toEqual(["shop.card.pick","shop.tile:lighter","shop.back","shop.card.put"]);
    expect(faults).toEqual({});
  } finally { mark("end"); console.log("HOUSE_RESUME", JSON.stringify({ trace, moves, payments, presses, faults })); }
}, 90000);
