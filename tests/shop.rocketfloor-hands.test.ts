// THE ROCKET SERVED BY THE FLOOR, WAITED FOR BY THE GAME'S OWN STATE, AND BROUGHT TO THE FELT BY THE HAND (the lead's
// B9232 and B9238, Dec 16, 2026: "wait for settled delivery by game state up to a fixed bound rather than betting on
// a tick for the press"; "real hand use on resumption"). The night is that of tests/shop.rocketflight.test.ts: the
// flare on the felt (preset shop.flare), three darts bought on tick 40, the rocket on tick 100; the table's choice
// takes the floor by the seat for the rocket. Nothing is pressed on a tick named beforehand: the launch is pressed
// when the rocket sleeps by the floor and Sal serves nothing, within WAIT_MOST ticks.
// Then the mouse alone (pointer, button and the keys of src/hands/mouse-keys.json): the look to its own limits, E, a
// press takes the rocket from the floor; he sits back and lets it go over the felt. The launch pressed then is taken.
// The press of the launch is a script's (src/shop/system.ts, handlePress); the hand's part is the take and the put.
// Bars by ticks and by what the shop says; metres are printed as measures. A headset is UNKNOWN.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { groundAt } from "../src/scenes/table/things";
import { usePress } from "../src/shop/gags";
import { rocketLiesOnTheFelt, shopRocketOf } from "../src/shop/rocket";
import { readTheList } from "../src/sound/testing/listread";

/** The most ticks the night is given to serve the rocket and let it sleep (MEASURED: asleep by the floor on tick 1526). */
const WAIT_MOST = 3000;
const LAUNCH = usePress({ item: "bottle_rocket", kind: "launch" });
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

const night = () => {
  const started = startNight({ preset: "shop.flare" });
  const world = started.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  let pressNow: string | null = null;
  started.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 40) i.presses.push("shop.buy:darts");
      if (n === 100) i.presses.push("shop.buy:bottle_rocket");
      if (pressNow !== null) i.presses.push(pressNow);
      pressNow = null;
      n++;
      return i;
    },
  });
  const start = world.tick;
  const rocket = (): Thing | undefined => world.things.list.find((x) => x.kind === "bottle_rocket" && x.where !== "away");
  const sounds: string[] = [];
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      started.engine.step(1);
      // a row of the sound's list stays on it for some ticks: each is told once, by the tick it starts on
      for (const e of world.sound.events) {
        const row = `${e.id} on tick ${e.tick - start}`;
        if (e.action === "play" && e.id.startsWith("rocket.") && !sounds.includes(row)) sounds.push(row);
      }
    }
  };
  /** The rocket served and asleep, Sal serving nothing: the tick of the night, or -1 past the bound. */
  const settled = (): number => {
    for (let i = 0; i < WAIT_MOST; i++) {
      step(1);
      const r = rocket();
      if (r && r.asleep === true && r.data?.path !== true && (r.heldBy ?? null) === null && world.shop!.serve === null && world.shop!.orders.length === 0) return world.tick - start;
    }
    return -1;
  };
  let x = -0.9;
  let y = 0.95;
  const go = (tx: number, ty: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const holder = (): HandSide | null => {
    const id = rocket()?.id;
    return id === undefined ? null : world.hands.right.holds === id ? "right" : world.hands.left.holds === id ? "left" : null;
  };
  return { world, mouse, step, go, key, rocket, settled, sounds, holder, tick: () => world.tick - start, press: (p: string) => { pressNow = p; }, down: () => mouse.push(world.tick, { type: "down" }), up: () => mouse.push(world.tick, { type: "up" }) };
};

beforeAll(async () => {
  await readTheList();
});

describe("the rocket served by the floor, waited for by the game's state (B9232, B9238)", () => {
  it("the launch pressed when the rocket sleeps by the floor and Sal serves nothing: no launch, no sound, the rocket stays where it lay", () => {
    const n = night();
    const at = n.settled();
    expect(at, `the rocket is served and asleep within ${WAIT_MOST} ticks`).toBeGreaterThan(0);
    const lay = n.rocket()!;
    const where = lay.where, p: Vec3 = [lay.p[0], lay.p[1], lay.p[2]];
    expect(where, "this row is for a rocket that lies by the floor").toBe("floor");
    expect(rocketLiesOnTheFelt(n.world, lay.id)).toBe(false);
    n.press(LAUNCH);
    const launches: number[] = [];
    for (let i = 0; i < 260; i++) {
      n.step(1);
      if (shopRocketOf(n.world) !== null) launches.push(n.tick());
    }
    const end = n.rocket();
    const moved = end ? far(end.p, p) : Infinity;
    const told = `the rocket asleep ${where} at ${p.map((v) => v.toFixed(3)).join(", ")} on tick ${at}; the launch pressed on tick ${at + 1}; ticks on which the shop says a launched rocket: ${launches.length}; the rocket's sounds: ${n.sounds.join(", ") || "none"}; 260 ticks later the rocket ${end?.where ?? "gone"}, ${(moved * 1000).toFixed(1)} mm from where it lay`;
    console.log(`MEASURED ${told}`);
    expect(launches, told).toEqual([]);
    expect(n.sounds, told).toEqual([]);
    expect(moved, told).toBeLessThanOrEqual(0.001);
  }, 240_000);

  it("the mouse alone takes that rocket from the floor (the look, E, a press), sits back and lets it go over the felt: it lies on the felt, and the launch pressed then is taken", () => {
    const n = night();
    const at = n.settled();
    expect(at, `the rocket is served and asleep within ${WAIT_MOST} ticks`).toBeGreaterThan(0);
    const lay = n.rocket()!;
    const id = lay.id;
    const p: Vec3 = [lay.p[0], lay.p[1], lay.p[2]];
    expect(lay.where).toBe("floor");
    const inPicture = (to: Vec3): boolean => {
      const s = n.mouse.screenOf(to);
      return !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
    };
    const before = inPicture(p);
    // the look: a drag on empty space from the picture's upper left to its lower right, to the look's own limits
    n.go(-0.9, 0.95, 5);
    n.down();
    n.step(2);
    n.go(0.9, -0.95, 20);
    n.up();
    n.step(5);
    expect(inPicture(p), "looked right and down, the rocket is in the picture").toBe(true);
    // the pointer on it, E, the press
    let s = n.mouse.screenOf(p)!;
    n.go(s[0], s[1], 20);
    n.step(10);
    n.key("lean", true);
    n.step(60);
    const leaned = n.mouse.screenOf(p);
    if (leaned) n.go(leaned[0], leaned[1], 6);
    n.step(20);
    n.down();
    let took = -1;
    for (let i = 0; i < 120 && took < 0; i++) {
      n.step(1);
      if (n.holder() !== null) took = i + 1;
    }
    const side = n.holder();
    expect(side, "a hand holds the rocket").not.toBeNull();
    // he sits back with it, the button down; the pointer goes over the felt before him and the button is let go
    n.key("lean", false);
    n.step(90);
    const feltY = tablePort.layout(n.world).feltY;
    const put: Vec3 = [0.3, feltY, 0.3];
    s = n.mouse.screenOf(put)!;
    expect(s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1, "the place on the felt is in the picture").toBe(true);
    n.go(s[0], s[1], 30);
    n.step(30);
    n.up();
    let rest = -1;
    for (let i = 0; i < 600 && rest < 0; i++) {
      n.step(1);
      const r = n.rocket();
      if (r && n.holder() === null && r.asleep === true && r.data?.path !== true) rest = n.tick();
    }
    const lies = n.rocket()!;
    const ground = groundAt(lies.p[0], lies.p[2]).name;
    console.log(`MEASURED the rocket asleep by the floor at ${p.map((v) => v.toFixed(3)).join(", ")} on tick ${at}, in the picture from the seat: ${before}; taken by the ${side} hand ${took} ticks after the button went down; let go over the felt it is at rest on tick ${rest}: ${lies.where} at ${lies.p.map((v) => v.toFixed(3)).join(", ")}, on the ${ground}`);
    expect(rest, "the rocket comes to rest after the let-go").toBeGreaterThan(0);
    expect(lies.id).toBe(id);
    expect(lies.where).toBe("table");
    expect(rocketLiesOnTheFelt(n.world, id)).toBe(true);
    // the use is taken up again: the same press that was refused by the floor
    expect(n.sounds).toEqual([]);
    n.press(LAUNCH);
    let said = -1;
    for (let i = 0; i < 60 && said < 0; i++) {
      n.step(1);
      if (shopRocketOf(n.world) !== null) said = n.tick();
    }
    n.step(120);
    console.log(`MEASURED the launch pressed on tick ${rest + 1}: the shop says a launched rocket from tick ${said}; the rocket's sounds: ${n.sounds.join(", ") || "none"}`);
    expect(said, "the shop says a launched rocket").toBeGreaterThan(0);
    expect(shopRocketOf(n.world)?.thing ?? null).not.toBeNull();
    expect(n.sounds.some((x) => x.startsWith("rocket.launch"))).toBe(true);
  }, 240_000);
});
