// A BEER OUT OF THE CASE AND ITS CAP OFF BY THE MOUSE ALONE (the lead's B8645: "fix missing playable desktop
// interactions"; B8665: "the real mouse ... bottle opener ... check both initial and after returning"). Only pointer
// moves, the button and the keys of src/hands/mouse-keys.json are given, and he looks by dragging on empty space.
// Tab, a lean (E) and a press on the open top of the case: the hand closes there as it carries a standing beer, the
// table makes a sealed beer in it (src/scenes/table/beer.ts) and the close window gives it (src/hands/sources/mouse.ts,
// BEER_OUT). It is stood on the felt. The opener is taken off the crate, the pointer goes on the beer and the opener
// is held at its cap (MEET): the table pops the cap. The opener is laid and taken again; a second beer is taken.
// Without the lean the case is past the arm and the press does nothing.
// MEASURED before this: a press on the case's top took the case or nothing, no sealed beer came to a mouse hand, and
// the opener carried to a standing beer was kept out of it (0.054 m from a lying one, no pop).
// Bars by ticks and by what the table wrote; metres are printed as measures.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { dist, rot } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { BEER_OUT, MEET, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { BEER, capPointOf } from "../src/scenes/table/beer";
import { kindOf } from "../src/scenes/table/kinds";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const APART_M = 0.2;
const STEP_M = 0.055;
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
  night.setSource(mouse);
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

describe("a beer out of the case and its cap off by the mouse alone", () => {
  it("the beer the hand closes on is the table's bottle, and the opener's place is inside the table's bar", () => {
    const size = kindOf("beer_bottle").size;
    expect(BEER_OUT.radiusM).toBe(size[0] / 2);
    expect(BEER_OUT.halfM).toBe(size[1] / 2);
    expect(BEER_OUT.midOverM).toBeLessThan(BEER.overM);
    expect(MEET.capM).toBeLessThan(BEER.openerReachM);
  });

  it("no lean: nothing; leaning, a press on the case's open top takes a sealed beer standing in the hand; stood on the felt; the opener at its cap pops it; the opener laid and taken again; a second beer", () => {
    const n = played();
    const w = n.world;
    const crate = n.kinds("beer_case")[0]!;
    const opener = n.kinds("bottle_opener")[0]!;
    const feltY = tablePort.layout(w).feltY;
    const cues = (): string[] => w.things.happened.filter((h) => h.what === "activity").map((h) => String((h as { cue?: string }).cue));
    const heard: string[] = [];
    const step = (k: number) => {
      for (let i = 0; i < k; i++) {
        n.step(1);
        heard.push(...cues());
      }
    };
    expect(n.kinds("beer_bottle").length, "no beer before the press").toBe(0);

    // 1. the left hand (Tab); the pointer on the beers in the near half of the open top; a lean; the press, held
    n.tap("switch", 10);
    const half = tablePort.shape(w, crate.id)!.halfHeight;
    const toSeat = Math.hypot(seatHead[0] - crate.p[0], seatHead[2] - crate.p[2]);
    const top: Vec3 = [crate.p[0] + ((seatHead[0] - crate.p[0]) / toSeat) * 0.07, crate.p[1] + half, crate.p[2] + ((seatHead[2] - crate.p[2]) / toSeat) * 0.07];
    n.see(top);
    expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
    step(10);
    // NOT LEANING: the case is past the arm of the seated shoulder; the press does nothing (no beer, no case in a hand)
    const crateAt: Vec3 = [crate.p[0], crate.p[1], crate.p[2]];
    n.down();
    step(120);
    n.up();
    step(30);
    expect(n.kinds("beer_bottle").length, "no beer without the lean").toBe(0);
    expect(w.hands.left.holds ?? w.hands.right.holds, "nothing in a hand without the lean").toBeNull();
    expect(dist(crate.p, crateAt), "the case has not moved").toBeLessThan(1e-6);
    /** Leaning (E) with the pointer on the beers, the press held: the hand a new beer is in, and the ticks from the press. */
    const outOfCase = (): { hand: HandSide | null; ticks: number; beer: Thing | undefined } => {
      const had = new Set(n.kinds("beer_bottle").map((t) => t.id));
      n.see(top);
      expect(n.point(top, 24), "the case's top is in the picture").toBe(true);
      step(10);
      n.key("lean", true);
      step(60);
      n.point(top, 10);
      step(5);
      const from = w.tick;
      n.down();
      let got: HandSide | null = null;
      for (let i = 0; i < 240 && got === null; i++) {
        step(1);
        for (const sd of SIDES) if (w.hands[sd].holds !== null && !had.has(w.hands[sd].holds!) && w.things.list.find((t) => t.id === w.hands[sd].holds)?.kind === "beer_bottle") got = sd;
      }
      return { hand: got, ticks: w.tick - from, beer: n.kinds("beer_bottle").find((t) => !had.has(t.id)) };
    };
    const first = outOfCase();
    const hand = first.hand;
    expect(hand, "a beer is in his hand within 240 ticks of the press").toBe("left");
    const tookTicks = first.ticks;
    const beer = first.beer!;
    expect(beer.data.sealed, "its cap is on").toBe(true);
    expect(heard, "the table said the take").toContain("beer.take");
    expect(w.hands.right.holds ?? null, "the case is in no hand").toBeNull();
    step(40);
    const upHeld = rot(moreOf(w)[hand!].thing!.q, [0, 1, 0])[1];
    expect(upHeld, "it stands in the hand").toBeGreaterThan(0.99);
    expect(gripFor(hand!, tablePort.shape(w, beer.id)!).core, "held in the beer bottle's own grip").toBe("beer bottle");

    // 2. sat back; carried over the felt and stood there
    n.key("lean", false);
    step(60);
    n.bring([-0.15, feltY, 0.38]);
    n.up();
    step(120);
    expect(beer.where, "the beer is on the table").toBe("table");
    expect(rot(beer.q, [0, 1, 0])[1], "it stands").toBeGreaterThan(0.99);
    expect(beer.data.sealed, "still sealed").toBe(true);

    // 3. the opener off the crate (a lean), sat back, the pointer on the beer: the cap is popped
    const opHand = n.take(opener);
    expect(opHand, "the opener is in a hand").not.toBeNull();
    expect(gripFor(opHand!, tablePort.shape(w, opener.id)!).core, "held in the opener's own grip").toBe("bottle opener");
    n.key("lean", false);
    step(60);
    if (!n.point(beer.p, 40)) {
      // (left where it is by Tab, looked to, followed again)
      n.tap("switch", 10);
      n.up();
      step(20);
      n.see(beer.p);
      n.tap("switch", 10);
      n.down();
      step(10);
      expect(n.point(beer.p, 40), "the beer is in the picture").toBe(true);
    }
    const tP = w.tick;
    let popAfter = -1;
    let capLeast = Infinity;
    let armAtCap = NaN;
    for (let i = 0; i < 180 && popAfter < 0; i++) {
      step(1);
      const d = dist(n.inHand(opHand!), capPointOf(beer));
      if (d < capLeast) {
        capLeast = d;
        armAtCap = n.arm(opHand!);
      }
      if (beer.data.sealed !== true) popAfter = w.tick - tP;
    }
    expect(popAfter, "the table popped the cap within 180 ticks of the pointer coming on the beer").toBeGreaterThan(0);
    expect(heard, "the table said the pop").toContain("beer.pop");
    expect(capLeast, "the opener was at the cap").toBeLessThanOrEqual(BEER.openerReachM);
    expect(armAtCap, "its wrist on the arm there").toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(w.hands[opHand!].holds, "the opener is still in the hand").toBe(opener.id);
    expect(beer.where, "the beer still stands on the table").toBe("table");
    expect(rot(beer.q, [0, 1, 0])[1]).toBeGreaterThan(0.99);

    // 4. the opener laid on the felt and taken again from where it was laid
    step(30);
    n.up();
    step(120);
    expect(w.hands.left.holds ?? w.hands.right.holds, "the opener is laid").toBeNull();
    const again = n.take(opener);
    n.key("lean", false);
    expect(again, "the opener is taken again after it was laid").not.toBeNull();

    // 5. the opener laid; A SECOND BEER out of the case the same way, standing in the hand, and stood on the felt
    step(60);
    n.up();
    step(120);
    expect(w.hands.left.holds ?? w.hands.right.holds, "the opener is laid again").toBeNull();
    const second = outOfCase();
    expect(second.hand, "a second beer is in his hand").toBe("left");
    expect(second.beer!.id, "it is another beer").not.toBe(beer.id);
    expect(second.beer!.data.sealed, "its cap is on").toBe(true);
    step(40);
    const upSecond = rot(moreOf(w)[second.hand!].thing!.q, [0, 1, 0])[1];
    expect(upSecond, "the second stands in the hand").toBeGreaterThan(0.99);
    n.key("lean", false);
    step(60);
    n.bring([-0.05, feltY, 0.36]);
    n.up();
    step(120);
    expect(second.beer!.where, "the second beer is on the table").toBe("table");
    expect(rot(second.beer!.q, [0, 1, 0])[1], "it stands").toBeGreaterThan(0.99);
    expect(rot(beer.q, [0, 1, 0])[1], "the first still stands").toBeGreaterThan(0.99);
    expect(n.kinds("beer_bottle").length, "two beers").toBe(2);
    expect(n.read.stepMost, "no wrist steps more than 55 mm in a tick").toBeLessThanOrEqual(STEP_M);

    console.log(
      `beer by the mouse, MEASURED: a sealed beer in the ${hand} hand ${tookTicks} ticks after the press on the case, standing ${upHeld.toFixed(3)} in the hand; cap off ${popAfter} ticks after the pointer came on the beer, the opener (${opHand}) ${(capLeast * 1000).toFixed(1)} mm from the cap at its nearest (the table's bar ${BEER.openerReachM * 1000}), its wrist ${armAtCap.toFixed(3)} m from the shoulder there; the opener taken again by the ${again} hand; a second beer in the ${second.hand} hand ${second.ticks} ticks after its press, standing ${upSecond.toFixed(3)}; over the whole run the largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm, the wrists ${n.read.apartLeast.toFixed(3)} m apart at the least`,
    );
  }, 480_000);
});
