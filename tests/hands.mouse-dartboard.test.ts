// IN-GAME MOUSE PLAY OF THE PUB DARTBOARD (B9187): from the seat, a served dart taken by the mouse and let go with
// the pointer on the dartboard's round face is thrown along the table's real ballistic flight to that aimed spot,
// sticking by the shop's and table's own rules (src/shop/stuck.ts, src/scenes/table/bought.ts). Never a jump to a
// forced result. Every bar is by ticks; metres and millimetres are printed as measures.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, ThingHappening, Vec3 } from "../src/core/world";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BOARD_THROW, STROKE, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { DARTBOARD, STICK, inBull, stuckDartsOf, type StuckDart } from "../src/shop/stuck";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const pointOf = (row: StuckDart): Vec3 => {
  const d = rot(row.q, [0, 0, 1]);
  return [row.p[0] + d[0] * STICK.halfLongM, row.p[1] + d[1] * STICK.halfLongM, row.p[2] + d[2] * STICK.halfLongM];
};

type Item = "darts" | "ball";
type Controls = { aspect?: number; switchHand?: boolean };
const men = ["Sal", "Vince", "Donnie"] as const;
/** Buy, lean (E), take what Sal served and sit back with it. Never inject a throw or set an object's position. */
const served = (item: Item, { aspect = 16 / 9, switchHand = false }: Controls = {}) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, aspect), aspect, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    at(tick, w) {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push(`shop.buy:${item}`);
      n++;
      return i;
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.kind === (item === "darts" ? "dart" : "ball"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `${item} served`).not.toBeNull();
  const read = { wristMost: 0 };
  let watch = false;
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!watch) continue;
      const head = world.hands.head.p;
      for (const side of ["left", "right"] as const) {
        const S = shoulderOf(side, config);
        const p = world.hands[side].wrist.p;
        read.wristMost = Math.max(
          read.wristMost,
          dist(p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]),
        );
      }
    }
  };
  let x = 0;
  let y = -0.2;
  const point = (to: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([to[0], to[1], to[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((s[0] - x0) * i) / ticks;
      y = y0 + ((s[1] - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const holder = (thing: string): HandSide | null =>
    world.hands.right.holds === thing ? "right" : world.hands.left.holds === thing ? "left" : null;
  const at = (thing: string) => world.things.list.find((t) => t.id === thing);
  // Lean (E), take the served item, sit back (E up).
  step(120);
  if (switchHand) {
    expect(mouse.active()).toBe("right");
    key("switch", true);
    step(1);
    key("switch", false);
    step(10);
    expect(mouse.active()).toBe("left");
  }
  point(at(id!)!.p, 24);
  step(10);
  key("lean", true);
  step(60);
  point(at(id!)!.p, 18);
  step(10);
  point(at(id!)!.p, 6);
  step(10);
  down();
  for (let i = 0; i < 120 && holder(id!) === null; i++) step(1);
  expect(holder(id!), `a hand took the served ${item}`).not.toBeNull();
  key("lean", false);
  step(90);
  watch = true;
  const uses = (): string[] =>
    night.set.shop
      .dispatchedEvents()
      .map((d) => d.event)
      .filter((e) => e.startsWith("use."));
  const dartSounds = (): string[] => world.sound.events.filter((e) => e.id.startsWith("darts.")).map((e) => e.id);
  const letGoAndWatch = (thing: string, ticks = 240) => {
    const hand = holder(thing)!;
    const startSounds = world.sound.events.length;
    const startUses = uses().length;
    const contacts: (ThingHappening & { tick: number })[] = [];
    const path: { tick: number; z: number }[] = [];
    up();
    let left = -1;
    let speed = 0;
    let flightTicks = 0;
    let stuckTick = -1;
    let prevZ = Infinity;
    let movedForward = 0;
    for (let i = 1; i <= ticks; i++) {
      step(1);
      const t = at(thing);
      for (const e of world.things.happened) {
        if (e.id === thing) contacts.push({ ...e, at: [...e.at], tick: world.tick });
      }
      if (t && t.where === "air") path.push({ tick: world.tick, z: t.p[2] });
      if (left < 0 && world.hands[hand].holds !== thing) {
        left = i;
        speed = t ? Math.hypot(t.v[0], t.v[1], t.v[2]) : 0;
        if (t) prevZ = t.p[2];
      } else if (left > 0 && stuckTick < 0) {
        if (stuckDartsOf(world).some((r) => r.id === thing)) {
          stuckTick = i;
        } else if (t && t.where === "air") {
          flightTicks++;
          if (t.p[2] < prevZ) movedForward++;
          prevZ = t.p[2];
        }
      }
    }
    const row = stuckDartsOf(world).find((r) => r.id === thing) ?? null;
    const wall = contacts.find((e) => e.on === "wall");
    const man = contacts.find((e) => men.some((name) => e.on === name));
    const sounds = world.sound.events.slice(startSounds).filter((e) => e.kind === "sound" && e.action === "play").map((e) => e.id);
    return { hand, left, speed, flightTicks, movedForward, stuckTick, row, wall, man, path, sounds, events: uses().slice(startUses) };
  };
  return { world, id: id!, step, point, key, down, up, holder, at, uses, dartSounds, letGoAndWatch, read };
};
const servedDart = () => served("darts");

beforeAll(async () => {
  await readTheList();
});

describe("in-game mouse play of the pub dartboard from the seat (B9187)", () => {
  it("aiming at the bullseye and letting go flies through the room, sticks in the bull, sounds darts.board and raises use.darts.bull", () => {
    const n = servedDart();
    const target: Vec3 = [DARTBOARD.at[0], DARTBOARD.at[1], DARTBOARD.faceZ];
    expect(n.point(target, 24), "the bullseye is in the seat view").toBe(true);
    n.step(20);
    const got = n.letGoAndWatch(n.id);
    const tip = got.row ? pointOf(got.row) : null;
    const missMm = tip ? Math.hypot(tip[0] - target[0], tip[1] - target[1]) * 1000 : Infinity;
    console.log(
      `bullseye throw: left ${got.hand} at tick +${got.left}, speed ${got.speed.toFixed(2)} m/s, flight ${got.flightTicks} ticks, stuck at +${got.stuckTick}, miss ${missMm.toFixed(1)} mm, wristMost ${n.read.wristMost.toFixed(3)} m, uses ${n.uses().join(", ")}`,
    );
    expect(got.left).toBeGreaterThan(STROKE.ticks);
    expect(got.speed).toBeGreaterThan(3);
    expect(got.speed).toBeLessThanOrEqual(BOARD_THROW.maxSpeed + 0.05);
    expect(got.flightTicks, "the dart flew over real ticks, never jumped").toBeGreaterThanOrEqual(10);
    expect(got.movedForward).toBeGreaterThanOrEqual(10);
    expect(got.row, "the dart stuck in the board").not.toBeNull();
    expect(got.row!.on).toBe("dartboard");
    expect(got.row!.bull).toBe(true);
    expect(inBull(tip!)).toBe(true);
    expect(missMm).toBeLessThan(15);
    expect(n.dartSounds()).toContain("darts.board");
    expect(n.uses()).toContain("use.darts.bull");
    expect(n.uses()).not.toContain("use.darts.hit.sal");
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
  }, 300_000);

  it("aiming off-center on the dartboard lands near that aimed spot without forcing a bullseye", () => {
    const n = servedDart();
    const target: Vec3 = [DARTBOARD.at[0] + 0.12, DARTBOARD.at[1] + 0.1, DARTBOARD.faceZ];
    expect(n.point(target, 24), "off-center board spot is in the seat view").toBe(true);
    n.step(20);
    const got = n.letGoAndWatch(n.id);
    const tip = got.row ? pointOf(got.row) : null;
    const missMm = tip ? Math.hypot(tip[0] - target[0], tip[1] - target[1]) * 1000 : Infinity;
    console.log(
      `off-center throw: left ${got.hand} at tick +${got.left}, speed ${got.speed.toFixed(2)} m/s, flight ${got.flightTicks} ticks, miss ${missMm.toFixed(1)} mm, bull=${Boolean(got.row?.bull)}, uses ${n.uses().join(", ")}`,
    );
    expect(got.flightTicks).toBeGreaterThanOrEqual(10);
    expect(got.row, "the dart stuck in the board").not.toBeNull();
    expect(got.row!.on).toBe("dartboard");
    expect(Boolean(got.row!.bull)).toBe(false);
    expect(inBull(tip!)).toBe(false);
    expect(missMm).toBeLessThan(15);
    expect(n.dartSounds()).toContain("darts.board");
    expect(n.uses()).not.toContain("use.darts.bull");
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
  }, 300_000);

  it("an aimed press and let go on the board from a latched grip uses the same event path and sticks on the board", () => {
    const n = servedDart();
    // Latch the held dart with Tab, release button, Tab back, then press and let go with pointer aimed at the board.
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(4);
    n.up();
    n.step(10);
    n.key("switch", true);
    n.step(2);
    n.key("switch", false);
    n.step(10);
    expect(n.holder(n.id), "dart remains held while latched").not.toBeNull();
    const target: Vec3 = [DARTBOARD.at[0] - 0.08, DARTBOARD.at[1] - 0.06, DARTBOARD.faceZ];
    expect(n.point(target, 24)).toBe(true);
    n.step(10);
    n.down();
    n.step(6);
    const got = n.letGoAndWatch(n.id);
    const tip = got.row ? pointOf(got.row) : null;
    const missMm = tip ? Math.hypot(tip[0] - target[0], tip[1] - target[1]) * 1000 : Infinity;
    console.log(
      `latched press/release throw: left ${got.hand} at tick +${got.left}, speed ${got.speed.toFixed(2)} m/s, flight ${got.flightTicks} ticks, miss ${missMm.toFixed(1)} mm`,
    );
    expect(got.flightTicks).toBeGreaterThanOrEqual(10);
    expect(got.row).not.toBeNull();
    expect(got.row!.on).toBe("dartboard");
    expect(Boolean(got.row!.bull)).toBe(false);
    expect(missMm).toBeLessThan(15);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
  }, 300_000);

  it("pointer on Sal still throws the dart at Sal with existing man-throw speed, and pointer on the felt lays it down", () => {
    const atSal = servedDart();
    const salHead = atSal.world.men.Sal!.headDrawn!.p;
    expect(atSal.point([salHead[0], salHead[1], salHead[2]], 24)).toBe(true);
    atSal.step(20);
    const gotSal = atSal.letGoAndWatch(atSal.id, 300);
    expect(atSal.uses()).toContain("use.darts.hit.sal");
    expect(gotSal.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
    expect(stuckDartsOf(atSal.world).filter((r) => r.on === "dartboard")).toEqual([]);

    const onFelt = servedDart();
    expect(onFelt.point([0.1, tablePort.layout(onFelt.world).feltY, 0.36], 24)).toBe(true);
    onFelt.step(30);
    const gotFelt = onFelt.letGoAndWatch(onFelt.id, 240);
    expect(gotFelt.left).toBeGreaterThan(0);
    expect(gotFelt.speed).toBeLessThan(0.35);
    expect(stuckDartsOf(onFelt.world)).toEqual([]);
  }, 300_000);
});

describe("mouse releases on the back wall, through a man and over cover (B11407)", () => {
  const offset = (dx: number, dy: number): Vec3 => [DARTBOARD.at[0] + dx, DARTBOARD.at[1] + dy, DARTBOARD.faceZ];
  const aim = (item: Item, at: Vec3 | typeof men[number], controls?: Controls) => {
    const n = served(item, controls);
    const target = (): Vec3 => typeof at === "string" ? n.world.men[at]!.headDrawn!.p : at;
    expect(n.point(target(), 24), "visible from the seat").toBe(true);
    n.step(30);
    expect(n.point(target(), 2)).toBe(true);
    n.step(4);
    expect(dist(n.world.hands.head.p, seatHead), "sitting back").toBeLessThan(1e-6);
    const got = n.letGoAndWatch(n.id, 330);
    expect(got.left).toBeGreaterThan(0);
    expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
    return got;
  };
  const toWall = (item: Item, target: Vec3, controls?: Controls) => {
    const got = aim(item, target, controls);
    expect(got.speed, "a long throw, not an auto-lock onto Sal").toBeGreaterThan(STROKE.mostSpeed + 0.5);
    expect(got.speed).toBeLessThanOrEqual(BOARD_THROW.maxSpeed + 0.05);
    expect(got.movedForward).toBeGreaterThanOrEqual(10);
    expect(got.wall).toBeDefined();
    const wall = got.wall!;
    expect(got.man?.tick ?? Infinity, "no man intercepted the flight").toBeGreaterThan(wall.tick);
    const miss = Math.hypot(wall.at[0] - target[0], wall.at[1] - target[1]);
    expect(miss, "miss at first impact, metres").toBeLessThan(0.05);
    return { ...got, wall };
  };

  const edge = DARTBOARD.radius + 0.001;
  const plaster: [string, number, number][] = [
    ["left of rim", -edge, 0], ["above rim", 0, edge], ["right of rim", edge, 0], ["below rim", 0, -edge],
    ["above the crate", -0.6, 0.15], ["over the board", 0, 0.45], ["between Sal and the board", -0.196, -0.196],
  ];
  it.each(plaster)("dart sticks in exposed plaster %s, not in the board or a man", (_, x, y) => {
    const got = toWall("darts", offset(x, y));
    expect(got.row?.on).toBe("wall");
    expect(got.sounds).toContain("darts.wall");
    expect(got.sounds).not.toContain("darts.board");
    expect(got.events.filter((e) => e.startsWith("use.darts."))).toEqual([]);
  }, 300_000);

  it.each([["above the crate", -0.6, 0.15], ["above the board", 0, 0.45], ["beside Sal", -0.196, -0.196]] as [string, number, number][])(
    "ball bounces off plaster %s and travels back toward the seat", (_, x, y) => {
      const got = toWall("ball", offset(x, y));
      expect(got.wall.speed).toBeGreaterThanOrEqual(0.3);
      expect(got.sounds).toContain("ball.wall");
      const rebound = got.path.filter((p) => p.tick > got.wall.tick && p.tick <= got.wall.tick + 12);
      expect(Math.max(...rebound.map((p) => p.z)) - got.wall.at[2]).toBeGreaterThan(0.1);
    }, 300_000,
  );

  for (const item of ["darts", "ball"] as const) {
    it.each([[2, 1.1], [2.3, 1.1], [-0.465, 2.45], [0.77, 2.5]])(
      `${item}: reaches the exposed wall at (%f, %f) without clipping a man or overextending the arm`, (x, y) => {
        const got = toWall(item, [x, y, -2]);
        expect(got.sounds).toContain(`${item}.wall`);
        if (item === "darts") expect(got.row?.on).toBe("wall");
      }, 300_000,
    );

    it(`${item}: a left-hand throw on a 4:3 screen hits the same patch over the board`, () => {
      const got = toWall(item, offset(0, 0.45), { aspect: 4 / 3, switchHand: true });
      expect(got.hand, "the hand actually holding the item at release").toBe("left");
      expect(got.sounds).toContain(`${item}.wall`);
      if (item === "darts") {
        expect(got.row?.on).toBe("wall");
      } else {
        const back = got.path.filter((p) => p.tick > got.wall.tick && p.tick <= got.wall.tick + 12);
        expect(Math.max(...back.map((p) => p.z)) - got.wall.at[2]).toBeGreaterThan(0.1);
      }
    }, 300_000);

    it.each(men)(`${item}: aiming at %s still uses the short throw`, (man) => {
      const got = aim(item, man);
      expect(got.speed).toBeGreaterThan(0.35);
      expect(got.speed).toBeLessThanOrEqual(STROKE.mostSpeed + 0.05);
      expect(got.man?.on).toBe(man);
      expect(got.wall?.tick ?? Infinity).toBeGreaterThan(got.man!.tick);
      // Same fixed visit on unmodified Build S: Vince has a free hand in reach, Donnie does not.
      const response = item === "darts" ? "darts.hit" : man === "Sal" ? "ball.head" : man === "Vince" ? "ball.catch" : "ball.hit";
      expect(got.events).toContain(`use.${response}.${man.toLowerCase()}`);
    }, 300_000);

    // Same horizontal aim as the clear case above, but the sight line now enters crates.back.2.3.
    const notWall: [string, Vec3][] = [
      ["crate", offset(-0.6, 0)], ["doorway", [0.765, 1.7, DARTBOARD.faceZ]], ["felt", [0.1, 0.78, 0.35]],
    ];
    it.each(notWall)(`${item}: a quiet release over the %s does not throw through to the plaster`, (_, target) => {
      const got = aim(item, target);
      expect(got.speed).toBeLessThan(0.35);
      expect(got.man).toBeUndefined();
      expect(got.wall).toBeUndefined();
      expect(got.row).toBeNull();
      expect(got.sounds).not.toContain(`${item}.wall`);
    }, 300_000);
  }
});
