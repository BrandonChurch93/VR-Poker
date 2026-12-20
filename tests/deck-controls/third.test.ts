// The anonymous two-model preview (shop.boomdoor.test.ts) has no order identities.
// Here three real serves are in the room. Follow the purchased thing, not a slot
// in the drawer pool, even while the other hand brings it round to reach Eject.
import { Group } from "three";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { BOOM_DOOR, doorShareOf } from "../../src/shop/boomdoor";
import { buildBoomDoor } from "../../src/shop/boomdoor3d";
import { keyUnder } from "../../src/shop/boomkeys";
import { buildBoomKeys } from "../../src/shop/boomkeys3d";
import { readTheList } from "../../src/sound/testing/listread";

// Same floor delivery and own-side take as hands.mouse-boombox-eject-served.
function takeThird() {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world;
  const { aim, from } = gameViews["room.v1"];
  const ahead: Vec3 = [aim[0] - from[0], aim[1] - from[1], aim[2] - from[2]];
  const mouse = mouseHands(config, tablePort, { ahead, aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9) });
  let elapsed = 0;
  night.setSource({
    name: mouse.name,
    at(tick, world) {
      const input = mouse.at(tick, world);
      if ([30, 40, 50].includes(elapsed++)) input.presses.push("shop.buy:boombox");
      return input;
    },
  });
  const step = (ticks: number) => night.engine.step(ticks);
  const boxes = () => w.shop.bought.map(row => w.things.list.find(t => t.data?.bought === row.uid));
  while (elapsed < 7200 && !(w.shop.bought.length === 3 && boxes().every(t => t?.asleep && t.where === "floor"))) step(1);
  step(60);
  const ids = w.shop.bought.map(row => row.uid);
  expect(ids).toEqual(["bought.1", "bought.2", "bought.3"]);
  expect(boxes()).toMatchObject(ids.map(id => ({ id, kind: "boombox", where: "floor", asleep: true })));
  const third = boxes()[2]!;
  const key = (what: "tip" | "lean", down: boolean, shift = false) =>
    mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down, shift });
  let x = -0.9, y = 0.95;
  function go(tx: number, ty: number, ticks: number) {
    const x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + (tx - x0) * i / ticks;
      y = y0 + (ty - y0) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step(1);
    }
  }
  go(-0.9, 0.95, 5);
  mouse.push(w.tick, { type: "down" });
  step(2);
  go(0.9, -0.95, 20);
  mouse.push(w.tick, { type: "up" });
  step(5);
  const top = () => mouse.screenOf([third.p[0], third.p[1] + 0.149, third.p[2]])!;
  go(...top(), 20);
  step(10);
  key("lean", true);
  step(60);
  const leaned = top();
  if (leaned) go(...leaned, 6);
  step(20);
  mouse.push(w.tick, { type: "down" });
  step(120);
  expect(w.hands.right.holds).toBe(third.id);
  key("lean", false);
  go(0, 1 - 520 / 720 * 2, 20);
  step(120);
  return { w, ids, third, key, step };
}

// Read last() immediately; both drawers recycle their rows. Keep only the
// first bad tick per symptom so a missing model doesn't hide cross-talk.
function trip() {
  const { w, ids, third, key, step } = takeThird();
  const doors = buildBoomDoor(new Group());
  const keys = buildBoomKeys(new Group());
  const missing = new Map<string, string>();
  const leaked = new Map<string, string>();
  const wrong = new Map<string, string>();
  const stages: unknown[] = [];
  function read(stage: string) {
    expect(w.hands.right.holds).toBe(third.id);
    const finger = keyUnder(w, "left");
    if (finger) expect(finger).toEqual({ thing: third.id, key: "eject" });
    const share = doorShareOf(w);
    doors.draw(w);
    keys.draw(w);
    for (const id of ids) {
      const d = doors.last().shown.filter(row => row.thing === id);
      const k = keys.last().shown.filter(row => row.thing === id);
      const active = id === third.id;
      const want = active ? share : 0;
      const down = active && finger ? "eject" : active && w.shop.boomboxPlaying ? "play" : "";
      const record = (map: Map<string, string>, part: string, detail: string) => {
        const name = id + " " + part;
        if (!map.has(name)) map.set(name, stage + " @" + w.tick + " " + detail);
      };
      if (d.length !== 1) record(missing, "door", "count=" + d.length);
      else if (d[0].share !== want) record(active ? wrong : leaked, "door", "share=" + d[0].share + " expected=" + want);
      if (k.length !== 1) record(missing, "keys", "count=" + k.length);
      else if (k[0].down.join(",") !== down) record(active ? wrong : leaked, "keys", "down=[" + k[0].down + "] expected=[" + down + "]");
    }
    return { on: !!finger, swinging: share > 0 && share < 1 };
  }
  function press(stage: string, eject: boolean, ticks: number) {
    let arrivals = 0, on = false, swing = false;
    key("tip", true, eject);
    for (let i = 0; i < ticks; i++) {
      if (i === (eject ? 8 : 20)) key("tip", false, eject);
      step(1);
      const frame = read(stage);
      if (!on && frame.on) arrivals++;
      on = frame.on;
      swing ||= frame.swinging;
    }
    expect(on).toBe(false);
    stages.push([stage, arrivals, swing, w.shop.tapeDoorOpen, doorShareOf(w), w.shop.boomboxPlaying]);
  }
  try {
    read("held");
    expect([doorShareOf(w), w.shop.boomboxPlaying]).toEqual([0, false]);
    press("eject", true, 510);
    press("play", false, 80 + BOOM_DOOR.shutTicks + 30);
    press("stop", false, 80);
    press("again", true, 510);
    console.log(third.id, "stage/finger arrivals/swing/open/share/playing", stages);
    return { stages, missing, leaked, wrong };
  } finally {
    doors.dispose();
    keys.dispose();
  }
}

let observed: ReturnType<typeof trip>;
beforeAll(async () => {
  await readTheList();
  observed = trip();
}, 120_000);

it("controls: two actual Eject contacts around T play and T stop on the third serve", () => {
  expect(observed.stages).toEqual([
    ["eject", 1, true, true, 1, false],
    ["play", 0, true, false, 0, true],
    ["stop", 0, false, false, 0, false],
    ["again", 1, true, true, 1, false],
  ]);
});

it("draws every served unit once, including bought.3, with its own moving door and keys", () => {
  expect([...observed.missing, ...observed.wrong]).toEqual([]);
});

it("never opens bought.1 or bought.2 or latches their Play keys", () => {
  expect([...observed.leaked]).toEqual([]);
});
