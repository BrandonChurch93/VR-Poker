// WHETHER A HAND CAN TAKE THE THING SAL IS SLIDING (the lead's B10203, Dec 17, 2026: "see whether either input can
// actually grab the sliding thing. Test genuine mouse and simulated hand input, verify release and flags, exact handoff
// tick and first grabbable tick, one held row and no second debit. Show negative before reach and successful pickup
// after in same build ... do not blacklist all moving items").
//
// The kit (kit/13-SHOP.md, line 37): Sal "slides the thing across the felt ... to where the player can take it". It
// names no catch in the middle of the slide. The hands' port offers the thing from the first tick it is in the world
// (src/hands/table-port.ts: a thing on a path in the air is listed), so these rows ask what a hand does with that.
//
// No tick here is written down: the night is played once with no hand moved to read S, the first tick the bought thing
// is in the world (it is on Sal's path, in the air), and B, the tick its bought row is written (the order is the
// player's from there; the thing lies asleep the tick after). Every ask is placed from S and B.
//
// MEASURED on bd89d6ab (night.later, seed 1987, the clippers bought on the source's tick 30): S 749, B 827. Scripted
// hands asked on S+1 to S+61: no hold at all. Asked on B-7: the hold on B+45. The mouse, leaned, the pointer on the
// thing: a press on B-37 to B-16 takes nothing; a press on B-15 holds on B, on B-5 on B+10. No input held it on a tick
// before B. One bought row, one held row let go once, $170, one thing, on every night here.
//
// THE PRESS ONCE IT LIES (the lead's B10226), MEASURED on bd89d6ab: it lies 0.697 m from his right shoulder, the
// mouse's arm is 0.560 m. Not leaned: no hand sent, no look. Leaned on it (0.233 to 0.293 m): taken. Leaned while it
// flew (0.450 m, his head past it): it is under the picture's lower edge and the press at the edge is a look.
import { describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Vec3, World } from "../src/core/world";
import { graspPose } from "../src/hands/poses";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

const ITEM = "clippers";
const BUY_ON = 30;
const PRICE = config.shop.items.find((i) => i.id === ITEM)!.price;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const dollars = (w: Readonly<World>): number => (w.game.view as { seats?: Record<string, { dollars?: number }> } | null)?.seats?.You?.dollars ?? NaN;
const order = (w: Readonly<World>) => w.things.list.find((t) => t.data?.bought !== undefined && t.kind === ITEM) ?? null;

interface Read {
  /** The first tick the bought thing is in the world; where it was and whether it was on Sal's path. */
  S: number; startAt: Vec3; startWhere: string; startPath: boolean;
  /** The tick the bought row is written, and the tick the thing first lies asleep off his path. */
  B: number; lies: number;
  /** The first tick the port lists it. */
  port: number;
  /** The first tick a hand holds it (-1: never), which hand, and what the thing was on that tick. */
  held: number; heldBy: string | null; heldWhere: string; heldPath: boolean;
  /** The tick the release was asked (-1: never) and what stood 200 ticks after it. */
  released: number; after: string;
  boughtMax: number; heldRowsMax: number; heldRowsEnd: number; dollarsStart: number; dollarsEnd: number; things: number;
  skipped: readonly string[]; looked: boolean;
  /**
   * The mouse's press, read on its own tick (NaN, false: no press). `graspM`: from the right shoulder over the seat to
   * the wrist that would hold the thing; `graspLeanM`: from that shoulder as his lean has it. `leanM`: how far he has
   * leaned. `screenY`: where the thing is on the picture, top 1 to bottom -1 (past -1 it is under the lower edge and
   * no pointer is on it). `sent`: a hand was put on a line by the press. `lookOnPress`: the press turned his eyes.
   */
  graspM: number; graspLeanM: number; leanM: number; screenY: number; sent: boolean; lookOnPress: boolean;
}
/** The mouse's arm, shoulder to wrist (src/hands/sources/mouse.ts, ARM_FULL_M; the bound's flag is off here). */
const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;

type Ask =
  | { by: "none" }
  | { by: "script" | "fingers"; ask: (S: number, B: number) => number }
  /** The mouse: the pointer goes to where the slide begins from `lead`, follows the thing, leans on `lean`, presses on `press`. */
  | { by: "mouse"; lead: (S: number, B: number) => number; lean: (S: number, B: number) => number; press: (S: number, B: number) => number };

const TICKS = 1_400;
const play = (ask: Ask, known: { S: number; B: number; startAt: Vec3 } | null): Read => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  let n = 0;
  const buy = (i: Inputs): Inputs => {
    if (n === BUY_ON) i.presses.push(`shop.buy:${ITEM}`);
    n++;
    return i;
  };
  let mouse: ReturnType<typeof mouseHands> | null = null;
  let hands: ReturnType<typeof scriptedHands> | null = null;
  if (ask.by === "mouse") {
    const v1 = gameViews["room.v1"];
    const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
    const m = (mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead }));
    night.setSource({ name: m.name, at: (tick, w) => buy(m.at(tick, w)) });
  } else {
    const h = (hands = scriptedHands(config, tablePort, night.engine.ctx.random, [], ask.by === "fingers" ? { fingersOnly: true } : {}));
    night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => buy(h.at(tick, w)) } as unknown as InputSource);
  }
  const r: Read = { S: -1, startAt: [0, 0, 0], startWhere: "", startPath: false, B: -1, lies: -1, port: -1, held: -1, heldBy: null, heldWhere: "", heldPath: false, released: -1, after: "", boughtMax: 0, heldRowsMax: 0, heldRowsEnd: 0, dollarsStart: NaN, dollarsEnd: NaN, things: 0, skipped: [], looked: false, graspM: NaN, graspLeanM: NaN, leanM: NaN, screenY: NaN, sent: false, lookOnPress: false };
  const at = (f: (S: number, B: number) => number): number => (known ? f(known.S, known.B) : Infinity);
  let asked = false, pressed = false, px = 0, py = 0.2, pressTick = -1;
  for (let i = 0; i < TICKS; i++) {
    const next = world.tick + 1;
    const t = order(world);
    if (hands && (ask.by === "script" || ask.by === "fingers")) {
      if (!asked && next >= at(ask.ask)) { hands.add([{ do: "take", hand: "right", thing: "bought.1" }]); asked = true; }
      if (r.held >= 0 && r.released < 0 && next >= r.held + 90) { hands.add([{ do: "put", hand: "right", at: [0.1, 0.1] }, { do: "rest", hand: "right" }]); r.released = next; }
    }
    if (mouse && ask.by === "mouse" && known) {
      if (next >= at(ask.lead) && !pressed) {
        // A pointer a hand could move: no more than 0.08 of the picture a tick, to the thing, or to where its slide begins.
        const s = mouse.screenOf(t ? [t.p[0], t.p[1], t.p[2]] : known.startAt);
        if (s) {
          const dx = s[0] - px, dy = s[1] - py, d = Math.hypot(dx, dy), k = d > 0.08 ? 0.08 / d : 1;
          px += dx * k;
          py += dy * k;
          mouse.push(world.tick, { type: "move", x: px, y: py });
        }
      }
      if (next === at(ask.lean)) mouse.push(world.tick, { type: "key", code: code("lean"), down: true });
      if (!pressed && next >= at(ask.press)) {
        const shape = tablePort.shape(world, "bought.1");
        const lean = ((mouse.save() as { s?: { lean?: number[] } }).s?.lean ?? [0, 0, 0]) as number[];
        if (shape) {
          const g = graspPose("right", config, shape).p, S = shoulderOf("right", config);
          r.graspM = Math.hypot(g[0] - S[0], g[1] - S[1], g[2] - S[2]);
          r.graspLeanM = Math.hypot(g[0] - S[0] - lean[0]!, g[1] - S[1] - lean[1]!, g[2] - S[2] - lean[2]!);
          r.screenY = mouse.screenOf([shape.p[0], shape.p[1], shape.p[2]])?.[1] ?? NaN;
        }
        r.leanM = Math.hypot(lean[0]!, lean[1]!, lean[2]!);
        mouse.push(world.tick, { type: "down" });
        pressed = true;
        pressTick = next;
      }
      if (r.held >= 0 && r.released < 0 && next >= r.held + 90) { mouse.push(world.tick, { type: "up" }); r.released = next; }
    }
    night.engine.step(1);
    const now = order(world);
    if (Number.isNaN(r.dollarsStart) && Number.isFinite(dollars(world))) r.dollarsStart = dollars(world);
    if (r.S < 0 && now) { r.S = world.tick; r.startAt = [now.p[0], now.p[1], now.p[2]]; r.startWhere = now.where; r.startPath = now.data.path === true; }
    if (r.port < 0 && tablePort.all(world).some((s) => s.id === "bought.1")) r.port = world.tick;
    if (r.B < 0 && world.shop.bought.length > 0) r.B = world.tick;
    if (r.lies < 0 && now && now.asleep && now.where !== "air" && now.data.path !== true) r.lies = world.tick;
    r.boughtMax = Math.max(r.boughtMax, world.shop.bought.length);
    r.heldRowsMax = Math.max(r.heldRowsMax, world.shop.held.length);
    const side = world.hands.right.holds === "bought.1" ? "right" : world.hands.left.holds === "bought.1" ? "left" : (now?.heldBy ?? null);
    if (r.held < 0 && side !== null) { r.held = world.tick; r.heldBy = side; r.heldWhere = now?.where ?? ""; r.heldPath = now?.data.path === true; }
    if (mouse && pressed && (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true) r.looked = true;
    if (mouse && world.tick === pressTick) {
      const st = (mouse.save() as { s?: { looking?: boolean; left?: { mode?: string; line?: unknown[] }; right?: { mode?: string; line?: unknown[] } } }).s;
      r.lookOnPress = st?.looking === true;
      r.sent = [st?.left, st?.right].some((h) => h !== undefined && (h.mode !== "free" || (h.line?.length ?? 0) > 0));
    }
    if (r.released >= 0 && world.tick === r.released + 200) r.after = `${now?.where}, heldBy ${now?.heldBy}, ${now?.asleep ? "asleep" : "awake"}, right ${world.hands.right.holds}, left ${world.hands.left.holds}`;
  }
  r.heldRowsEnd = world.shop.held.length;
  r.dollarsEnd = dollars(world);
  r.things = world.things.list.filter((t) => t.data?.bought !== undefined && t.kind === ITEM).length;
  r.skipped = hands ? [...hands.skipped] : [];
  return r;
};

const dry = play({ by: "none" }, null);
const KNOWN = { S: dry.S, B: dry.B, startAt: dry.startAt };
const told = (name: string, r: Read): string =>
  `${name}: S ${r.S}, B ${r.B}, lies ${r.lies}, port from ${r.port}; held ${r.held}${r.held >= 0 ? ` (B${r.held - r.B >= 0 ? "+" : ""}${r.held - r.B}) by ${r.heldBy}, the thing ${r.heldWhere}${r.heldPath ? " on his path" : ""}` : ""}; released ${r.released}${r.after ? `, after: ${r.after}` : ""}; bought rows at most ${r.boughtMax}, held rows at most ${r.heldRowsMax} and ${r.heldRowsEnd} at the end; $${r.dollarsStart} -> $${r.dollarsEnd}; things ${r.things}${r.skipped.length ? `; skipped ${r.skipped.join(" | ")}` : ""}${r.looked ? "; the press was a look" : ""}`;
/** What holds on every night here, whatever the hands did: the one order's rows and money. */
const oneOrder = (name: string, r: Read): void => {
  const say = told(name, r);
  console.log(`SLIDEGRAB ${say}`);
  expect([r.S, r.B], `the serve is the same night's whatever the hands do (${say})`).toEqual([dry.S, dry.B]);
  // (a hand that takes it on its bought row's own tick has it before it would have lain, the tick after)
  if (r.held < 0 || r.held > dry.lies) expect(r.lies, `it lies on the same tick too (${say})`).toBe(dry.lies);
  expect(r.boughtMax, `one bought row, never two (${say})`).toBe(1);
  expect(r.heldRowsMax, `one held row, never two (${say})`).toBe(1);
  expect(r.heldRowsEnd, `the held row is let go (${say})`).toBe(0);
  expect(r.dollarsStart - r.dollarsEnd, `one debit of the price, no second (${say})`).toBe(PRICE);
  expect(r.things, `one thing of the order (${say})`).toBe(1);
  // No hand has it before the order is the player's.
  if (r.held >= 0) expect(r.held, `no hand holds it before its bought row (${say})`).toBeGreaterThanOrEqual(r.B);
};

describe("a hand and the thing Sal slides: none before the reach, none before its bought row, taken and laid after (B10203)", () => {
  it("the night with no hand moved: the thing is first in the world in the air on Sal's path, the port lists it from that tick, its bought row comes after, and it lies the tick after that", () => {
    console.log(`SLIDEGRAB ${told("no hand moved", dry)}; first at ${dry.startAt.map((v) => v.toFixed(3)).join(" ")}, ${dry.startWhere}${dry.startPath ? ", on his path" : ""}`);
    expect(dry.S, "the thing came").toBeGreaterThan(BUY_ON);
    expect([dry.startWhere, dry.startPath], "where it first is").toEqual(["air", true]);
    expect(dry.port, "the port lists it from its first tick").toBe(dry.S);
    expect(dry.B, "its bought row comes after its first tick").toBeGreaterThan(dry.S);
    expect(dry.lies, "it lies the tick after its bought row").toBe(dry.B + 1);
    expect(dry.held, "no hand moved, none holds it").toBe(-1);
    oneOrder("no hand moved", dry);
  });

  it("the control: a read with a hold one tick before the bought row, a second bought row or a second debit is told, each by its own line", () => {
    const quiet = console.log;
    const fails = (r: Read): string => {
      console.log = () => undefined;
      try {
        oneOrder("control", r);
        return "nothing told";
      } catch (err) {
        return String((err as Error).message).split(" (")[0]!;
      } finally {
        console.log = quiet;
      }
    };
    expect(fails({ ...dry }), "the night as it was").toBe("nothing told");
    expect(fails({ ...dry, held: dry.B - 1, heldBy: "right" })).toBe("no hand holds it before its bought row");
    expect(fails({ ...dry, boughtMax: 2 })).toBe("one bought row, never two");
    expect(fails({ ...dry, heldRowsMax: 2 })).toBe("one held row, never two");
    expect(fails({ ...dry, heldRowsEnd: 1 })).toBe("the held row is let go");
    expect(fails({ ...dry, dollarsEnd: dry.dollarsEnd - PRICE })).toBe("one debit of the price, no second");
    expect(fails({ ...dry, things: 2 })).toBe("one thing of the order");
  });

  for (const by of ["script", "fingers"] as const) {
    it(`simulated hands (${by}): asked before the reach, nothing to take; asked in the slide, no hold before the bought row`, () => {
      const before = play({ by, ask: (S) => S - 349 }, KNOWN);
      oneOrder(`${by}, asked before the reach`, before);
      expect(before.held, "asked before the thing is in the world: no hold").toBe(-1);
      expect(before.skipped.length, "the take is told as skipped, once").toBe(1);

      for (const into of [1, 21, 41, 61]) {
        const mid = play({ by, ask: (S) => S + into }, KNOWN);
        oneOrder(`${by}, asked ${into} ticks into the slide`, mid);
      }
    });

    it(`simulated hands (${by}): asked 7 ticks before the bought row, the hold comes after it; asked after it lies, taken, and laid again`, () => {
      const late = play({ by, ask: (_S, B) => B - 7 }, KNOWN);
      oneOrder(`${by}, asked 7 ticks before the bought row`, late);
      expect(late.held, "a take whose reach ends after the bought row holds").toBeGreaterThan(late.B);

      const after = play({ by, ask: (_S, B) => B + 73 }, KNOWN);
      oneOrder(`${by}, asked after it lies`, after);
      expect(after.held, "asked after it lies: held").toBeGreaterThan(after.lies);
      expect([after.heldBy, after.heldWhere, after.heldPath], "in the hand, off his path").toEqual(["right", "hand", false]);
      expect(after.after, "laid again: on the table, asleep, in no hand").toBe("table, heldBy null, asleep, right null, left null");
    });
  }

  it("the mouse: pressed before the reach, nothing; pressed on the sliding thing, no hold before the bought row", () => {
    const before = play({ by: "mouse", lead: (S) => S - 219, lean: (S) => S - 184, press: (S) => S - 109 }, KNOWN);
    oneOrder("mouse, pressed before the reach", before);
    expect(before.held, "pressed where the slide will begin, before the thing is in the world: no hold").toBe(-1);

    for (const beforeRow of [37, 25, 16]) {
      const mid = play({ by: "mouse", lead: (S) => S - 89, lean: (S) => S - 49, press: (_S, B) => B - beforeRow }, KNOWN);
      oneOrder(`mouse, pressed on the sliding thing ${beforeRow} ticks before its bought row`, mid);
    }
  });

  it("the mouse: a press near the slide's end holds on the bought row's tick or after, never before; pressed after it lies, taken, and let go on the button's up", () => {
    for (const beforeRow of [15, 5]) {
      const mid = play({ by: "mouse", lead: (S) => S - 89, lean: (S) => S - 49, press: (_S, B) => B - beforeRow }, KNOWN);
      oneOrder(`mouse, pressed on the sliding thing ${beforeRow} ticks before its bought row`, mid);
      // Not every moving thing is refused: a press whose reach ends once the order is the player's takes it.
      expect(mid.held, "the press near the slide's end takes it").toBeGreaterThanOrEqual(mid.B);
      expect([mid.heldBy, mid.heldWhere, mid.heldPath], "in the hand, off his path").toEqual(["right", "hand", false]);
      expect(mid.after, "the button's up: on the table, asleep, in no hand").toBe("table, heldBy null, asleep, right null, left null");
    }

    const after = play({ by: "mouse", lead: (_S, B) => B - 37, lean: (_S, B) => B - 2, press: (_S, B) => B + 73 }, KNOWN);
    oneOrder("mouse, pressed after it lies", after);
    expect(after.held, "pressed after it lies: held").toBeGreaterThan(after.lies);
    expect([after.heldBy, after.heldWhere, after.heldPath], "in the hand, off his path").toEqual(["right", "hand", false]);
    expect(after.after, "the button's up: on the table, asleep, in no hand").toBe("table, heldBy null, asleep, right null, left null");
  });

  // THE PRESS AT B AND AFTER (the lead's B10226: "trace the press-as-look and swallowed press at B and afterwards ... a
  // paid, lying targeted object in reach should take. Preserve pre-B exclusion"). What the three presses were, MEASURED
  // on bd89d6ab by reading the press on its own tick (Read.graspM, screenY, sent, lookOnPress):
  //   - no lean: the thing lies where Sal slid it, 0.697 m from his right shoulder; the mouse's arm is 0.560 m. The
  //     hand is not sent past its arm (mouse.ts, "past the bound the hand is not sent"), and the pointer is on a thing,
  //     so no look either: nothing at all is done.
  //   - leaned on the lying thing: within the arm of the leaned shoulder, on the picture: taken.
  //   - leaned while it flew (toward where it was then, far over the table): his head goes 0.44 m on and passes over
  //     where the thing comes to lie. It is under the picture's lower edge (screenY under -1), no pointer can be on it,
  //     and the press at the edge is on nothing: a look.
  const press = (lean: (S: number, B: number) => number) => play({ by: "mouse", lead: (_S, B) => B - 37, lean, press: (_S, B) => B + 73 }, KNOWN);
  const said = (r: Read) => `grasp ${r.graspM.toFixed(4)} m from the right shoulder over the seat, ${r.graspLeanM.toFixed(4)} m as leaned (${r.leanM.toFixed(4)} m of lean), arm ${ARM_M.toFixed(3)} m; on the picture at y ${r.screenY.toFixed(3)}; hand sent ${r.sent}, look ${r.lookOnPress}, held ${r.held}`;

  it("the mouse, not leaned, the pointer on the paid thing where it lies: it lies past his arm, no hand is sent, his eyes are not turned, nothing is held", () => {
    const sat = press(() => -1);
    oneOrder("mouse, not leaned, pressed after it lies", sat);
    console.log(`SLIDEGRAB PRESS not leaned: ${said(sat)}`);
    expect(sat.leanM, "he has not leaned").toBe(0);
    expect(Math.abs(sat.screenY), `the thing is on the picture (${said(sat)})`).toBeLessThan(1);
    expect(sat.graspM, `it lies past his arm (${said(sat)})`).toBeGreaterThan(ARM_M);
    expect([sat.sent, sat.lookOnPress, sat.looked, sat.held], `no hand sent, no look, no hold (${said(sat)})`).toEqual([false, false, false, -1]);
  });

  it("the mouse, leaned on the paid thing where it lies: on the picture and within the arm of the leaned shoulder it is taken; leaned too little, still past the arm, it is not", () => {
    for (const ticksLeaned of [20, 30, 60]) {
      const leaned = press((_S, B) => B + 73 - ticksLeaned);
      oneOrder(`mouse, the lean key ${ticksLeaned} ticks before the press`, leaned);
      console.log(`SLIDEGRAB PRESS leaned ${ticksLeaned} ticks: ${said(leaned)}`);
      expect(Math.abs(leaned.screenY), `the thing is on the picture (${said(leaned)})`).toBeLessThan(1);
      expect(leaned.graspLeanM, `within the arm of the leaned shoulder (${said(leaned)})`).toBeLessThanOrEqual(ARM_M);
      // The lead's bar: paid, lying, the pointer on it, in reach: it takes.
      expect([leaned.sent, leaned.lookOnPress], `the hand is sent, no look (${said(leaned)})`).toEqual([true, false]);
      expect(leaned.held, `and it is held (${said(leaned)})`).toBeGreaterThan(leaned.lies);
      expect([leaned.heldBy, leaned.heldWhere, leaned.heldPath], "in the hand, off his path").toEqual(["right", "hand", false]);
    }
    const short = press((_S, B) => B + 73 - 10);
    oneOrder("mouse, the lean key 10 ticks before the press", short);
    console.log(`SLIDEGRAB PRESS leaned 10 ticks: ${said(short)}`);
    expect(short.leanM, "he has begun to lean").toBeGreaterThan(0);
    expect(short.graspLeanM, `still past the arm of the leaned shoulder (${said(short)})`).toBeGreaterThan(ARM_M);
    expect([short.sent, short.lookOnPress, short.held], `no hand sent, no look, no hold (${said(short)})`).toEqual([false, false, -1]);
  });

  it("the mouse, leaned while the thing flew: his head has passed over where it lies, it is under the picture's lower edge within his arm, and the press at the edge is a look", () => {
    for (const beforeRow of [47, 72]) {
      const over = press((_S, B) => B - beforeRow);
      oneOrder(`mouse, the lean key ${beforeRow} ticks before the bought row, pressed after it lies`, over);
      console.log(`SLIDEGRAB PRESS leaned ${beforeRow} ticks before the bought row: ${said(over)}`);
      expect(over.graspLeanM, `within the arm of the leaned shoulder (${said(over)})`).toBeLessThanOrEqual(ARM_M);
      expect(over.screenY, `under the picture's lower edge (${said(over)})`).toBeLessThan(-1);
      expect([over.sent, over.lookOnPress, over.held], `no hand sent, a look, no hold (${said(over)})`).toEqual([false, true, -1]);
    }
  });
});
