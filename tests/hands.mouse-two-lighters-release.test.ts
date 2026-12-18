// TWO LIGHTERS HELD, THE LIT ONE LET GO: NO FLAME AND NO OWNER IS LEFT BEHIND (the lead's B11002: "audit ... for stale or false
// ownership immediately before/after release"). src/hands/sources/mouse.ts (aimedPose, meetPose) and src/shop/hears.ts read "the
// lit lighter" off world.shop.lighterLit and, where the shop writes it, world.shop.lighterThing. With two hands a wrong lighter
// can be read only while the flame is up and the lighter that burns is in no hand, or while the other hand's lighter is named.
// The recipe, by pointer moves, the button and the keys alone (tests/hands.mouse-cigar.test.ts's own): night.later, seed 1987, a
// second lighter bought on source call 30; the other hand (Tab) takes the bought, unlit one and keeps it; the first hand takes the
// stock lighter, T lights it, and it is let go five ways:
//   rest        the button let go 42 ticks after T (the hand lays it);       next   the button let go on the tick after T;
//   same        the button let go on the tick of T;                          throw  42 ticks after T, the pointer swept over 3 ticks;
//   throw-next  the pointer swept from the tick after T.
// Asked on every tick from T until 12 ticks after it left the hand: the flame is never up while the stock lighter is in no hand;
// the owner is never the other hand's lighter; no owner is written with no flame. Then the other hand follows the pointer again
// and its own T names ITS lighter. No line of world.shop is written by this file.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { MEET, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { CIGAR, cigarEndsOf } from "../src/shop/cigar";

const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const SIDES = ["left", "right"] as const;

const played = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  // a second lighter is bought on the 31st call of the source, as a press on the shop's row is
  let calls = 0;
  night.setSource({ name: mouse.name, at(tick, w) { const i = mouse.at(tick, w); if (calls === 30) i.presses.push("shop.buy:lighter"); calls++; return i; } });
  /** Every tick: the two wrists at their nearest, the largest step of a wrist. */
  const read = { apartLeast: Infinity, stepMost: 0, last: { left: null, right: null } as Record<HandSide, Vec3 | null> };
  const arm = (sd: HandSide): number => {
    const head = world.hands.head.p;
    const S = shoulderOf(sd, config);
    return dist(world.hands[sd].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
  };
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const sd of SIDES) {
        const p = world.hands[sd].wrist.p;
        const was = read.last[sd];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        read.last[sd] = [p[0], p[1], p[2]];
      }
      read.apartLeast = Math.min(read.apartLeast, dist(world.hands.left.wrist.p, world.hands.right.wrist.p));
    }
  };
  let x = 0;
  let y = -0.2;
  const to = (sx: number, sy: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((sx - x0) * i) / ticks;
      y = y0 + ((sy - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const on = (p: Readonly<Vec3>): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return !!s && Math.abs(s[0]) < 0.85 && Math.abs(s[1]) < 0.85;
  };
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    to(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const tap = (what: MouseDo, after: number) => {
    key(what, true);
    step(2);
    key(what, false);
    step(after);
  };
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const looking = (): boolean => (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true;
  /** One look: a drag on empty space, by `by` across and `dy` up the picture. */
  const look = (by: number, dy: number): boolean => {
    const ys = dy < 0 ? [0.95, 0.9, 0.8] : dy > 0 ? [0.0, 0.1, -0.1] : [0.9, 0.95, 0.8];
    const xs = [-by / 2 - 0.1, -by / 2, -by / 2 + 0.1];
    for (let k = 0; k < 3; k++) {
      to(xs[k]!, ys[k]!, 20);
      step(5);
      down();
      step(2);
      if (!looking()) {
        up();
        step(20);
        continue;
      }
      to(xs[k]! + by, ys[k]! + dy, 40);
      step(5);
      up();
      step(20);
      return true;
    }
    return false;
  };
  /** He looks until the place is in the picture; the looks it took. */
  const see = (p: Readonly<Vec3>): number => {
    let n = 0;
    while (n < 6 && !on(p)) {
      const s = mouse.screenOf([p[0], p[1], p[2]]);
      if (!s) break;
      if (!look(s[0] > 0.85 ? 0.75 : s[0] < -0.85 ? -0.75 : 0, s[1] < -0.85 ? -0.5 : s[1] > 0.85 ? 0.5 : 0)) break;
      n++;
    }
    return n;
  };
  /** The thing in the hand is carried to a place: straight there where it is in the picture, else left where it is (Tab), looked to, and followed again. */
  const bring = (p: Vec3) => {
    if (!on(p)) {
      tap("switch", 10);
      up();
      step(20);
      see(p);
      tap("switch", 10);
      down();
      step(10);
    }
    expect(point(p, 60), "the place is in the picture").toBe(true);
    step(60);
  };
  /** A press on a thing with a lean to it (E), held: the hand that has it after `ticks`, or null. */
  const take = (t: Thing, ticks = 150): HandSide | null => {
    see(t.p);
    expect(point(t.p, 24), `${t.kind} is in the picture`).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(t.p, 10);
    step(5);
    down();
    step(ticks);
    return world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
  };
  const kinds = (k: string): Thing[] => world.things.list.filter((t) => t.kind === k && t.where !== "away");
  /** A held thing's middle as the hand holds it on this tick. */
  const inHand = (sd: HandSide): Vec3 => {
    const t = moreOf(world)[sd].thing!;
    return [t.p[0], t.p[1], t.p[2]];
  };
  const cigarNow = () => (world.shop as { cigar?: { thing: string; cut: boolean; lit: boolean; litTick: number | null; drawTick: number | null } } | undefined)?.cigar ?? null;
  step(120);
  return { world, mouse, step, point, see, bring, take, key, tap, down, up, kinds, inHand, cigarNow, read, arm };
};



const letGo = (when: "rest" | "next" | "same" | "throw" | "throw-next") => {
  const n = played();
  const w = n.world;
  let bought: Thing | undefined;
  for (let i = 0; i < 2400 && !bought; i++) { n.step(1); bought = w.things.list.find((t) => t.kind === "lighter" && t.id.startsWith("bought") && t.asleep && t.heldBy === null && t.where === "table"); }
  const stock = n.kinds("lighter").filter((t) => t.where === "table" && t.id !== bought!.id).sort((a, b) => dist(a.p, seatHead) - dist(b.p, seatHead))[0]!;
  n.tap("switch", 10);
  expect(bought, "the bought lighter lies on the table").toBeDefined();
  const otherHand = n.take(bought!);
  expect(otherHand, "the bought lighter is in a hand").not.toBeNull();
  n.key("lean", false);
  n.step(60);
  n.tap("switch", 10);
  n.up();
  n.step(20);
  const litHand = n.take(stock);
  expect(litHand, "the stock lighter is in a hand").not.toBeNull();
  expect(litHand, "not the hand with the bought one").not.toBe(otherHand);
  n.key("lean", false);
  n.step(60);
  const shop = () => w.shop as { lighterLit?: boolean; lighterThing?: string };
  const rows: string[] = [];
  let stale = 0, stolen = 0, litNotHeld = 0, wasLit = false;
  const row = (what: string) => {
    const held = w.hands.left.holds === stock.id || w.hands.right.holds === stock.id;
    const lit = shop().lighterLit === true, own = shop().lighterThing;
    if (lit && own === stock.id) wasLit = true;
    if (lit && !held) litNotHeld++;
    if (own !== undefined && own !== stock.id) stolen++;
    if (own !== undefined && !lit) stale++;
    rows.push(`${w.tick} ${what}: lit ${lit} owner ${own ?? "-"} holds L ${w.hands.left.holds ?? "-"} R ${w.hands.right.holds ?? "-"}`);
  };
  const tick = (what: string) => { n.step(1); row(what); };
  n.key("tip", true);
  if (when === "same") n.up();
  tick("T down" + (when === "same" ? " + button up" : ""));
  /** The pointer swept over 3 ticks toward the felt before him, the button let go: a throw. */
  const sweep = () => { const to = n.mouse.screenOf([0.0, 0.745, 0.3])!; for (let i = 0; i < 3; i++) { n.mouse.push(w.tick, { type: "move", x: (to[0] * (i + 1)) / 3, y: (to[1] * (i + 1)) / 3 }); tick("sweep"); } n.up(); tick("button up after the sweep"); };
  if (when === "next") n.up();
  if (when === "throw-next") { n.key("tip", false); sweep(); } else tick(when === "next" ? "button up" : "");
  n.key("tip", false);
  if (when === "rest") { for (let i = 0; i < 40; i++) tick(""); n.up(); tick("button up"); }
  if (when === "throw") { for (let i = 0; i < 40; i++) tick(""); sweep(); }
  let out = -1;
  for (let i = 0; i < 400 && out < 0; i++) { tick(""); if (w.hands.left.holds !== stock.id && w.hands.right.holds !== stock.id) out = w.tick; }
  for (let i = 0; i < 12; i++) tick("after it left the hand");
  const before = { wasLit, litNotHeld, stolen, stale, lastLit: shop().lighterLit === true, outTick: out };
  // then: the other hand follows again and T flicks ITS lighter
  n.tap("switch", 10);
  n.down();
  n.step(10);
  n.tap("tip", 40);
  row("T on the other hand's lighter, 42 ticks on");
  const then = { lit: shop().lighterLit === true, owner: shop().lighterThing };
  const keep = rows.filter((r, i) => i < 4 || / (T|button|after|T on)/.test(r) || i === rows.length - 1 || rows[i - 1]?.replace(/^\d+ [^:]*:/, "") !== r.replace(/^\d+ [^:]*:/, ""));
  console.log(`two lighters, the lit one let go (${when}), MEASURED: stock ${stock.id} in the ${litHand} hand, bought ${bought!.id} in the ${otherHand} hand; before the T of the other hand: ticks lit with the stock lighter in no hand ${before.litNotHeld}; ticks the owner was another lighter ${before.stolen}; ticks an owner was written with no flame ${before.stale}; out of the hand on tick ${out}; then T on the other: lit ${then.lit} owner ${then.owner ?? "-"}\n  ` + keep.join("\n  "));
  return { ...before, then, bought: bought!, stock };
};
describe("two lighters held, the lit one let go: no flame and no owner is left behind", () => {
  for (const when of ["rest", "next", "same", "throw", "throw-next"] as const) it(`the lit lighter let go: ${when}`, () => {
    const a = letGo(when);
    if (when !== "same") expect(a.wasLit, "T lit the stock lighter and the shop named it").toBe(true);
    expect(a.outTick, "the stock lighter left the hand").toBeGreaterThan(0);
    expect(a.lastLit, "no flame 12 ticks after it left the hand").toBe(false);
    expect(a.then.lit, "then the other hand's own T lights its lighter").toBe(true);
    expect(a.stolen, "ticks the unlit lighter in the other hand was named before its own T").toBe(0);
    expect(a.stale, "ticks an owner was written with no flame").toBe(0);
    expect(a.litNotHeld, "ticks the flame was up with the lit lighter in no hand").toBe(0);
    expect(a.then.owner, "then the other hand's own T names its lighter").toBe(a.bought.id);
  }, 480_000);
});
