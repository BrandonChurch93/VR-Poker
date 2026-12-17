// B10311: live mouse order, then Leave while the price is still in Sal's hand.
// Nothing injected into the game, no synthetic stamps, no rendering or external service.
import { expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk } from "../src/scenes/sal/built/testing";
import { kindOf, yawOf } from "../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { moneyOf, worthOf } from "../src/scenes/table/money";
import { owedBackOf } from "../src/scenes/table/owedback";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

type Face = { id: string; p: Vec3; yaw: number };
const [width, layer, depth] = kindOf("stack").size;
// Upper bound on overlap anywhere between two adjacent pictures. For each fixed axis,
// projected centre distance is the absolute value of a linear function. A rotating
// half-box's support moves no faster than its corner radius times the angular speed.
const swept = (a: Face, b: Face, c: Face, d: Face): number => {
  const turn = (t: number) => t - 2 * Math.PI * Math.round(t / (2 * Math.PI));
  const dy = turn(c.yaw - a.yaw), dz = turn(d.yaw - b.yaw);
  const delta = (i: number, f: number) => (a.p[i] - b.p[i]) * (1 - f) + (c.p[i] - d.p[i]) * f;
  const reach = (u: number) => (Math.abs(Math.cos(u)) * width + Math.abs(Math.sin(u)) * depth) / 2;
  const bound = (l: number, h: number, n: number): number => {
    const least = (x: number, y: number) => x * y > 0 ? Math.min(Math.abs(x), Math.abs(y)) : 0;
    let overlap = layer - least(delta(1, l), delta(1, h));
    if (overlap <= 1e-9) return overlap;
    const y = a.yaw + dy * (l + h) / 2, z = b.yaw + dz * (l + h) / 2;
    const allowance = Math.hypot(width, depth) * (Math.abs(dy) + Math.abs(dz)) * (h - l) / 4;
    for (const t of [y, z, y + Math.PI / 2, z + Math.PI / 2]) {
      const project = (f: number) => delta(0, f) * Math.cos(t) - delta(2, f) * Math.sin(t);
      overlap = Math.min(overlap, reach(y - t) + reach(z - t) + allowance - least(project(l), project(h)));
    }
    if (overlap <= 1e-9 || n === 0) return overlap;
    const m = (l + h) / 2;
    return Math.max(bound(l, m, n - 1), bound(m, h, n - 1));
  };
  return bound(0, 1, 8);
};

it.skipIf(!builtOnDisk("rough"))("returns the collected price once, with no intersection from grip through landing", async () => {
  await readTheList();
  const seated = await seatThree("rough");
  const off = registerSalHandSteps(seated.men.Sal as unknown as BuiltSal, config);
  try {
    const night = startNight({ mode: "live", preset: "night.later", seed: 1, autoplay: false, byHands: true });
    const w = night.engine.world, shop = night.set.shop.engine();
    const { aim, from } = gameViews["room.v1"];
    const mouse = mouseHands(config, tablePort, {
      fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9,
      ahead: [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]],
    });
    night.setSource(mouse);
    const charges: number[][] = [], refunds: number[][] = [], taken: string[] = [], back: string[] = [];
    let previous: Face[] = [], overlap = 0, stride = 0, flights = 0, held = 0, out = 0;
    const step = (count: number) => {
      for (let i = 0; i < count; i++) {
        night.engine.step(1);
        const k = w.tick, { list, owedTaken, owedBack } = w.things;
        for (const e of w.game.happenings) {
          if (e.kind === "money_spent") charges.push([k, e.dollars]);
          if (e.kind === "player_left") refunds.push([k, e.givenBack ?? 0]);
        }
        if (owedTaken?.tick === k - 1 && owedTaken.n === 4) taken.push(...owedTaken.things);
        if (owedBack?.tick === k - 1) back.push(...owedBack.things);
        if (!taken.length) continue;
        const stacks = list.filter(t => taken.includes(t.id));
        if (stacks.length !== 5 || new Set(stacks.map(t => t.id)).size !== 5) throw Error("Wrong stack IDs at " + k);
        const now: Face[] = [];
        for (const t of stacks) {
          const move = stepsOnMove(list, t);
          const draw = t.where === "away" ? null : drawnOnMove(w, t, k);
          const visible = t.where !== "away" && (draw ? !draw.hidden : t.where !== "man");
          if (k <= 3932 || (k >= 4021 && k <= 4035)) {
            if (!visible || draw?.part !== "rides" || !move || move.alone || move.steps.letGo !== (k <= 3932 ? 3932 : 4035))
              throw Error("Lost grip " + t.id + " at " + k);
            if (k <= 3932) out++; else held++;
          } else if (k < 4021 && visible) throw Error("Visible twice " + t.id + " at " + k);
          if (k < 4021) continue;
          if (!visible) throw Error("Lost return " + t.id + " at " + k);
          if (draw?.part === "goes") flights++;
          const pose = draw ?? t;
          now.push({ id: t.id, p: [...pose.p], yaw: yawOf(pose.q) });
        }
        const old = (c: Face) => previous.find(p => p.id === c.id) ?? c;
        for (const [j, c] of now.entries()) {
          stride = Math.max(stride, Math.hypot(...c.p.map((x, a) => x - old(c).p[a])));
          for (const d of now.slice(j + 1)) overlap = Math.max(overlap, swept(old(c), old(d), c, d));
        }
        previous = now;
      }
    };
    const point = (p: Vec3) => {
      const [x, y] = mouse.screenOf(p)!;
      mouse.push(w.tick, { type: "move", x, y }); step(46);
    };
    const button = (down: boolean, ticks: number) => { mouse.push(w.tick, { type: down ? "down" : "up" }); step(ticks); };
    const key = (code: string) => {
      mouse.push(w.tick, { type: "key", code, down: true }); step(3);
      mouse.push(w.tick, { type: "key", code, down: false }); step(21);
    };
    const tap = (press: string) => {
      const box = getHouseCardLayout(cardStateOfWorld(w, config), config).regions.find(r => r.press === press)!.uv;
      point(cardPointOfUv(cardPoseOfWorld(w, config)!, (box[0] + box[2]) / 2, (box[1] + box[3]) / 2));
      button(true, 6); button(false, 56);
    };
    step(150);
    const id = tablePort.all(w).find(t => t.kind === "house_card")!.id;
    for (let i = 0; i < 3; i++) point(tablePort.shape(w, id)!.p);
    button(true, 105); key("KeyF"); step(48); key("Tab"); button(false, 30);
    const category = config.shop.items.find(t => t.id === "boombox")!.category;
    if (cardStateOfWorld(w, config).category !== category) tap("shop.category:" + category);
    tap("shop.tile:boombox");
    for (let i = 0; i < 4; i++) {
      if (i) {
        while (shop.buying.queue.length && w.tick < 3600) step(1);
        step(60);
      }
      tap("shop.buy");
    }
    key("Tab"); button(true, 3); button(false, 2); key("KeyW"); step(40); key("KeyH"); step(70);
    expect(w.ui.helpOpen).toBe(true);
    step(3750 - w.tick);
    mouse.push(w.tick, { type: "key", code: "KeyL", down: true }); step(300);
    mouse.push(w.tick, { type: "key", code: "KeyL", down: false }); step(650);
    console.log("REFUND COLUMN", { charges, refunds, taken, back, out, held, flights, stride, overlap });
    expect(charges).toEqual([[806, 50], [1584, 50], [2631, 50], [3291, 50]]);
    expect(refunds).toEqual([[3859, 50]]);
    expect(w.shop.bought.map(b => b.uid)).toEqual(["bought.1", "bought.2", "bought.3"]);
    expect(w.shop.orders).toHaveLength(0);
    expect(w.shop.held).toHaveLength(0);
    expect(w.shop.serve).toBeNull();
    expect(w.game.view!.seats.You.dollars).toBe(50);
    expect(owedBackOf(w)).toHaveLength(0);
    expect(worthOf(moneyOf(w.things, "You"))).toBe(5);
    expect(new Set(taken).size).toBe(5);
    expect(back.sort()).toEqual(taken.sort());
    expect(out).toBe(600);
    expect(held).toBe(75);
    expect(flights).toBeGreaterThan(0);
    expect(stride).toBeLessThanOrEqual(0.060);
    expect(overlap).toBeLessThanOrEqual(1e-9);
  } finally {
    off();
    seated.leave();
  }
}, 60000);
