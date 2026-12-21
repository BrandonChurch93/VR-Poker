import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const cooldown = Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz);

// Physical card purchase as in B16332. Only real mouse events; the source's
// pinch, flash, print and sound rows are observations, never supplied inputs.
function seat() {
  const n = startNight({ seed: 37, preset: "night.later", mode: "live", byHands: true, autoplay: false });
  const e = n.engine, w = e.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees: eyesFovDegrees(config, aspect), ahead: sub(aim, from) });
  n.setSource(mouse);
  const taps: string[] = [], flashes: number[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++) {
      const t = w.tick;
      e.step(1);
      if (w.hands.autoplay || e.lastInputs!.presses.length) throw Error("nonphysical input");
      for (const press of n.set.shop.cardTouch().presses) if (!press.startsWith("shop.hover")) taps.push(press);
      if (w.shop.flashTick === t) flashes.push(t);
    }
  };
  const wait = (ok: () => boolean) => {
    for (let i = 0; i < 4500 && !ok(); i++) step();
    expect(ok()).toBe(true);
  };
  const send = (event: MouseEvent) => mouse.push(w.tick, event);
  const key = (code: string, down: boolean) => send({ type: "key", code, down });
  const quick = () => { key("KeyT", true); key("KeyT", false); };
  const point = (p: Vec3, ticks: number) => {
    const [x, y] = mouse.screenOf(p)!;
    expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
    send({ type: "move", x, y }); step(ticks);
  };
  const pinch = () => e.lastInputs!.hands.right.pinch;
  const sound = (id: string) => w.sound.events.filter(r => r.id === id && r.action === "play").map(r => r.tick);
  const check = (ticks: number[]) => {
    expect(flashes).toEqual(ticks);
    expect(sound("camera.shot")).toEqual(ticks);
    expect(sound("camera.charge")).toEqual(ticks);
    expect(w.shop.prints.map(p => p.tick)).toEqual(ticks);
    expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  step(120);
  const before = w.game.view!.seats.You.dollars;
  const tab = "shop.category:Fun and games";
  for (const press of [tab, tab, "shop.tile:camera", "shop.buy"]) {
    const [x, y, u, v] = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === press)!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (x + u) / 2, (y + v) / 2), 40);
    send({ type: "down" }); step(8); send({ type: "up" }); step(120);
  }
  expect(taps).toEqual(["shop.card.pick", tab, "shop.tile:camera", "shop.buy"]);
  const camera = () => w.things.list.find(t => t.kind === "camera")!;
  wait(() => camera()?.asleep && camera().where === "table" && w.shop.bought.length === 1);
  step(120);
  const id = camera().id;
  expect(before - w.game.view!.seats.You.dollars).toBe(40);
  expect(w.shop.bought[0]).toMatchObject({ uid: id, item: "camera" });
  const take = () => {
    expect(camera()).toMatchObject({ id, where: "table", asleep: true });
    point(camera().p, 32); key("KeyE", true); step(65); point(camera().p, 26);
    send({ type: "down" }); step(110); key("KeyE", false); step(95);
    console.log("pickup", { tick: w.tick, id, held: w.hands.right.holds, grab: w.hands.more.right.grabbedAt, pinch: pinch() });
    expect(w.hands.right).toMatchObject({ holds: id, gripBlend: 1 });
    expect(pinch()).toBe(0);
    point(w.men.Sal.headDrawn!.p, 95);
    return w.hands.more.right.grabbedAt;
  };
  return { w, step, send, key, quick, point, pinch, check, take, flashes, sound };
}

it("paid camera: an entire T tap between steps after putting down and taking again fires exactly once", () => {
  const { w, step, send, key, quick, point, pinch, check, take, flashes, sound } = seat();
  const firstGrip = take(), first = w.tick;
  key("KeyT", true); step(3); key("KeyT", false); step(15);
  check([first]);
  point([-.18, config.seat.tableHeightM, .29], 68);
  send({ type: "up" }); step(260);
  expect(w.hands.right.holds).toBeNull();
  quick(); step(2); // empty hand: never a future shutter
  expect(take()).toBeGreaterThan(firstGrip);
  check([first]);
  const second = w.tick;
  expect(second - first).toBeGreaterThan(cooldown);
  quick(); step();
  const closed = pinch();
  step();
  const open = pinch();
  console.log("regrip", { first, second, closed, open, flashes: [...flashes], shots: sound("camera.shot"), prints: w.shop.prints });
  check([first, second]);
  expect([closed, open]).toEqual([1, 0]);
  expect(w.shop.prints.map(p => p.subject)).toEqual(["Sal", "Sal"]);
  quick(); step(cooldown + 10); // blocked by recharge; no queued exposure
  check([first, second]);
}, 90_000);

it("blur, switching away and releasing the camera defeat a tap; holding through recharge never repeats", () => {
  const { w, step, send, key, quick, point, pinch, check, take } = seat();
  take();
  quick(); send({ type: "cancel" }); step(10);
  quick(); step(10); // latched, not carrying
  send({ type: "down" }); step(15);
  check([]);
  quick(); key("Tab", true); key("Tab", false); step(5);
  quick(); step(5); // the other hand
  key("Tab", true); key("Tab", false); step(5);
  send({ type: "down" }); step(40);
  check([]);
  const shot = w.tick;
  key("KeyT", true); step(cooldown + 10);
  expect(pinch()).toBe(1);
  key("KeyT", false); step(10);
  expect(pinch()).toBe(0);
  check([shot]);
  point([-.18, config.seat.tableHeightM, .29], 68);
  quick(); send({ type: "up" }); step(260);
  expect(w.hands.right.holds).toBeNull();
  check([shot]);
}, 90_000);
