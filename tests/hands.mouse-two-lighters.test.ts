// TWO LIGHTERS AT ONCE BY THE MOUSE: ONLY THE LIT ONE IS BROUGHT TO THE CIGAR (the lead's B10959, B10992).
// src/hands/sources/mouse.ts, meetPose, brings "the lit lighter" in the hand that follows the pointer to the foot of the
// cigar the pointer is on (MEET.flameM from it). The shop writes which lighter burns (world.shop.lighterThing, the lead's
// B10955); a world without that line (a script's) is read as before: any lighter while world.shop.lighterLit.
// The recipe, by pointer moves, the button and the keys of src/hands/mouse-keys.json alone (tests/hands.mouse-cigar.test.ts's
// own): night.later, seed 1987, a second lighter bought on source call 30 and served; a cigar out of the box, laid on the felt.
//   OPPOSITE  the other hand (Tab) takes the bought lighter and keeps it (Tab); he leans in and looks back to the cigar; the
//             first hand takes the stock lighter and T lights it; Tab, and the hand with the UNLIT one follows the pointer
//             onto the cigar. Asked: the shop names the stock lighter (by the T alone: no line is written by this file); the
//             unlit one is carried tick for tick as in the twin night in which no lighter was ever lit (T not pressed); the
//             cigar is not lit before the pointer comes on it nor after.
//   CONTROL   the stock lighter is taken and lit by T while the bought one lies farther away on the table; the pointer goes
//             on the cigar. Asked: the lit lighter is brought to the foot and the shop lights the cigar, as with one lighter.
// Bars by ticks and by what the shop wrote; metres are printed as measures.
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


type Way = "opposite" | "twin" | "control";
const scene = (way: Way) => {
  const n = played();
  const w = n.world;
  // the bought lighter is served and lies still
  let bought: Thing | undefined;
  for (let i = 0; i < 2400 && !bought; i++) { n.step(1); bought = w.things.list.find((t) => t.kind === "lighter" && t.id.startsWith("bought") && t.asleep && t.heldBy === null && t.where === "table"); }
  expect(bought, "the bought lighter lies on the table").toBeDefined();
  const stock = n.kinds("lighter").filter((t) => t.where === "table" && t.id !== bought!.id).sort((a, b) => dist(a.p, seatHead) - dist(b.p, seatHead))[0]!;
  // the cigar: a press on the top of the box, held; carried to the felt and laid
  const box = n.kinds("cigar_box")[0]!;
  const top: Vec3 = [box.p[0], box.p[1] + 0.025, box.p[2]];
  n.see(top);
  expect(n.point(top, 24), "the box is in the picture").toBe(true);
  n.step(10);
  n.down();
  let hand: HandSide | null = null;
  for (let i = 0; i < 300 && hand === null; i++) {
    n.step(1);
    const id = w.hands.right.holds ?? w.hands.left.holds;
    if (id !== null && w.things.list.find((t) => t.id === id)?.kind === "cigar") hand = w.hands.right.holds === id ? "right" : "left";
  }
  expect(hand, "a cigar is in his hand within 300 ticks of the press").not.toBeNull();
  const cigar = n.kinds("cigar")[0]!;
  n.step(40);
  n.bring([0.1, tablePort.layout(w).feltY, 0.33]);
  n.up();
  n.step(90);
  expect(cigar.where, "the cigar lies on the table").toBe("table");
  // OPPOSITE and its twin: the other hand (Tab) takes the bought lighter first and it is left in that hand (Tab)
  let otherHand: HandSide | null = null;
  if (way !== "control") {
    n.tap("switch", 10);
    otherHand = n.take(bought!);
    n.key("lean", false);
    n.step(60);
    n.tap("switch", 10);
    n.up();
    n.step(20);
    // he leans in and looks back to the cigar while this hand is empty
    n.key("lean", true);
    n.step(60);
    n.see(cigar.p);
  }
  // the stock lighter: taken, and (but in the twin) lit by T
  const litHand = n.take(stock);
  expect(litHand, "the stock lighter is in a hand").not.toBeNull();
  if (way === "twin") n.step(42); else n.tap("tip", 40);
  const owner = (w.shop as { lighterThing?: string } | undefined)?.lighterThing;
  const lit = w.shop?.lighterLit === true;
  if (way !== "control") {
    // the lit one is left in its hand (Tab); the hand with the unlit one follows the pointer again
    n.tap("switch", 10);
    n.up();
    n.step(5);
    n.down();
    n.step(10);
  }
  const follows: HandSide | null = way === "control" ? litHand : otherHand;
  const litBefore = n.cigarNow()?.lit === true;
  // the pointer goes on the cigar and stays
  const seen = n.point(cigar.p, 40);
  const foot = cigarEndsOf(w, cigar)!.foot;
  const wrists: Vec3[] = [];
  let least = Infinity, litAfter = -1;
  const t0 = w.tick;
  for (let i = 0; i < 120; i++) {
    n.step(1);
    if (follows) { const p = w.hands[follows].wrist.p; wrists.push([p[0], p[1], p[2]]); if (w.hands[follows].holds !== null) least = Math.min(least, dist(n.inHand(follows), foot)); }
    if (litAfter < 0 && n.cigarNow()?.lit === true) litAfter = w.tick - t0;
  }
  return { litBefore, w, stock, bought: bought!, cigar, litHand, otherHand, follows, owner, lit, seen, wrists, least, litAfter, holds: { left: w.hands.left.holds, right: w.hands.right.holds } };
};

describe("two lighters at once by the mouse: only the lit one is brought to the cigar", () => {
  it("OPPOSITE: the lit lighter in the other hand, the unlit one follows the pointer onto the cigar: carried as if none were lit", () => {
    const a = scene("opposite"), b = scene("twin");
    expect(a.seen && b.seen, "the cigar is in the picture").toBe(true);
    expect(a.lit, "T lit the lighter").toBe(true);
    expect(b.lit, "the twin: no lighter is lit").toBe(false);
    expect(a.otherHand, "the bought lighter is in the other hand").not.toBeNull();
    expect(a.otherHand, "not the hand that holds the lit one").not.toBe(a.litHand);
    expect(a.holds[a.litHand!], "the lit lighter is still in its hand").toBe(a.stock.id);
    expect(a.holds[a.otherHand!], "the unlit lighter is in the hand that follows the pointer").toBe(a.bought.id);
    expect(b.holds[b.otherHand!], "the twin: the same lighter in the same hand").toBe(b.bought.id);
    let off = 0, offTick = -1;
    for (let i = 0; i < a.wrists.length; i++) { const d = dist(a.wrists[i]!, b.wrists[i]!); if (d > off) { off = d; offTick = i; } }
    console.log(`two lighters, OPPOSITE, MEASURED: the shop names ${a.owner ?? "no lighter"} (the stock lighter ${a.stock.id}, in the ${a.litHand} hand, lit ${a.lit}); the unlit ${a.bought.id} in the ${a.otherHand} hand: at its nearest ${(a.least * 1000).toFixed(1)} mm from the cigar's foot (the twin with no lighter lit: ${(b.least * 1000).toFixed(1)} mm; the meeting's ${MEET.flameM * 1000} mm, the shop's bar ${CIGAR.flameReachM * 1000}); its wrist at most ${(off * 1000).toFixed(1)} mm from the twin's (tick ${offTick} of 120); the cigar lit ${a.litAfter > 0 ? `${a.litAfter} ticks on` : "never"}`);
    expect(a.owner, "the shop names the lighter T lit").toBe(a.stock.id);
    expect(off * 1000, "the unlit lighter's wrist from the twin's, mm, over 120 ticks").toBeLessThan(0.001);
    expect(a.litBefore, "the cigar is not lit before the pointer comes on it").toBe(false);
    expect(a.litAfter, "the cigar is not lit by an unlit lighter").toBe(-1);
  }, 480_000);

  it("CONTROL: the lit lighter follows the pointer, the other lies farther away: brought to the foot, the cigar lit", () => {
    const c = scene("control");
    expect(c.seen, "the cigar is in the picture").toBe(true);
    expect(c.lit, "T lit the lighter").toBe(true);
    const far = dist(c.bought.p, c.cigar.p), near = dist(c.w.hands[c.litHand!].wrist.p, c.cigar.p);
    console.log(`two lighters, CONTROL, MEASURED: the shop names ${c.owner ?? "no lighter"} (the stock lighter ${c.stock.id}, in the ${c.litHand} hand); at its nearest ${(c.least * 1000).toFixed(1)} mm from the cigar's foot; the cigar lit ${c.litAfter > 0 ? `${c.litAfter} ticks on` : "never"}; the bought ${c.bought.id} lies ${c.bought.where} ${(far * 1000).toFixed(0)} mm from the cigar (the hand ${(near * 1000).toFixed(0)} mm)`);
    expect(c.owner, "the shop names the lighter T lit").toBe(c.stock.id);
    expect(c.litBefore, "the cigar is not lit before the pointer comes on it").toBe(false);
    expect(c.bought.where, "the bought lighter lies on the table").toBe("table");
    expect(c.bought.heldBy, "in no hand").toBeNull();
    expect(far, "the bought lighter is farther from the cigar than the hand").toBeGreaterThan(near);
    expect(c.least, "the lit lighter is brought to the foot").toBeLessThanOrEqual(CIGAR.flameReachM);
    expect(c.litAfter, "the shop lit the cigar within 120 ticks").toBeGreaterThan(0);
  }, 480_000);
});
