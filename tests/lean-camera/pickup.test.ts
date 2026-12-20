import { beforeAll, describe, expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { HandSide, Inputs, Vec3 } from "../../src/core/world";
import { add, dist, sub, tidy3 } from "../../src/hands/math";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout, type HouseCardHitKind } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// An ordinary first visit. No supplied purchase, hold, camera pose or UI
// state. Move events include the duplicate sent by a stationary button.
function buy(side: HandSide) {
  const game = startNight({ seed: 1987, preset: "night.first", mode: "live", byHands: true, autoplay: false });
  const w = game.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  game.setSource(mouse);
  let x = 640, y = 500;
  const seat = tidy3(w.hands.head.p);
  const pose = (v: Inputs | typeof w.hands) => {
    const h = "hands" in v ? v.hands : v;
    return structuredClone({ head: v.head.p, left: h.left.wrist.p, right: h.right.wrist.p });
  };
  let prior: ReturnType<typeof pose>[] | undefined;
  const audit = () => { prior = [pose(game.engine.lastInputs!), pose(w.hands)]; };
  const step = (ticks: number) => {
    if (!prior) { game.engine.step(ticks); return; }
    for (let i = 0; i < ticks; i++) {
      game.engine.step(1);
      const now = [pose(game.engine.lastInputs!), pose(w.hands)];
      for (const [j, p] of now.entries()) {
        const at = (j ? "solved" : "raw") + " tick " + w.tick;
        for (const k of ["head", "left", "right"] as const) {
          expect(dist(prior[j]![k], p[k]) * config.clock.tickHz, at + " speed " + k)
            .toBeLessThanOrEqual(k === "head" ? 0.7 : 2.2);
          if (k === "head") continue;
          const shoulder = add(shoulderOf(k, config), sub(p.head, seat));
          expect(dist(shoulder, p[k]), at + " arm " + k).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
        }
      }
      prior = now;
    }
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  const point = () => send({ type: "move", x: Math.fround(x) / 640 - 1, y: 1 - Math.fround(y) / 360 });
  const move = (p: Vec3, count = 4) => {
    const screen = mouse.screenOf(p);
    if (!screen || Math.max(...screen.map(Math.abs)) >= 1) throw new Error("point outside the seated view");
    const a = x, b = y;
    for (let i = 1; i <= count; ++i) {
      x = a + ((1 + screen[0]) * 640 - a) * i / count;
      y = b + ((1 - screen[1]) * 360 - b) * i / count;
      point(); step(5);
    }
  };
  const key = (code: string, down: boolean) => send({ type: "key", code, down });
  const tap = (code: string) => { key(code, true); step(2); key(code, false); step(2); };
  const button = (down: boolean, ticks: number) => {
    point(); send(down ? { type: "down" } : { type: "up" }); step(ticks);
  };
  const card = () => w.things.list.find(t => t.kind === "house_card")!;
  const click = (kind: HouseCardHitKind, id?: string) => {
    const face = cardPoseOfWorld(w);
    const region = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.kind === kind && (!id || r.id === id));
    if (!face || !region) throw new Error("missing house card control: " + kind);
    const [u, v, U, V] = region.uv;
    move(cardPointOfUv(face, (u + U) / 2, (v + V) / 2));
    step(10); button(true, 8); button(false, 90);
  };
  step(3571);
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  expect(w.game.view?.seats.You.dollars).toBe(200);
  const home: Vec3 = [...card().p];
  move(home); step(20); button(true, 60); tap("KeyF"); step(60); tap("Tab"); step(10); button(false, 30);
  click("tab", "Fun and games"); click("tile", "camera"); click("buy");
  for (let i = 0; i < 20 && !w.shop.bought.length; i++) step(120);
  step(8);
  expect(w.shop.bought).toHaveLength(1);
  expect(w.game.view?.seats.You.dollars).toBe(160);
  tap("Tab"); move(card().p); button(true, 10); tap("KeyF"); step(60); move(home); step(60);
  button(false, 100); move([0.30, 0.74, 0.32]); step(60);
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  const camera = () => w.things.list.find(t => t.kind === "camera" && t.id === "bought.1")!;
  expect(camera()).toMatchObject({ where: "table", asleep: true, heldBy: null });
  if (side === "left") tap("Tab");
  expect(mouse.active()).toBe(side);
  move(camera().p); step(24);
  const before: Vec3 = [...w.hands.head.p];
  const lean = () => {
    key("KeyE", true); step(40);
    expect(dist(before, w.hands.head.p)).toBeGreaterThan(0.1);
  };
  const nudge = () => { x += 1; point(); x -= 1; point(); };
  const aimAcross = () => { x = 640; y = 244.8; point(); step(50); };
  return { w, mouse, move, step, key, button, send, tap, camera, lean, nudge, aimAcross, audit };
}

describe("paid instant camera under a desktop lean", () => {
  for (const side of ["right", "left"] as const) {
    for (const mode of ["still", "re-aim"] as const) {
      it(side + " hand takes the same camera and can snap a print: " + mode, () => {
        const { w, lean, move, camera, button, key, step, tap, aimAcross, audit } = buy(side);
        audit();
        lean();
        if (mode === "re-aim") move(camera().p, 1);
        button(true, 95);
        expect(w.hands[side].holds).toBe(camera().id);
        key("KeyE", false); step(55);
        expect(w.hands[side].holds).toBe(camera().id);
        expect(w.hands[side === "left" ? "right" : "left"].holds).toBeNull();
        expect(w.shop.prints).toHaveLength(0);
        aimAcross();
        tap("KeyT"); step(12);
        expect(w.shop.prints).toHaveLength(1);
        expect(w.shop.prints[0].subject).toBe("Sal");
        expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
      });
    }
  }
  for (const cancel of ["no lean", "moved back", "lost pointer", "released E", "switched back"] as const) {
    it("does not resurrect the original aim: " + cancel, () => {
      const { w, lean, button, key, step, send, nudge, tap, mouse } = buy("right");
      if (cancel !== "no lean") lean();
      if (cancel === "moved back") nudge();
      if (cancel === "lost pointer") send({ type: "cancel" });
      if (cancel === "released E") key("KeyE", false);
      if (cancel === "switched back") {
        tap("Tab"); expect(mouse.active()).toBe("left");
        tap("Tab"); expect(mouse.active()).toBe("right");
      }
      button(true, 0);
      for (let i = 0; i < 95; ++i) {
        step(1);
        expect([w.hands.left.holds, w.hands.right.holds]).not.toContain("bought.1");
      }
      expect(w.shop.prints).toHaveLength(0);
    });
  }
});
