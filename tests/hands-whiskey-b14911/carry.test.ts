import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { add, dist, sub } from "../../src/hands/math";
import { shoulderOf } from "../../src/hands/sleeve";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const side of ["left", "right"] as const) {
  const man = side === "left" ? "Vince" : "Donnie";
  for (const lean of [true, false]) it(side + (lean ? " aims at " : " stays seated facing ") + man, () => {
    const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
    const w = night.engine.world, view = gameViews["room.v1"], aspect = 16 / 9;
    const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(view.aim, view.from) });
    night.setSource(mouse);
    const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
    const hand = () => w.hands[side];
    const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + .3];
    let arm = 0, stride = 0, armTick = -1, strideTick = -1, held = 0, flow = 0, hits = 0;
    const step = (count = 1) => {
      for (let i = 0; i < count; i++) {
        const tick = w.tick, old: Vec3 = [...hand().wrist.p];
        night.engine.step(1);
        if (!held && hand().holds !== bottle.id) continue;
        held++;
        expect(hand().holds).toBe(bottle.id);
        const shoulder = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
        const reach = dist(shoulder, hand().wrist.p), moved = dist(old, hand().wrist.p);
        if (reach > arm) { arm = reach; armTick = tick; }
        if (moved > stride) { stride = moved; strideTick = tick; }
        if (bottle.data.pourTick === tick) flow++;
        if (bottle.data.deliveryTick === tick && Number(bottle.data.deliveryL) > 0) {
          expect(bottle.data.deliveryMan).toBe(man);
          hits++;
        }
      }
    };
    const key = (code: string, down: boolean) => mouse.push(w.tick, { type: "key", code, down });
    let x = 0, y = -.2;
    const point = (p: Vec3, n: number) => {
      const [a, b] = mouse.screenOf(p)!;
      expect(Math.max(Math.abs(a), Math.abs(b))).toBeLessThanOrEqual(1);
      for (let i = 1; i <= n; i++) {
        mouse.push(w.tick, { type: "move", x: x + (a-x)*i/n, y: y + (b-y)*i/n });
        step();
      }
      x = a; y = b;
    };
    const track = (n: number) => { for (let i = 0; i < n; i++) point(w.men[man].headDrawn!.p, 1); };
    step(60);
    if (side === "left") { key("Tab", true); step(); key("Tab", false); step(12); }
    point(bottle.p, 20); step(10); key("KeyE", true); step(60);
    for (let i = 0; i < 4; i++) { point(bottle.p, 6); step(8); }
    mouse.push(w.tick, { type: "down" });
    for (let i = 0; i < 120 && !held; i++) step();
    expect(hand().holds).toBe(bottle.id);
    key("KeyE", false); step(90);
    point(w.men[man].headDrawn!.p, 20); step(10);
    if (lean) key("KeyE", true);
    track(120);
    expect(flow).toBe(0);
    key("KeyT", true); track(60);
    key("KeyT", false); track(40);
    if (lean) key("KeyE", false);
    step(90);
    const rows = night.set.shop.dispatchedEvents().map(d => d.event).filter(e => e.startsWith("hands.drink."));
    console.log(JSON.stringify({ side, lean, held, arm, armTick, stride, strideTick, flow, hits, rows }));
    expect(arm).toBeLessThanOrEqual(.560);
    expect(stride).toBeLessThanOrEqual(.055);
    expect(flow).toBeGreaterThan(0);
    expect(hits > 0).toBe(lean);
    expect(rows).toEqual(lean ? ["hands.drink." + man.toLowerCase()] : []);
  });
}
