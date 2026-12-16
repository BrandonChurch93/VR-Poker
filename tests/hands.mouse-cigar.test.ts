// THE CIGAR BY THE MOUSE ALONE (the lead's B8645: "fix missing playable desktop interactions"; B8665: "the real
// mouse cigar"). Only pointer moves, the button and the keys of src/hands/mouse-keys.json are given, and he looks by
// dragging on empty space. A press on the open box takes a cigar out of it (src/hands/sources/mouse.ts, CIGAR_OUT);
// it is laid on the felt; the cutter is taken, the pointer goes on the cigar and T closes the finger (MEET): the shop
// cuts it (src/shop/cigar.ts, CUT). The lighter is taken and lit by T, the pointer on the cigar: the shop lights it.
// The cigar is taken and F turns it to him: the shop writes the draw. MEASURED before this: the press on the box did
// nothing, T did not close the finger on the cutter, and no cigar was made, cut or lit by the mouse.
// Bars by ticks and by what the shop wrote; metres are printed as measures.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Thing, Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { dist } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { MEET, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { CIGAR, cigarEndsOf } from "../src/shop/cigar";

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

describe("the cigar by the mouse alone: out of the box, cut, lit and drawn", () => {
  it("the meeting's end is the shop's own end of the cigar", () => {
    expect(MEET.endM).toBe(Math.abs(CIGAR.mouth[2]));
    expect(MEET.endM).toBe(Math.abs(CIGAR.foot[2]));
    expect(MEET.cutM).toBeLessThan(CIGAR.cutReachM);
    expect(MEET.flameM).toBeLessThan(CIGAR.flameReachM);
  });

  it("a press on the box takes one out; the cutter and T cut it; the lit lighter lights it; F and he draws", () => {
    const n = played();
    const w = n.world;
    const box = n.kinds("cigar_box")[0]!;
    const cutter = n.kinds("cigar_cutter")[0]!;
    expect(n.kinds("cigar").length, "no cigar before the press").toBe(0);

    // 1. the cutter is brought to the middle of his side of the felt and laid
    expect(n.take(cutter), "the cutter is in a hand").not.toBeNull();
    n.key("lean", false);
    n.bring([0, tablePort.layout(w).feltY, 0.4]);
    n.up();
    n.step(90);
    expect(w.hands.left.holds ?? w.hands.right.holds, "the cutter is laid").toBeNull();

    // 2. the cigar: a press on the top of the box, held; carried to the felt and laid
    const top: Vec3 = [box.p[0], box.p[1] + 0.025, box.p[2]];
    n.see(top);
    expect(n.point(top, 24), "the box is in the picture").toBe(true);
    n.step(10);
    const t0 = w.tick;
    n.down();
    let hand: HandSide | null = null;
    for (let i = 0; i < 300 && hand === null; i++) {
      n.step(1);
      const id = w.hands.right.holds ?? w.hands.left.holds;
      if (id !== null && w.things.list.find((t) => t.id === id)?.kind === "cigar") hand = w.hands.right.holds === id ? "right" : "left";
    }
    expect(hand, "a cigar is in his hand within 300 ticks of the press").not.toBeNull();
    const tookTicks = w.tick - t0;
    const cigar = n.kinds("cigar")[0]!;
    expect(typeof cigar.data?.made, "it is the one the table made out of the box").toBe("string");
    n.step(40);
    expect(gripFor(hand!, tablePort.shape(w, cigar.id)!).core, "held in the cigar's own grip").toBe("cigar");
    n.bring([0.2, tablePort.layout(w).feltY, 0.35]);
    n.up();
    n.step(90);
    expect(cigar.where, "the cigar lies on the table").toBe("table");
    expect(n.cigarNow()?.cut, "not cut yet").toBe(false);

    // 3. the cutter: taken; T with the pointer off the cigar cuts nothing; the pointer on the cigar and T cuts it
    const cutHand = n.take(cutter);
    expect(cutHand, "the cutter is in a hand again").not.toBeNull();
    n.tap("tip", 40);
    expect(n.cigarNow()?.cut, "T away from the cigar cuts nothing").toBe(false);
    n.see(cigar.p);
    expect(n.point(cigar.p, 40), "the cigar is in the picture").toBe(true);
    n.step(60);
    const ends = cigarEndsOf(w, cigar)!;
    const cutApart = dist(n.inHand(cutHand!), ends.mouth);
    const cutArm = n.arm(cutHand!);
    const cutWrists = dist(w.hands.left.wrist.p, w.hands.right.wrist.p);
    expect(cutApart, "the cutter is at the mouth end before T").toBeLessThanOrEqual(CIGAR.cutReachM);
    expect(cutArm, "its wrist is on the arm").toBeLessThanOrEqual(ARM_M + 1e-6);
    expect(cutWrists, "the wrists are apart").toBeGreaterThanOrEqual(APART_M - 1e-6);
    const tT = w.tick;
    n.key("tip", true);
    let cutAfter = -1;
    for (let i = 0; i < 60 && cutAfter < 0; i++) {
      n.step(1);
      if (n.cigarNow()?.cut === true) cutAfter = w.tick - tT;
    }
    n.key("tip", false);
    n.step(30);
    expect(cutAfter, "the shop cut it within 60 ticks of T").toBeGreaterThan(0);
    expect(w.hands[cutHand!].holds, "the cutter is still in the hand").toBe(cutter.id);

    // 4. the lighter: the cutter laid, the lighter taken and lit by T, the pointer on the cigar
    n.key("lean", false);
    n.up();
    n.step(90);
    const lighter = n.kinds("lighter").filter((t) => t.where === "table").sort((a, b) => dist(a.p, seatHead) - dist(b.p, seatHead))[0]!;
    const litHand = n.take(lighter);
    expect(litHand, "the lighter is in a hand").not.toBeNull();
    n.tap("tip", 40);
    expect(w.shop?.lighterLit, "T lit the lighter").toBe(true);
    expect(n.cigarNow()?.lit, "not lit before the flame is at its foot").toBe(false);
    n.see(cigar.p);
    expect(n.point(cigar.p, 40), "the cigar is in the picture").toBe(true);
    let litAfter = -1;
    const tL = w.tick;
    let litApart = NaN;
    let litArm = NaN;
    for (let i = 0; i < 120 && litAfter < 0; i++) {
      n.step(1);
      if (n.cigarNow()?.lit === true) {
        litAfter = w.tick - tL;
        litApart = dist(n.inHand(litHand!), cigarEndsOf(w, cigar)!.foot);
        litArm = n.arm(litHand!);
      }
    }
    expect(litAfter, "the shop lit it within 120 ticks of the pointer coming on it").toBeGreaterThan(0);
    expect(litApart, "the flame is at its foot").toBeLessThanOrEqual(CIGAR.flameReachM);
    n.step(60);

    // 5. the lighter laid, the cigar taken, F: to his mouth
    n.key("lean", false);
    n.up();
    n.step(90);
    const smokes = n.take(cigar);
    expect(smokes, "the cigar is in a hand").not.toBeNull();
    n.key("lean", false);
    expect(n.cigarNow()?.drawTick, "no draw before F").toBeNull();
    const tF = w.tick;
    n.tap("turn", 0);
    let drawAfter = -1;
    for (let i = 0; i < 180 && drawAfter < 0; i++) {
      n.step(1);
      if (n.cigarNow()?.drawTick != null) drawAfter = w.tick - tF;
    }
    expect(drawAfter, "the shop wrote the draw within 180 ticks of F").toBeGreaterThan(0);
    expect(w.hands[smokes!].holds, "the cigar is still in his hand").toBe(cigar.id);
    expect(n.read.stepMost, "no wrist steps more than 55 mm in a tick").toBeLessThanOrEqual(STEP_M);

    console.log(
      `cigar by the mouse, MEASURED: in the ${hand} hand ${tookTicks} ticks after the press on the box; cut ${cutAfter} ticks after T, the cutter (${cutHand}) ${(cutApart * 1000).toFixed(1)} mm from the mouth end (the shop's bar ${CIGAR.cutReachM * 1000}), its wrist ${cutArm.toFixed(3)} m from the leaned shoulder, the wrists ${cutWrists.toFixed(3)} m apart; lit ${litAfter} ticks after the pointer came on it, the lighter (${litHand}) ${(litApart * 1000).toFixed(1)} mm from the foot (bar ${CIGAR.flameReachM * 1000}), its wrist ${litArm.toFixed(3)} m out; drawn ${drawAfter} ticks after F (${smokes}); over the whole run the largest wrist step ${(n.read.stepMost * 1000).toFixed(1)} mm, the wrists ${n.read.apartLeast.toFixed(3)} m apart at the least`,
    );
  }, 480_000);
});
