// THE CARD ON TOP IS THE CARD A PRESS TAKES (the lead's B11602, B11610, B11642 and B11652, Dec 18, 2026): "a player
// must not lose a turn or their own cards to two overlapping after a throw"; "Prefer routing the actual TOP card
// first and keeping the lower one protected until the upper one's removed, unless the actual pressed edge of an
// OWN lower card is visible"; "minimal deterministic inputs, a known top-right miss, center control, upper at left;
// keep the actual rendered geometry, assert winning identity not a scripted fold".
//
// MEASURED before (exact T1 05133cef0, the hands' bound OFF as shipped, seed 7 of the whole game's driver, tick 3729):
// he had slid four cards over his line and they were refused (too many). They lay in two pairs, one card on the
// other, the middles 2.2 and 4.5 mm apart: card.40 on card.22 at his left, card.19 on card.6 at his right. From the
// game's camera the upper card's face is seen whole and 3.8 % / 6.2 % of the lower one's. A press on card.19, where
// the camera shows card.19, 15, 27 and 40 mm from its middle toward the seat, gave the hand card.6, the hidden one,
// 3 of 3: the pointer names the card whose MIDDLE is least far from its line (src/hands/sources/mouse.ts, pointed),
// and asks nowhere which card lies on top. In that hand he kept card.6, card.19 went in the trade and his pair with it.
//
// This file lays those four cards as they lay there (places and turns copied from the run, to the last digit), on the
// real table with the real hands and the mouse, no game and no script of a player: the pointer is glided to a point,
// the button goes down, and the row reads WHICH CARD THE HAND HAS. Nothing is drawn, no headset. Headset: UNKNOWN.
// Rows marked RED are red on 05133cef0 by name (the hand has the lower card); the others are green there and stay.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { Thing, Vec3 } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { BOUND, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { footprintOf, gapBetween, halfOf } from "../src/scenes/table";

type Flat = [number, number];
type Side = "left" | "right";
/** The four cards as they lay at tick 3729 of seed 7 (m; the turn as the table keeps it). */
const LAY: { id: string; p: Vec3; q: [number, number, number, number]; slot: number }[] = [
  { id: "card.22", p: [-0.12141230072865061, 0.74015, 0.0654607998775061], q: [-0.04692882053543883, -2.8735614928242868e-18, 0.9988982359595759, 6.116487636709161e-17], slot: 0 },
  { id: "card.40", p: [-0.1232972997936392, 0.7404499999999999, 0.06662510003504657], q: [-0.04587396227371358, -2.8089700531354883e-18, 0.9989472356362522, 6.116787673195165e-17], slot: 1 },
  { id: "card.6", p: [0.1499576009420038, 0.74015, 0.05233450021483925], q: [-0.19451873413975135, -1.1910837256922073e-17, 0.9808988031742463, 6.006272897974051e-17], slot: 2 },
  { id: "card.19", p: [0.1514328002686206, 0.7404499999999999, 0.04804910006122784], q: [-0.19437412142496172, -1.1901982282007917e-17, 0.9809274697551671, 6.006448430156887e-17], slot: 3 },
];
/** Which lies on which. */
const PAIRS = { right: { upper: "card.19", lower: "card.6" }, left: { upper: "card.40", lower: "card.22" } } as const;
/** The game camera's eye for a seated player (mouse.ts, seatHead). */
const EYE: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const hz = config.clock.tickHz;
const mm = (m: number) => (m * 1000).toFixed(1);
const codeOf = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
const dot2 = (poly: Flat[], x: number, z: number): boolean => gapBetween([[x, z], [x + 1e-7, z], [x, z + 1e-7]], poly) <= 1e-9;

const make = () => {
  expect(BOUND.on, "the hands' bound is off, as shipped").toBe(false);
  const bench = handsBench({ seed: 7, game: false, real: true });
  const world = bench.world;
  const port = bench.table.port;
  world.ui.screen = "seated";
  const mouse = mouseHands(config, port);
  bench.engine.setSource(mouse);
  const tick = () => bench.tick();
  const run = (seconds: number) => { for (let i = 0; i < Math.round(seconds * hz); i++) tick(); };
  run(0.2);
  const four: Thing[] = LAY.map((l) => {
    const t = world.things.list.find((g) => g.id === l.id);
    expect(t, `the table has ${l.id}`).toBeDefined();
    Object.assign(t!, { p: [...l.p], q: [...l.q], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You" });
    Object.assign(t!.data, { rest: 6, on: "felt", faceUp: false, spot: "loose", seat: "You", slot: l.slot, path: false });
    return t!;
  });
  run(0.5);
  const of = (id: string) => four.find((g) => g.id === id)!;
  const topOf = (g: Thing) => g.p[1] + halfOf(g);
  /** Where the line from the eye through a point crosses the plane of a card's top. */
  const crossAt = (g: Thing, pt: Vec3): Flat => { const k = (topOf(g) - EYE[1]) / (pt[1] - EYE[1]); return [EYE[0] + (pt[0] - EYE[0]) * k, EYE[2] + (pt[2] - EYE[2]) * k]; };
  /** The card the camera shows at a point: the highest of the four whose own outline the eye's line to it crosses. */
  const shownAt = (pt: Vec3): string => {
    let best = ""; let y = -Infinity;
    for (const g of four) { const c = crossAt(g, pt); if (dot2(footprintOf(g) as Flat[], c[0], c[1]) && topOf(g) > y) { y = topOf(g); best = g.id; } }
    return best;
  };
  /** How far the pointer's line to a point passes from a card's middle, m. */
  const lineOff = (g: Thing, pt: Vec3): number => {
    const d = [pt[0] - EYE[0], pt[1] - EYE[1], pt[2] - EYE[2]]; const n = Math.hypot(d[0]!, d[1]!, d[2]!);
    const c = [g.p[0] - EYE[0], g.p[1] - EYE[1], g.p[2] - EYE[2]]; const t = (c[0]! * d[0]! + c[1]! * d[1]! + c[2]! * d[2]!) / n;
    return Math.hypot(c[0]! - (d[0]! / n) * t, c[1]! - (d[1]! / n) * t, c[2]! - (d[2]! / n) * t);
  };
  /** The unit along a card's long side that points toward the seat (+z). */
  const longOf = (g: Thing): Flat => {
    const f = footprintOf(g) as Flat[];
    const e1: Flat = [f[1]![0] - f[0]![0], f[1]![1] - f[0]![1]]; const e2: Flat = [f[2]![0] - f[1]![0], f[2]![1] - f[1]![1]];
    const e = Math.hypot(...e1) > Math.hypot(...e2) ? e1 : e2; const n = Math.hypot(...e);
    return e[1] < 0 ? [-e[0] / n, -e[1] / n] : [e[0] / n, e[1] / n];
  };
  /** The point of a card's top `alongM` from its middle along its long side (+ toward the seat, - away). */
  const onFace = (id: string, alongM: number): Vec3 => { const g = of(id); const u = longOf(g); return [g.p[0] + u[0] * alongM, topOf(g), g.p[2] + u[1] * alongM]; };
  /** What the camera sees of a card's face on a 1 mm grid, and the seen point deepest inside what is seen. */
  const seenOf = (id: string): { seen: number; all: number; deepest: Vec3 | null; depthM: number } => {
    const g = of(id); const poly = footprintOf(g) as Flat[]; const over = four.filter((o) => o !== g && topOf(o) > topOf(g) + 1e-6);
    const edge = (x: number, z: number) => { let d = Infinity; for (let i = 0; i < poly.length; i++) { const a = poly[i]!; const b = poly[(i + 1) % poly.length]!; d = Math.min(d, Math.abs((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1])); } return d; };
    const xs = poly.map((c) => c[0]); const zs = poly.map((c) => c[1]);
    let seen = 0; let all = 0; let deepest: Vec3 | null = null; let depthM = -1;
    for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.001) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 0.001) {
      if (!dot2(poly, x, z)) continue;
      all++;
      const pt: Vec3 = [x, topOf(g), z];
      if (shownAt(pt) !== id) continue;
      seen++;
      const d = Math.min(edge(x, z), ...over.map((o) => { const c = crossAt(o, pt); return gapBetween([[c[0], c[1]], [c[0] + 1e-7, c[1]], [c[0], c[1] + 1e-7]], footprintOf(o) as Flat[]); }));
      if (d > depthM) { depthM = d; deepest = pt; }
    }
    return { seen, all, deepest, depthM };
  };
  let x = 0; let y = -0.2;
  const push = (event: Parameters<typeof mouse.push>[1]) => mouse.push(world.tick, event);
  const to = (at: Vec3, seconds: number) => {
    const steps = Math.max(1, Math.round(seconds * hz)); const x0 = x; const y0 = y;
    for (let i = 1; i <= steps; i++) {
      const s = mouse.screenOf(at);
      if (s) { const u = i / steps; const e = u * u * (3 - 2 * u); x = x0 + (s[0] - x0) * e; y = y0 + (s[1] - y0) * e; push({ type: "move", x, y }); }
      tick();
    }
  };
  /** The pointer glides to the point, rests a quarter second, the button goes down; up to 5 s for a hand to have a thing. */
  const press = (pt: Vec3, hand: Side, die?: Thing) => {
    if (mouse.active() !== hand) { push({ type: "key", code: codeOf("switch"), down: true }); run(0.05); push({ type: "key", code: codeOf("switch"), down: false }); tick(); }
    expect(mouse.active(), "the hand the mouse moves").toBe(hand);
    const was = new Map(four.map((g) => [g.id, [g.p[0], g.p[1], g.p[2]] as Vec3]));
    const showed = shownAt(pt);
    const offs = four.map((g) => `${g.id} ${mm(lineOff(g, pt))}`).join(", ");
    to(pt, 0.4);
    run(0.25);
    // Neither wrist can reach a die that far across the table without
    // leaning. Use the player's E key, then aim again from the new eye.
    if (die) {
      push({ type: "key", code: codeOf("lean"), down: true });
      run(1);
      to(pt, 0.3);
      run(0.15);
      to(pt, 0.1);
      run(0.15);
      expect(die.heldBy).toBeNull();
      expect(die.asleep).toBe(true);
      expect(Math.hypot(die.p[0] - pt[0], die.p[1] - pt[1], die.p[2] - pt[2]), "die stays over the card").toBeLessThan(1e-6);
      const screen = mouse.screenOf(die.p);
      expect(screen, "die is in front of the leaned eye").not.toBeNull();
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(1);
      expect(Math.hypot(x - screen![0], y - screen![1]), "pointer through the die, not its pickup margin").toBeLessThan(1e-4);
    }
    const t0 = world.tick;
    push({ type: "down" });
    tick();
    const has = () => world.hands.left.holds ?? world.hands.right.holds;
    for (let i = 0; i < 300 && has() === null; i++) tick();
    const got = has();
    const by = world.hands.left.holds !== null ? "left" : world.hands.right.holds !== null ? "right" : "no";
    const moved = (id: string) => { const g = of(id); const w0 = was.get(id)!; return { alongM: Math.hypot(g.p[0] - w0[0], g.p[2] - w0[2]), upM: Math.abs(g.p[1] - w0[1]) }; };
    if (got !== null) {
      expect(by, "the active hand makes the pickup").toBe(hand);
      for (const g of four) {
        if (g.id !== got)
          expect(moved(g.id).alongM, `lifting ${got} must not shove ${g.id} sideways`).toBeLessThanOrEqual(0.001);
      }
    }
    const line = `pressed (${pt.map(mm)}) t${t0}, mouse on the ${hand} hand: the camera shows ${showed} there; the pointer's line passes ${offs} mm from the middles; ${got === null ? `after ${world.tick - t0} ticks no hand has anything` : `after ${world.tick - t0} ticks the ${by} hand has ${got}`}; moved along the felt, mm: ${four.filter((g) => g.id !== got).map((g) => `${g.id} ${moved(g.id).alongM * 1000 < 0.005 ? "0" : (moved(g.id).alongM * 1000).toFixed(2)}`).join(", ")}`;
    return { got, showed, moved, line };
  };
  return { world, four, of, shownAt, onFace, seenOf, press, topOf };
};

const HANDS: Side[] = ["right", "left"];

describe("two of his cards lie one on the other past his line (seed 7, tick 3729): the card on top is the card a press takes", () => {
  it("the four lie as they lay in the hand, asleep and unmoved, and the camera sees the upper card whole and a strip of the lower", () => {
    const m = make();
    for (const l of LAY) {
      const g = m.of(l.id);
      expect(Math.hypot(g.p[0] - l.p[0], g.p[1] - l.p[1], g.p[2] - l.p[2]), `${l.id} moved while it lay`).toBeLessThan(1e-6);
      expect(g.asleep && g.heldBy === null && g.where === "table").toBe(true);
    }
    for (const pair of Object.values(PAIRS)) {
      const up = m.of(pair.upper); const low = m.of(pair.lower);
      expect(m.topOf(up)).toBeGreaterThan(m.topOf(low));
      expect(gapBetween(footprintOf(up) as Flat[], footprintOf(low) as Flat[])).toBe(0);
      const su = m.seenOf(pair.upper); const sl = m.seenOf(pair.lower);
      console.log(`GEOMETRY ${pair.upper} (${up.p.map(mm)}) lies on ${pair.lower} (${low.p.map(mm)}), middles ${mm(Math.hypot(up.p[0] - low.p[0], up.p[2] - low.p[2]))} mm apart; from the eye (${EYE.map(mm)}) ${su.seen} of ${su.all} points of ${pair.upper}'s face are seen and ${sl.seen} of ${sl.all} of ${pair.lower}'s (${((100 * sl.seen) / sl.all).toFixed(1)} %), its deepest seen point (${sl.deepest?.map(mm)}) ${mm(sl.depthM)} mm inside what is seen`);
      expect(su.seen).toBe(su.all);
      expect(sl.seen / sl.all).toBeLessThan(0.1);
      expect(sl.seen).toBeGreaterThan(0);
    }
  });

  // ---- the pair at his right: card.19 on card.6 ----
  for (const hand of HANDS) {
    for (const along of [15, 27, 40]) {
      it(`RED on 05133cef0: card.19 pressed ${along} mm from its middle toward the seat, where the camera shows card.19, is the card the ${hand} hand has`, () => {
        const m = make();
        const pt = m.onFace("card.19", along / 1000);
        const r = m.press(pt, hand);
        console.log(`PRESS ${r.line}`);
        expect(r.showed, "the camera shows the upper card at the point pressed").toBe("card.19");
        expect(r.got, r.line).toBe("card.19");
        expect(r.moved("card.6").upM * 1000, "the card under it is not lifted").toBeLessThanOrEqual(1);
      });
    }
    it(`control: card.19 pressed on its own middle is the card the ${hand} hand has`, () => {
      const m = make();
      const r = m.press(m.onFace("card.19", 0), hand);
      console.log(`PRESS ${r.line}`);
      expect(r.showed).toBe("card.19");
      expect(r.got, r.line).toBe("card.19");
      expect(r.moved("card.6").upM * 1000, "the card under it is not lifted").toBeLessThanOrEqual(1);
    });
  }

  // ---- the pair at his left: card.40 on card.22 ----
  for (const hand of HANDS) {
    for (const along of [-15, -27, -40]) {
      it(`RED on 05133cef0: card.40 pressed ${-along} mm from its middle away from the seat, where the camera shows card.40, is the card the ${hand} hand has`, () => {
        const m = make();
        const r = m.press(m.onFace("card.40", along / 1000), hand);
        console.log(`PRESS ${r.line}`);
        expect(r.showed, "the camera shows the upper card at the point pressed").toBe("card.40");
        expect(r.got, r.line).toBe("card.40");
        expect(r.moved("card.22").upM * 1000, "the card under it is not lifted").toBeLessThanOrEqual(1);
      });
    }
    for (const along of [0, 27]) {
      it(`control: card.40 pressed ${along === 0 ? "on its own middle" : `${along} mm from its middle toward the seat`} is the card the ${hand} hand has`, () => {
        const m = make();
        const r = m.press(m.onFace("card.40", along / 1000), hand);
        console.log(`PRESS ${r.line}`);
        expect(r.showed).toBe("card.40");
        expect(r.got, r.line).toBe("card.40");
      });
    }
  }

  // The ray to card.6 misses the cube of dice.1 but is within its 25 mm
  // pickup circle. An empty hand used to count as a pass on that edge.
  for (const hand of HANDS) {
    it(`a die resting over the card still takes the ${hand} press on its visible face`, () => {
      const m = make();
      const die = m.world.things.list.find(g => g.kind === "die")!;
      const card = m.of("card.19");
      const at: Vec3 = [card.p[0], m.topOf(card) + halfOf(die), card.p[2]];
      Object.assign(die, { p: [...at], q: [0, 0, 0, 1], asleep: true, where: "table" });
      expect(m.shownAt(at), "the same ray continues through the card behind it").toBe(card.id);
      const r = m.press(at, hand, die);
      console.log(`DIE ${r.line}`);
      expect(r.got, r.line).toBe(die.id);
    });
    for (const pair of Object.values(PAIRS)) {
      it(`pressing the exposed strip of ${pair.lower} with the ${hand} hand takes that card, not ${pair.upper}`, () => {
        const m = make();
        const s = m.seenOf(pair.lower);
        expect(s.deepest).not.toBeNull();
        const r = m.press(s.deepest!, hand);
        console.log(`STRIP ${pair.lower}: ${s.seen} of ${s.all} points seen, the point ${mm(s.depthM)} mm inside what is seen; ${r.line}`);
        expect(r.showed, "the camera shows the lower card at the point pressed").toBe(pair.lower);
        expect(r.got, r.line).toBe(pair.lower);
        expect(r.moved(pair.upper).alongM, "the card on top stays in place").toBeLessThanOrEqual(0.001);
      });
    }
  }
});
