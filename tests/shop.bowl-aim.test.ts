// THE BOUGHT BOWL OF PEANUTS BY THE MOUSE: ITS MIDDLE, ITS RIM, AND THE MONEY BEHIND IT (the lead's B9904: "Check
// the bought bowl rim vs centre mouse with actual aim"; B9929: "both hands on known right interior rim points (46,
// 50, 58), successful actual bowl grip and NO temper/grab/money event; include middle peanut and independently aimed
// unobscured money control").
//
// One fresh night a press (night.later, config.seed, the list read): "peanuts" pressed on step 30, the real night
// serves the bowl and it comes to rest. Nothing here moves a thing, a hand or the eyes. Then the mouse alone, as a
// player has it: the pointer goes to a place of the picture, E leans him, the pointer is set on the place again and
// the button goes down and stays down HOLD ticks. The place is the mouse's own screenOf of a point of the room.
//
// The rule looked at is the hands' own (src/hands/sources/mouse.ts, NUT: a press whose line crosses the plane of the
// rim within NUT.inM of the bowl's axis is on the peanuts; outside that, on the rim or the wall, it takes the bowl).
//
// KEPT RED, MEASURED on a360608a5d (tests/shop.bowl-aim.tool.ts, Dec 17, 2026): the bowl stands 13.1 mm in plan from
// Donnie's pile of stacks. With the RIGHT hand a press 46, 50 or 58 mm to the right of the axis, inside the ring of
// the rim (64 mm), takes nothing: the hand goes for Donnie's money 95 mm behind the bowl along the eye's line, the
// table says "grabbed", the shop hears hands.grab.money.donnie and his temper goes up 1. The left hand takes the
// bowl there. No bar here is eased to turn those rows green; no row is written to a tick.
//
// The controls beside them: the middle gives a peanut and leaves the bowl; the rim's left side gives the bowl; and a
// press on Donnie's top stack, aimed from the stack's own place on a line that is clear of the bowl, IS a grab at his
// money (so a change that turns the red rows green by raising no grab at all is caught here).
// Waits are by state, bounded in ticks; millimetres are printed as measures. A headset: UNKNOWN.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Inputs, Thing, Vec3, World } from "../src/core/world";
import { NUT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

/** The most ticks the one bowl may take from its buy to its rest (a fixture's bound, not the shop's clock). */
const SERVE_MOST = 2400;
/** The button stays down this long; MEASURED: a peanut is in the hand 25 ticks after the press, the bowl 31. */
const HOLD = 120;
const HALF = kindOf("peanut_bowl").size[1] / 2;
const RADIUS = kindOf("peanut_bowl").size[0] / 2;
const code = (what: MouseDo): string => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const mm = (v: number): string => (v * 1000).toFixed(1);

interface Press {
  /** What the asked hand holds when the hold ends: a kind, or "nothing". */
  got: string;
  gotId: string | null;
  other: string | null;
  bowl: Thing;
  bowlMovedM: number;
  peanutsLeft: unknown;
  /** The table's "grabbed" happenings in the hold. */
  grabbed: string[];
  /** The shop's events raised in the hold that are a grab, a money event or a change of temper. */
  events: string[];
  dollars: [number, number];
  /** How far in the picture the pointer stood from the place as the button went down. */
  slip: number;
  /** Where the eye's line through the place crosses the plane of the bowl's rim, from the bowl's axis. */
  lineFromAxisM: number;
  told: string;
}

/** One press: the place is said from the room as it stands once the bowl is at rest. */
const pressAt = (name: string, hand: HandSide, placeOf: (world: World, bowl: Thing) => Vec3): Press => {
  const night = startNight({ preset: "night.later", seed: config.seed });
  const world = night.engine.world as World;
  const shop = night.set.shop.engine();
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push("shop.buy:peanuts");
      n++;
      return i;
    },
  } as Parameters<typeof night.setSource>[0]);
  const step = (k: number): void => { for (let i = 0; i < k; i++) night.engine.step(1); };
  const bowlOf = (): Thing | undefined => world.things.list.find((t) => typeof t.data?.bought === "string" && t.kind === "peanut_bowl");
  const ready = (): boolean => { const b = bowlOf(); return !!b && world.shop.bought.length === 1 && b.asleep === true && b.where === "table"; };
  while (world.tick < SERVE_MOST && !ready()) step(1);
  expect(ready(), `${name}: the bowl is served and at rest on the felt by tick ${SERVE_MOST}`).toBe(true);
  step(60);
  const bowl = bowlOf()!;
  const lay: Vec3 = [bowl.p[0]!, bowl.p[1]!, bowl.p[2]!];
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, ticks: number): void => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean): void => mouse.push(world.tick, { type: "key", code: code(what), down });
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  const point = placeOf(world, bowl);
  let s = mouse.screenOf(point);
  expect(!!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1, `${name}: the place is in the seat's picture`).toBe(true);
  go(s![0], s![1], 24);
  step(10);
  key("lean", true);
  step(60);
  for (const ticks of [18, 6]) {
    s = mouse.screenOf(point);
    if (s) go(s[0], s[1], ticks);
    step(10);
  }
  const sNow = mouse.screenOf(point);
  const slip = sNow ? Math.hypot(sNow[0] - x, sNow[1] - y) : Infinity;
  // the eye's line through the place, where it crosses the plane of the rim
  const eye = world.hands.head.p as number[];
  const rimY = lay[1] + HALF;
  const k = (rimY - eye[1]!) / (point[1] - eye[1]!);
  const lineFromAxisM = Math.hypot(eye[0]! + (point[0] - eye[0]!) * k - lay[0], eye[2]! + (point[2] - eye[2]!) * k - lay[2]);
  const raisedBefore = shop.raisedEvents.length;
  const dollarsBefore = world.game.view?.seats.You.dollars ?? -1;
  const pressedAt = world.tick;
  const grabbed: string[] = [];
  mouse.push(world.tick, { type: "down" });
  for (let i = 0; i < HOLD; i++) {
    step(1);
    for (const e of world.things.happened) if (e.what === "grabbed") grabbed.push(`${world.tick - pressedAt} grabbed ${e.id} on ${String(e.on)}`);
  }
  const events = shop.raisedEvents.slice(raisedBefore).filter((e) => /grab|money/.test(e.event) || e.temperDelta !== 0).map((e) => `${e.tick - pressedAt} ${e.event}${e.man ? ` ${e.man}` : ""} temper ${e.temperDelta}`);
  const id = world.hands[hand].holds;
  const got = id ? (world.things.list.find((t) => t.id === id)?.kind ?? "no such thing") : "nothing";
  const now = bowlOf()!;
  const bowlMovedM = Math.hypot(now.p[0]! - lay[0], now.p[1]! - lay[1], now.p[2]! - lay[2]);
  const dollars: [number, number] = [dollarsBefore, world.game.view?.seats.You.dollars ?? -1];
  const told = `MEASURED ${name}, the ${hand} hand: the eye's line crosses the rim's plane ${mm(lineFromAxisM)} mm from the bowl's axis; the pointer ${slip.toFixed(4)} of the picture off the place at the press; the hand holds ${got}${id ? ` (${id})` : ""}; the bowl is ${now.where}, held by ${String(now.heldBy)}, moved ${mm(bowlMovedM)} mm; peanuts left ${String(now.data.peanutsLeft)}; grabbed: ${grabbed.join("; ") || "none"}; the shop's grab, money and temper events: ${events.join("; ") || "none"}; his dollars ${dollars[0]} -> ${dollars[1]}`;
  return { got, gotId: id, other: world.hands[hand === "left" ? "right" : "left"].holds, bowl: now, bowlMovedM, peanutsLeft: now.data.peanutsLeft, grabbed, events, dollars, slip, lineFromAxisM, told };
};

/** A point of the plane of the rim, so many mm from the bowl's axis to the player's right (+x) and toward him (+z). */
const onRim = (rightMm: number, nearMm: number) => (_: World, b: Thing): Vec3 => [b.p[0]! + rightMm / 1000, b.p[1]! + HALF, b.p[2]! + nearMm / 1000];
/** The highest of Donnie's stacks on the felt, the middle of its top: said from the stack's own place alone. */
const donniesTop = (world: World): Vec3 => {
  const stacks = world.things.list.filter((t) => t.id.startsWith("stack.Donnie.") && t.where === "table");
  expect(stacks.length, "Donnie has stacks on the felt").toBeGreaterThan(0);
  const top = stacks.reduce((a, b) => (b.p[1]! > a.p[1]! ? b : a));
  return [top.p[0]!, top.p[1]! + kindOf("stack").size[1] / 2, top.p[2]!];
};
/** No grab at a man's thing, no money event, no change of temper, and his dollars as they were. */
const nothingElse = (p: Press, name: string): void => {
  expect(p.grabbed, `${name}: the table's "grabbed" happenings`).toEqual([]);
  expect(p.events, `${name}: the shop's grab, money and temper events`).toEqual([]);
  expect(p.dollars[1], `${name}: his dollars`).toBe(p.dollars[0]);
};

describe("the bought bowl of peanuts by the mouse: its middle, its rim, and the money behind it (B9904, B9929)", () => {
  beforeAll(async () => {
    expect((await readTheList()).said, "list read").toMatch(/THE LIST READ/);
    expect(NUT.inM * 1000, "the hands' own line between the peanuts and the rim, mm").toBeGreaterThan(44);
    expect(NUT.inM * 1000).toBeLessThan(46);
    expect(RADIUS * 1000, "the bowl's radius, mm").toBeGreaterThan(58);
  });

  for (const hand of ["right", "left"] as const) {
    it(`the middle, the ${hand} hand: a press on the bowl's axis takes one peanut; the bowl stays where it stood; no grab, no money, no temper`, () => {
      const name = "the middle";
      const p = pressAt(name, hand, onRim(0, 0));
      console.log(p.told);
      expect(p.slip, "the pointer is on the place").toBeLessThan(0.002);
      expect(p.got, "the hand holds").toBe("peanut");
      expect(p.other, "the other hand holds").toBe(null);
      expect(p.bowl.where, "the bowl").toBe("table");
      expect(p.bowlMovedM, "the bowl moved, m").toBeLessThan(0.001);
      nothingElse(p, name);
    }, 120_000);
  }

  it("the rim's left side, 46 mm, the right hand: the bowl is gripped; no grab, no money, no temper", () => {
    const name = "the rim, 46 mm left";
    const p = pressAt(name, "right", onRim(-46, 0));
    console.log(p.told);
    expect(p.slip, "the pointer is on the place").toBeLessThan(0.002);
    expect(p.lineFromAxisM, "the line is inside the rim's ring").toBeLessThan(RADIUS);
    expect(p.got, "the hand holds").toBe("peanut_bowl");
    expect(p.bowl.heldBy, "the bowl is held by").toBe("right");
    nothingElse(p, name);
  }, 120_000);

  for (const hand of ["right", "left"] as const) {
    for (const r of [46, 50, 58]) {
      it(`the rim's right side, ${r} mm from the axis and inside the ring, the ${hand} hand: the bowl is gripped by that hand; no grab at a man's money, no money event, no temper`, () => {
        const name = `the rim, ${r} mm right`;
        const p = pressAt(name, hand, onRim(r, 0));
        console.log(p.told);
        expect(p.slip, "the pointer is on the place").toBeLessThan(0.002);
        expect(p.lineFromAxisM, "the line is outside the peanuts' circle").toBeGreaterThan(NUT.inM);
        expect(p.lineFromAxisM, "the line is inside the rim's ring: the eye sees the bowl there").toBeLessThan(RADIUS);
        nothingElse(p, name);
        expect(p.got, "the hand holds").toBe("peanut_bowl");
        expect(p.gotId, "the bought bowl itself").toBe(p.bowl.id);
        expect(p.bowl.where, "the bowl").toBe("hand");
        expect(p.bowl.heldBy, "the bowl is held by").toBe(hand);
        expect(p.other, "the other hand holds").toBe(null);
      }, 120_000);
    }
  }

  it("the control, Donnie's money in the open: a press on his top stack, aimed from the stack's own place on a line clear of the bowl, is a grab at his money: the table says grabbed, the shop hears it, nothing is taken, no dollar moves, the bowl stays", () => {
    const name = "Donnie's top stack";
    const p = pressAt(name, "right", (world) => donniesTop(world));
    console.log(p.told);
    expect(p.slip, "the pointer is on the place").toBeLessThan(0.002);
    expect(p.lineFromAxisM, "the line passes outside the bowl's outline, m").toBeGreaterThan(RADIUS + 0.005);
    expect(p.grabbed.length, "the table's grabbed happenings").toBeGreaterThan(0);
    for (const g of p.grabbed) expect(g, "what was grabbed at").toMatch(/grabbed stack\.Donnie\.\d+ on Donnie$/);
    expect(p.events.some((e) => /hands\.grab\.money\.donnie Donnie/.test(e)), `the shop hears the grab (${p.events.join("; ") || "none"})`).toBe(true);
    expect(p.got, "the hand holds").toBe("nothing");
    expect(p.dollars[1], "his dollars").toBe(p.dollars[0]);
    expect(p.bowl.where, "the bowl").toBe("table");
    expect(p.bowlMovedM, "the bowl moved, m").toBeLessThan(0.001);
  }, 120_000);
});
