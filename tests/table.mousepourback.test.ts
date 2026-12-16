// THE WAY BACK FROM A POUR BY THE REAL MOUSE (the lead's B8258, Dec 16, 2026: "take the real mouse pour ...
// Measure across glasses, stop afterflow on release without teleporting the bottle or changing unrelated
// input. Cover cards and right-hand grabs as regressions.").
//
// WHAT IS ASKED. T is let go over a glass and the bottle goes on pouring while it stands up; the stream ends
// when its lean is under the lean that holds (the table's flow follows the lean, src/scenes/table/pour.ts).
// MEASURED before this change (real night, seed 2, the whiskey bottle full, let go at 115 degrees, on each of
// the four glasses of the table): 24.7 ml more over 27 ticks, the bottle upright 84 ticks after; then, on the
// tick the lean came to 0, the hand's place fell to the carry's height while the bottle stood over the glass:
// up to 28.1 mm inside the glass's solid for 13 ticks (his own), 21.0 mm (Vince's, Donnie's), 12.3 mm
// (Sal's), and a "glass.clink" on three of the four.
//
// WHAT IT DOES (src/hands/sources/mouse.ts, the tip's step and `carry` only):
//   1. ACROSS THE GLASSES. For his glass and each man's: the bottle taken leaning (E), the pointer on the
//      glass, T held to a fill of 0.7 and let go. After the letting go no more than AFTER_ML goes in, the last
//      of it no later than AFTER_TICKS; the bottle is upright by UP_TICKS; from T down to the end no
//      "glass.clink", no point of the bottle inside the glass's solid, the glass not moved, nothing wet, one
//      row of the pour; the bottle's middle steps no farther than STEP_M on any tick and turns no more than
//      TURN_DEG; it ends in his hand beside the glass, come down, the glass short of full.
//   2. T TAPPED. T down for 2 ticks over a glass: no row, the fill as it was, no clink, the bottle down beside
//      the glass again (the glass is forgotten: the hand is not left up at the pour's height).
//   3. THE MISS. Tipped over bare felt and let go: the felt is wet, and no later than AFTER_TICKS after the
//      letting go the wet stops growing.
//   4. THE POINTER GONE. T held over a man's glass, the pointer taken away across the felt while it pours (the
//      pour goes on), T let go: as 1, and the bottle comes down away from the glass, toward the pointer.
//   5. AT HIS MOUTH, AS BEFORE. His glass, F, T held and let go: on the way back it turns no more than
//      USE.radPerSecond a tick (90 degrees a second), so the faster way back is the pour's only.
//
// WHAT THIS DOES NOT SHOW: anything drawn; a sound; a tracked hand or a controller; a beer bottle (none
// stands on this table); cards and right-hand grabs, which the change does not touch (their own files:
// tests/engine.mousecards, tests/hands.mouse-fanrow, tests/hands.mouse-cards, run beside this one). Ticks and
// rows are asserted; nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import type { Thing, Vec3 } from "../src/core/world";
import { USE } from "../src/hands/poses";
import { tablePort } from "../src/hands/table-port";
import { POUR } from "../src/scenes/table";
import { tiltOf } from "../src/scenes/table/glass";
import { qTurn } from "../src/scenes/table/kinds";
import { hz, mouseNight, type MouseNight } from "./table.mousepour.helpers";

/** After T is let go no more than this goes into the glass, millilitres (MEASURED 8.2; 24.7 before). */
const AFTER_ML = 10;
/** ... and nothing later than this many ticks after it (MEASURED 9; 27 before). */
const AFTER_TICKS = 12;
/** The bottle is upright (under 1 degree) by this many ticks after it (MEASURED 32; 84 before). */
const UP_TICKS = 40;
/** No tick moves the bottle's middle farther than this, metres (the house's bar on a step; MEASURED 30.3 to 32.3 mm). */
const STEP_M = 0.06;
/** No tick turns the bottle more than this, degrees (the way back is 6 a tick; MEASURED 5.9). */
const TURN_DEG = 6.5;
const GLASSES = ["glass.You", "glass.Vince", "glass.Donnie", "glass.Sal"] as const;
const deg = (rad: number) => (rad * 180) / Math.PI;
const flat = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!);

/** How deep the bottle's stand-in (the hands' own: a cylinder) stands inside the glass's, metres; 0 when clear. */
const depthIn = (n: MouseNight, b: Thing, g: Thing): number => {
  const sb = tablePort.shape(n.world, b.id)!;
  const sg = tablePort.shape(n.world, g.id)!;
  let most = 0;
  for (let k = 0; k <= 10; k++) {
    const y = -sb.halfHeight + (k / 10) * 2 * sb.halfHeight;
    for (let a = 0; a < 16; a++) {
      const o = qTurn(b.q, [sb.radius * Math.cos((a * Math.PI) / 8), y, sb.radius * Math.sin((a * Math.PI) / 8)]);
      const p: Vec3 = [b.p[0] + o[0], b.p[1] + o[1], b.p[2] + o[2]];
      const d = Math.min(sg.radius - flat(p, g.p), g.p[1] + sg.halfHeight - p[1], p[1] - (g.p[1] - sg.halfHeight));
      if (d > most) most = d;
    }
  }
  return most;
};

/** The night watched tick by tick from `mark`: what the bottle and the glass did. */
const watch = (n: MouseNight, b: Thing, g: Thing) => {
  let bp = [...b.p];
  let bq = [...b.q];
  const seen = { step: 0, turn: 0, deep: 0, deepTicks: 0 };
  const tick = (): void => {
    n.run(1);
    seen.step = Math.max(seen.step, Math.hypot(b.p[0] - bp[0]!, b.p[1] - bp[1]!, b.p[2] - bp[2]!));
    const dot = Math.abs(b.q[0] * bq[0]! + b.q[1] * bq[1]! + b.q[2] * bq[2]! + b.q[3] * bq[3]!);
    seen.turn = Math.max(seen.turn, deg(2 * Math.acos(Math.min(1, dot))));
    bp = [...b.p];
    bq = [...b.q];
    const d = depthIn(n, b, g);
    if (d > 0.0005) {
      seen.deepTicks += 1;
      seen.deep = Math.max(seen.deep, d);
    }
  };
  return { seen, tick };
};

/** T down until `until` (or `most` ticks), `during` while it is down, T up, `after` ticks: what was seen. */
const pourAndBack = (n: MouseNight, glassId: string, until: () => boolean, during: (tick: () => void) => void = () => {}, after = 160) => {
  const b = n.thing("whiskey_bottle");
  const g = n.thing(glassId);
  const home = [...g.p];
  const mark = n.world.tick;
  const w = watch(n, b, g);
  n.key("tip", true);
  let held = 0;
  while (held < 500 && !until()) {
    w.tick();
    held += 1;
  }
  during(w.tick);
  n.key("tip", false);
  const at = Number(g.data.fill);
  let was = at;
  let last = 0;
  let up = -1;
  for (let i = 1; i <= after; i++) {
    w.tick();
    const now = Number(g.data.fill);
    if (now > was + 1e-12) last = i;
    was = now;
    if (up < 0 && deg(tiltOf(b)) < 1) up = i;
  }
  const rows = n.acts(undefined, mark).filter((r) => r.h.cue !== "glass.clink" && r.h.cue !== "bottle.pickup").map((r) => `${r.h.cue} ${r.h.id} on ${r.h.on}`);
  const rim = g.p[1] + tablePort.shape(n.world, g.id)!.halfHeight;
  const foot = b.p[1] - tablePort.shape(n.world, b.id)!.halfHeight;
  return { held, at, ml: (was - at) * POUR.litres.glass! * 1000, last, up, rows, clinks: n.acts("glass.clink", mark).length, ...w.seen, moved: flat(g.p, home), underRim: rim - foot, off: flat(b.p, g.p), fill: was };
};

const say = (name: string, r: ReturnType<typeof pourAndBack>): string =>
  `MEASURED ${name}: T held ${r.held} ticks, let go at ${r.at.toFixed(3)}; ${r.ml.toFixed(1)} ml more, the last ${r.last} ticks after; upright ${r.up} ticks after; ` +
  `largest step ${(r.step * 1000).toFixed(1)} mm, largest turn ${r.turn.toFixed(1)} deg a tick; in the glass's solid ${(r.deep * 1000).toFixed(1)} mm on ${r.deepTicks} ticks; clinks ${r.clinks}; ` +
  `glass moved ${(r.moved * 1000).toFixed(1)} mm; ends ${(r.off * 1000).toFixed(0)} mm off the glass's middle, its foot ${(r.underRim * 1000).toFixed(0)} mm under the rim; fill ${r.fill.toFixed(3)}; rows ${JSON.stringify(r.rows)}`;

const clean = (r: ReturnType<typeof pourAndBack>): void => {
  expect(r.ml, "ml into the glass after T is let go").toBeLessThanOrEqual(AFTER_ML);
  expect(r.last, "the last tick after T that the glass rose").toBeLessThanOrEqual(AFTER_TICKS);
  expect(r.up, "ticks after T to an upright bottle").toBeGreaterThan(0);
  expect(r.up, "ticks after T to an upright bottle").toBeLessThanOrEqual(UP_TICKS);
  expect(r.clinks, "glass.clink rows from T down to the end").toBe(0);
  expect(r.deepTicks, "ticks with a point of the bottle inside the glass's solid").toBe(0);
  expect(r.moved, "the glass, moved").toBeLessThan(0.0005);
  expect(r.step, "the bottle's largest step in a tick").toBeLessThanOrEqual(STEP_M);
  expect(r.turn, "the bottle's largest turn in a tick").toBeLessThanOrEqual(TURN_DEG);
  expect(r.underRim, "the bottle's foot is under the rim again: the hand came down").toBeGreaterThan(0);
};

describe("the way back from a pour by the real mouse (B8258)", () => {
  for (const id of GLASSES) {
    it(`1. ${id}: T let go at 0.7, the stream ends with the turn back, the bottle comes away over the rim and down beside the glass`, () => {
      const n = mouseNight();
      expect(n.take("whiskey_bottle", true), "the bottle is in his hand").toBe(true);
      const g = n.thing(id);
      n.to(g.p, 24);
      n.run(10);
      const r = pourAndBack(n, id, () => Number(g.data.fill) >= 0.7);
      console.log(say(`1 ${id}`, r));
      clean(r);
      expect(r.rows).toEqual([`${id === "glass.You" ? "pour.own" : "pour.for"} whiskey_bottle on ${id.slice(6)}`]);
      expect(r.fill, "the glass ends short of full").toBeLessThan(0.75);
      expect(n.wets().length, "wet places").toBe(0);
      expect(n.holds(), "still in his hand").toBe("whiskey_bottle");
      const need = tablePort.shape(n.world, id)!.radius + tablePort.shape(n.world, "whiskey_bottle")!.radius;
      expect(r.off, "the bottle's circle is off the glass's").toBeGreaterThanOrEqual(need - 1e-6);

      if (id === "glass.You") {
        // 2. T tapped
        const b = n.thing("whiskey_bottle");
        const fill = Number(g.data.fill);
        const tap = pourAndBack(n, id, () => true, (tick) => { tick(); tick(); }, 120);
        console.log(say("2 tapped", tap));
        expect(tap.rows, "rows of a tap").toEqual([]);
        expect(Number(g.data.fill), "the fill after a tap").toBe(fill);
        expect(tap.clinks).toBe(0);
        expect(tap.deepTicks).toBe(0);
        expect(tap.step).toBeLessThanOrEqual(STEP_M);
        expect(tap.underRim, "the bottle is down beside the glass again").toBeGreaterThan(0);
        // 3. the miss
        const at: Vec3 = [0.02, g.p[1], 0.2];
        expect(n.to(at, 30), "the place is in the picture").toBe(true);
        n.run(40);
        const litres = () => n.wets().reduce((s, w) => s + w.litres, 0);
        const held = n.tip(() => litres() >= 0.02, 400, 0);
        let was = litres();
        const let0 = was;
        let last = 0;
        let up = -1;
        for (let i = 1; i <= 120; i++) {
          n.run(1);
          const now = litres();
          if (now > was + 1e-12) last = i;
          was = now;
          if (up < 0 && deg(tiltOf(b)) < 1) up = i;
        }
        console.log(`MEASURED 3 the miss: T held ${held} ticks, ${(let0 * 1000).toFixed(1)} ml on the felt at the letting go; ${((was - let0) * 1000).toFixed(1)} ml more, the last ${last} ticks after; upright ${up} ticks after; wet places ${n.wets().length}; fill ${Number(g.data.fill).toFixed(3)}`);
        expect(let0, "the felt is wet").toBeGreaterThan(0);
        expect((was - let0) * 1000, "ml on the felt after T").toBeLessThanOrEqual(AFTER_ML);
        expect(last, "the last tick after T that the wet grew").toBeLessThanOrEqual(AFTER_TICKS);
        expect(up).toBeGreaterThan(0);
        expect(up).toBeLessThanOrEqual(UP_TICKS);
        expect(Number(g.data.fill), "his glass, untouched by the miss").toBe(fill);
      }
      if (id === "glass.Vince") {
        // 4. the pointer gone while it pours
        const b = n.thing("whiskey_bottle");
        const before = Number(g.data.fill);
        const to: Vec3 = [-0.12, g.p[1], 0.1];
        let during = 0;
        const gone = pourAndBack(n, id, () => Number(g.data.fill) >= before + 0.04, (tick) => {
          const s = n.mouse.screenOf(to)!;
          const f = Number(g.data.fill);
          for (let i = 1; i <= 15; i++) {
            n.push({ type: "move", x: s[0], y: s[1] });
            tick();
          }
          during = Number(g.data.fill) - f;
        });
        console.log(say("4 the pointer gone", gone) + `; +${(during * POUR.litres.glass! * 1000).toFixed(1)} ml while the pointer was away; the bottle ends ${(flat(b.p, to) * 1000).toFixed(0)} mm from the pointed place`);
        expect(during, "it goes on pouring with the pointer away").toBeGreaterThan(0.03);
        clean(gone);
        expect(gone.rows.filter((x) => x.startsWith("pour.overfill"))).toEqual([]);
        expect(gone.off, "the bottle came away from the glass").toBeGreaterThan(0.15);
        expect(n.holds()).toBe("whiskey_bottle");
      }
    });
  }

  it("5. at his mouth as before: his glass, F, T held and let go, comes back no faster than it went", () => {
    const n = mouseNight();
    expect(n.take("glass.You", false), "his glass is in his hand").toBe(true);
    const g = n.thing("glass.You");
    n.turn();
    const mark = n.world.tick;
    n.tip(() => false, 50, 0);
    const lean = deg(tiltOf(g));
    let q = [...g.q];
    let most = 0;
    let up = -1;
    for (let i = 1; i <= 150; i++) {
      n.run(1);
      const dot = Math.abs(g.q[0] * q[0]! + g.q[1] * q[1]! + g.q[2] * q[2]! + g.q[3] * q[3]!);
      most = Math.max(most, deg(2 * Math.acos(Math.min(1, dot))));
      q = [...g.q];
      if (up < 0 && deg(tiltOf(g)) < 1) up = i;
    }
    const perTick = deg(USE.radPerSecond) / hz;
    console.log(`MEASURED 5 at his mouth: let go leaning ${lean.toFixed(1)} deg; largest turn after ${most.toFixed(2)} deg a tick (the key's ${perTick.toFixed(2)}); upright ${up} ticks after; rows ${JSON.stringify(n.acts(undefined, mark).map((r) => r.h.cue))}`);
    expect(lean, "the glass leans at his mouth").toBeGreaterThan(30);
    expect(most, "the largest turn of the way back at his mouth").toBeLessThanOrEqual(perTick + 0.05);
    expect(up, "ticks to upright at his mouth").toBeGreaterThanOrEqual(Math.floor(lean / perTick) - 2);
    expect(n.holds()).toBe("glass.You");
  });
});
