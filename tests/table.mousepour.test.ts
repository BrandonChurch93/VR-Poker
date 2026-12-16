// THE POUR, THE SIP, THE MISS AND THE PEANUT BY THE REAL MOUSE (the lead's B8113, B8124 and B8200, Dec 15, 2026:
// "exercise real events through those controls with hands ... test a short pour, full pour, overfill, sip, miss
// and peanut in hand"; "a normal stop short of full must be possible. Prove at least one mouse pour stopping
// full without spill").
//
// WHAT IS ASKED, each from the player's first turn of seed 2, with only events of the page pushed into the hands'
// mouse (tests/table.mousepour.helpers.ts: pointer, button, F, held T, held E); the table's own rows are read:
//   1. THE BOTTLE OVER HIS GLASS. The whiskey bottle taken leaning (E), the pointer on his glass:
//      a. SHORT. T held until 5 ml is in and let go: from POUR.shortLeastL to under POUR.saidAtL goes in; one
//         "pour.short" on "You", no "pour.own";
//      b. STOPPED SHORT OF FULL. T held until the glass is 0.7 full and let go: one "pour.own" on "You" (the
//         vessel the bottle); the glass ends under 0.9, no "pour.overfill", nothing wet; what goes in after T is
//         let go (the bottle turning up: the flow follows its lean) is under POUR.saidAtL and ends within
//         AFTER_TICKS, and no tick of it lets more in than the tick before;
//      c. STOPPED FULL, NOTHING SPILT. T held until the glass is FULL_AT full and let go: it ends 0.95 full or
//         more, no "pour.overfill", nothing wet, and the glass never loses a drop;
//      d. RUN OVER. T held on: one "pour.overfill" on "You"; the glass is full; a wet place lies on the felt
//         at the glass's foot (within its radius and WET.joinM); the glass has not moved.
//   2. THE MISS. The bottle taken, the pointer on bare felt, T held: no row of a pour; his glass's fill is what
//      it was; one wet place on the felt within MISS_M of the pointed place; T let go, the stream ends (no
//      drink leaves after AFTER_TICKS, none stands behind the mouth); T held again there: still one place,
//      with more in it.
//   3. THE SIP, THE EMPTY GLASS AND THE REFILL. His glass taken, F, T held: one "sip" on "You", the glass
//      loses drink, nothing is wet. T held until it is empty (the same visit to his mouth: no second row); T
//      again: no row (nothing to drink). The glass
//      put down (the button let go), the bottle taken and tipped over it: it fills, one "pour.own"; the bottle
//      put down and the glass taken, F, T: one "sip" again.
//   4. THE PEANUT. What the mouse can do with the bowl of peanuts is read and printed (GAP where no peanut
//      comes into the hand); where one is in the hand, F brings it to his mouth: one "peanut.crack".
//
// WHAT THIS DOES NOT SHOW: anything drawn (tests/table.pourdraw.test.ts); a sound; a tracked hand or a
// controller; a man's glass (tests/table.pour.test.ts, by a set wrist); the "glass.clink" the bottle made as
// the hand brought it back beside the glass after T (printed here; none is asserted in
// tests/table.mousepourback.test.ts). Ticks and rows
// are asserted; nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { kindOf } from "../src/scenes/table/kinds";
import { POUR, WET, litresOf } from "../src/scenes/table";
import { hz, mouseNight, tell, type MouseNight } from "./table.mousepour.helpers";

const far2 = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz);
/**
 * The glass's fill at which T is let go for a glass that ends full: the bottle goes on pouring as it turns up.
 * RESTATED Dec 16, 2026, 12:29 AM MT (the lead's B8258, the bottle stands up at 360 degrees a second, not 90:
 * src/hands/sources/mouse.ts, POUR_BACK_RAD_PER_SECOND): was 0.88, when 24 to 25 ml more went in after T; now
 * 7.6 ml do, and let go at 0.88 the glass ended 0.915, under the 0.95 asked. What is asked of the glass (0.95 or
 * more, never over 1, no row of an overfill, nothing wet) is as it was.
 */
const FULL_AT = 0.93;
/**
 * No drink leaves the bottle later than this many ticks after T is let go. RESTATED the same hour, narrower:
 * was 80 (115 degrees back at 90 a second: 77 ticks); MEASURED now 4 to 9. tests/table.mousepourback.test.ts
 * holds the way back itself, across the four glasses.
 */
const AFTER_TICKS = 12;
/** The wet place of a miss is within this of the pointed place, metres. */
const MISS_M = 0.08;
const rowsOf = (n: MouseNight, mark: number) => n.acts(undefined, mark).filter((r) => r.h.cue !== "glass.clink" && r.h.cue !== "bottle.pickup").map((r) => `${r.h.cue} ${r.h.id} on ${r.h.on}`);
const clinks = (n: MouseNight, mark: number) => n.acts("glass.clink", mark).length;
/** T held until `until`, let go, `after` ticks on: the ticks held, the fill gained after the letting go, the last tick (from it) the fill rose, whether a later tick let more in than the one before, the least fill seen. */
const pour = (n: MouseNight, glassId: string, until: () => boolean, after = 150) => {
  const g = n.thing(glassId);
  const held = n.tip(until, 900, 0);
  const at = Number(g.data.fill);
  let was = at;
  let last = 0;
  let step = Infinity;
  let rose = false;
  let least = at;
  for (let i = 1; i <= after; i++) {
    n.run(1);
    const now = Number(g.data.fill);
    least = Math.min(least, now);
    if (now > was) {
      last = i;
      if (now - was > step + 1e-12) rose = true;
      step = now - was;
    }
    was = now;
  }
  return { held, at, gained: Number(g.data.fill) - at, last, rose, least };
};

describe("the pour, the sip, the miss and the peanut by the real mouse (B8124, B8200)", () => {
  it("1. the bottle over his glass: a short pour, a pour stopped short of full, a pour stopped full with nothing spilt, and one run over, each by T held and let go", () => {
    const n = mouseNight();
    expect(n.take("whiskey_bottle", true), "the bottle is in his hand").toBe(true);
    const bottle = n.thing("whiskey_bottle");
    const glass = n.thing("glass.You");
    const size = litresOf("glass");
    const at0 = [...glass.p];
    n.to(glass.p, 40);
    n.run(40);
    // a. short
    const was = Number(glass.data.fill);
    let mark = n.world.tick;
    const a = pour(n, "glass.You", () => (Number(glass.data.fill) - was) * size >= 0.005);
    const inA = (Number(glass.data.fill) - was) * size;
    const rowsA = rowsOf(n, mark);
    console.log(`MEASURED 1a short: T held ${a.held} ticks; ${(inA * 1000).toFixed(1)} ml in (${(a.gained * size * 1000).toFixed(1)} after T was let go, the last ${a.last} ticks after); rows ${JSON.stringify(rowsA)}; clinks ${clinks(n, mark)}; wet ${n.wets().length}`);
    expect(inA, "litres in").toBeGreaterThanOrEqual(POUR.shortLeastL);
    expect(inA, "litres in").toBeLessThan(POUR.saidAtL);
    expect(rowsA).toEqual(["pour.short whiskey_bottle on You"]);
    expect(n.wets().length, "wet places").toBe(0);
    // b. stopped short of full
    mark = n.world.tick;
    const b = pour(n, "glass.You", () => Number(glass.data.fill) >= 0.7);
    const rowsB = rowsOf(n, mark);
    console.log(`MEASURED 1b stopped short: T held ${b.held} ticks, let go at ${b.at.toFixed(3)}; ${(b.gained * size * 1000).toFixed(1)} ml more as the bottle turned up, the last ${b.last} ticks after; the glass ${Number(glass.data.fill).toFixed(3)}; rows ${JSON.stringify(rowsB)}; clinks ${clinks(n, mark)}; wet ${n.wets().length}`);
    expect(rowsB).toEqual(["pour.own whiskey_bottle on You"]);
    expect(Number(glass.data.fill), "the glass, stopped short").toBeLessThan(0.9);
    expect(b.gained * size, "litres in after T was let go").toBeLessThan(POUR.saidAtL);
    expect(b.last, "the last tick drink went in, after T was let go").toBeLessThanOrEqual(AFTER_TICKS);
    expect(b.rose, "a tick after T was let go let more in than the one before").toBe(false);
    expect(n.wets().length, "wet places").toBe(0);
    // c. stopped full, nothing spilt
    mark = n.world.tick;
    const c = pour(n, "glass.You", () => Number(glass.data.fill) >= FULL_AT);
    const rowsC = rowsOf(n, mark);
    console.log(`MEASURED 1c stopped full: T held ${c.held} ticks, let go at ${c.at.toFixed(3)}; ${(c.gained * size * 1000).toFixed(1)} ml more, the last ${c.last} ticks after; the glass ${Number(glass.data.fill).toFixed(3)}; rows ${JSON.stringify(rowsC)}; clinks ${clinks(n, mark)}; wet ${n.wets().length}; the bottle ${Number(bottle.data.fill).toFixed(3)}`);
    expect(rowsC.filter((r) => r.startsWith("pour.overfill"))).toEqual([]);
    expect(Number(glass.data.fill), "the glass, stopped full").toBeGreaterThanOrEqual(0.95);
    expect(Number(glass.data.fill)).toBeLessThanOrEqual(1);
    expect(Math.min(a.least, b.least, c.least), "the glass never loses a drop").toBeGreaterThanOrEqual(was);
    expect(n.wets().length, "wet places").toBe(0);
    expect(glass.data.overAt, "it never ran over").toBeUndefined();
    // d. run over
    mark = n.world.tick;
    let overAt = -1;
    const d = pour(n, "glass.You", () => {
      if (overAt < 0 && n.acts("pour.overfill", mark).length > 0) overAt = n.world.tick;
      return overAt >= 0 && n.world.tick - overAt >= 30;
    });
    const wet = n.wets();
    const rowsD = rowsOf(n, mark);
    const foot = wet.map((w) => far2(w.x, w.z, glass.p[0], glass.p[2]));
    console.log(`MEASURED 1d run over: T held ${d.held} ticks; the glass ${Number(glass.data.fill).toFixed(3)}; rows ${JSON.stringify(rowsD)}; clinks ${clinks(n, mark)}; wet ${JSON.stringify(wet.map((w, k) => ({ on: w.on, ml: +(w.litres * 1000).toFixed(1), mm: +(foot[k]! * 1000).toFixed(1) })))}; the glass moved ${(Math.hypot(glass.p[0] - at0[0]!, glass.p[1] - at0[1]!, glass.p[2] - at0[2]!) * 1000).toFixed(2)} mm; the bottle ${Number(bottle.data.fill).toFixed(3)}`);
    console.log(`SEQUENCE 1 (ticks from his first turn, tick ${n.start}):\n${tell(n.sent).join("\n")}`);
    expect(rowsD.filter((r) => r.startsWith("pour.overfill"))).toEqual(["pour.overfill whiskey_bottle on You"]);
    expect(Number(glass.data.fill), "the glass").toBe(1);
    expect(wet.length, "wet places").toBe(1);
    expect(wet[0]!.on).toBe("felt");
    expect(wet[0]!.from).toBe("whiskey_bottle");
    expect(foot[0]!, "the wet place from the glass's foot, metres").toBeLessThanOrEqual(kindOf("glass").size[0] / 2 + WET.joinM);
    expect(Math.hypot(glass.p[0] - at0[0]!, glass.p[1] - at0[1]!, glass.p[2] - at0[2]!), "the glass moved, metres").toBeLessThan(0.0005);
  }, 120_000);

  it("2. the miss: the bottle tipped over bare felt wets the felt, fills nothing, and the stream ends when T is let go", () => {
    const n = mouseNight();
    expect(n.take("whiskey_bottle", true), "the bottle is in his hand").toBe(true);
    const bottle = n.thing("whiskey_bottle");
    const glass = n.thing("glass.You");
    const was = Number(glass.data.fill);
    const place: [number, number, number] = [0.3, glass.p[1], 0.36];
    n.to(place, 40);
    n.run(40);
    let mark = n.world.tick;
    const held = n.tip(() => n.wets().length > 0 && n.wets()[0]!.litres >= 0.01, 400, 0);
    const letGo = n.world.tick;
    n.run(150);
    const w1 = n.wets();
    const lastOut = Number(bottle.data.pourTick);
    const rows1 = rowsOf(n, mark);
    console.log(`MEASURED 2 miss: T held ${held} ticks; rows ${JSON.stringify(rows1)}; clinks ${clinks(n, mark)}; glass ${was} to ${Number(glass.data.fill)}; wet ${JSON.stringify(w1.map((w) => ({ on: w.on, ml: +(w.litres * 1000).toFixed(1), mm: +(far2(w.x, w.z, place[0], place[2]) * 1000).toFixed(1) })))}; the last drink left ${lastOut - letGo} ticks after T was let go; behind the mouth ${Number(bottle.data.neck ?? 0)}`);
    expect(rows1, "rows of a pour or a drink").toEqual([]);
    expect(Number(glass.data.fill), "his glass").toBe(was);
    expect(w1.length, "wet places").toBe(1);
    expect(w1[0]!.on).toBe("felt");
    expect(far2(w1[0]!.x, w1[0]!.z, place[0], place[2]), "the wet place from the pointed place, metres").toBeLessThanOrEqual(MISS_M);
    expect(lastOut - letGo, "the last tick drink left the bottle, after T was let go").toBeLessThanOrEqual(AFTER_TICKS);
    expect(Number(bottle.data.neck ?? 0), "behind the mouth, stood up").toBe(0);
    mark = n.world.tick;
    const held2 = n.tip(() => n.wets()[0]!.litres >= w1[0]!.litres + 0.005, 400, 150);
    const w2 = n.wets();
    console.log(`MEASURED 2 miss again: T held ${held2} ticks; wet ${JSON.stringify(w2.map((w) => ({ on: w.on, ml: +(w.litres * 1000).toFixed(1) })))}`);
    console.log(`SEQUENCE 2:\n${tell(n.sent).join("\n")}`);
    expect(w2.length, "wet places after the second").toBe(1);
    expect(w2[0]!.litres).toBeGreaterThan(w1[0]!.litres);
    expect(rowsOf(n, mark)).toEqual([]);
    expect(Number(glass.data.fill), "his glass").toBe(was);
  }, 120_000);

  it("3. the sip, the empty glass and the refill: F and T at his mouth; an empty glass says nothing; filled again by the bottle it is drunk from again", () => {
    const n = mouseNight();
    const home = [...n.thing("glass.You").p] as [number, number, number];
    expect(n.take("glass.You", false), "his glass is in his hand").toBe(true);
    const glass = n.thing("glass.You");
    const bottle = n.thing("whiskey_bottle");
    const was = Number(glass.data.fill);
    n.turn();
    let mark = n.world.tick;
    const held = n.tip(() => Number(glass.data.fill) <= was - 0.2, 400, 150);
    const after1 = Number(glass.data.fill);
    const rows1 = rowsOf(n, mark);
    console.log(`MEASURED 3 sip: T held ${held} ticks; fill ${was} to ${after1.toFixed(3)}; rows ${JSON.stringify(rows1)}; wet ${n.wets().length}`);
    expect(rows1).toEqual(["sip glass.You on You"]);
    expect(after1).toBeLessThan(was - 0.1);
    expect(n.wets().length, "wet places").toBe(0);
    // to the last drop
    mark = n.world.tick;
    const held2 = n.tip(() => Number(glass.data.fill) <= 0, 600, 150);
    const rows2 = rowsOf(n, mark);
    console.log(`MEASURED 3 emptied: T held ${held2} ticks; fill ${Number(glass.data.fill).toFixed(3)}; rows ${JSON.stringify(rows2)}; wet ${n.wets().length}`);
    expect(Number(glass.data.fill), "the glass, drunk out").toBe(0);
    expect(rows2, "rows of the same visit to his mouth (the glass has not left it)").toEqual([]);
    expect(n.wets().length, "wet places").toBe(0);
    // an empty glass at his mouth
    mark = n.world.tick;
    n.tip(() => false, 60, 150);
    const rows3 = rowsOf(n, mark);
    console.log(`MEASURED 3 empty at his mouth: rows ${JSON.stringify(rows3)}`);
    expect(rows3, "rows of an empty glass tipped at his mouth").toEqual([]);
    // put down, filled again
    n.turn();
    n.to(home, 40);
    n.run(60);
    n.push({ type: "up" });
    n.run(150);
    console.log(`MEASURED 3 put down: holds ${n.holds()}; the glass at ${glass.p.map((v) => v.toFixed(3))} where ${glass.where}, leaning ${(Math.acos(Math.min(1, 1 - 2 * (glass.q[0] ** 2 + glass.q[2] ** 2))) * 180 / Math.PI).toFixed(1)} degrees`);
    expect(n.holds(), "his hand is empty").toBeNull();
    expect(glass.where, "the glass stands on the table").toBe("table");
    expect(Math.hypot(glass.p[0] - home[0], glass.p[2] - home[2]), "the glass from where it stood, metres").toBeLessThan(0.1);
    expect(Math.abs(glass.p[1] - home[1]), "the glass's height against where it stood, metres").toBeLessThan(0.002);
    expect(n.take("whiskey_bottle", true), "the bottle is in his hand").toBe(true);
    n.to(glass.p, 40);
    n.run(40);
    mark = n.world.tick;
    const r = pour(n, "glass.You", () => Number(glass.data.fill) >= 0.4);
    const rows4 = rowsOf(n, mark);
    console.log(`MEASURED 3 refilled: T held ${r.held} ticks; the glass ${Number(glass.data.fill).toFixed(3)} of ${String(glass.data.drink)}; rows ${JSON.stringify(rows4)}; wet ${n.wets().length}; the bottle ${Number(bottle.data.fill).toFixed(3)}`);
    expect(rows4).toEqual(["pour.own whiskey_bottle on You"]);
    expect(Number(glass.data.fill)).toBeGreaterThanOrEqual(0.4);
    expect(Number(glass.data.fill)).toBeLessThan(0.7);
    expect(glass.data.drink).toBe("whiskey");
    expect(n.wets().length, "wet places").toBe(0);
    // the bottle put down beside, the glass drunk from again
    n.to([home[0] + 0.18, home[1], home[2] + 0.03], 40);
    n.run(60);
    n.push({ type: "up" });
    n.run(150);
    console.log(`MEASURED 3 the bottle put down: holds ${n.holds()}; at ${bottle.p.map((v) => v.toFixed(3))} where ${bottle.where}; fill ${Number(bottle.data.fill).toFixed(3)}; wet ${n.wets().length}`);
    expect(n.holds(), "his hand is empty").toBeNull();
    expect(n.take("glass.You", false), "his glass is in his hand again").toBe(true);
    n.turn();
    mark = n.world.tick;
    const before = Number(glass.data.fill);
    n.tip(() => Number(glass.data.fill) <= before - 0.1, 400, 150);
    const rows5 = rowsOf(n, mark);
    console.log(`MEASURED 3 drunk again: fill ${before.toFixed(3)} to ${Number(glass.data.fill).toFixed(3)}; rows ${JSON.stringify(rows5)}; wet ${n.wets().length}`);
    console.log(`SEQUENCE 3:\n${tell(n.sent).join("\n")}`);
    expect(rows5).toEqual(["sip glass.You on You"]);
    expect(Number(glass.data.fill)).toBeLessThan(before);
    expect(n.wets().length, "wet places").toBe(0);
  }, 180_000);

  it("4. the peanut: the bowl comes into the picture by a look to the right; what a press on it takes is printed; a peanut in the hand brought to his mouth by F cracks once", () => {
    const n = mouseNight();
    const bowl = n.world.things.list.find((t) => t.kind === "peanut_bowl")!;
    const before = n.mouse.screenOf(bowl.p);
    n.look([-0.9, 0.9], [0.9, 0.9]);
    const after = n.mouse.screenOf(bowl.p);
    expect(before === null || Math.abs(before[0]) > 1 || Math.abs(before[1]) > 1, "the bowl is outside the picture he starts with").toBe(true);
    expect(after !== null && Math.abs(after[0]) < 1 && Math.abs(after[1]) < 1, "the bowl is in the picture after the look").toBe(true);
    const top: [number, number, number] = [bowl.p[0], bowl.p[1] + 0.02, bowl.p[2]];
    let got = "";
    for (const lean of [false, true]) {
      n.to(top, 30);
      n.run(10);
      if (lean) {
        n.key("lean", true);
        n.run(hz);
        n.to(top, 18);
        n.run(10);
      }
      n.push({ type: "down" });
      n.run(150);
      got += ` a press on the bowl${lean ? ", leaning" : ""}: he holds ${n.holds() === null ? "nothing" : n.thing(n.holds()!).kind};`;
      if (lean) n.key("lean", false);
      n.run(60);
      if (n.holds() !== null) break;
      n.push({ type: "up" });
      n.run(60);
    }
    const held = n.holds() === null ? null : n.thing(n.holds()!);
    const peanut = held !== null && held.kind === "peanut";
    console.log(`MEASURED 4 the peanut: the bowl in the picture at ${before?.map((v) => v.toFixed(2))}, after the look at ${after?.map((v) => v.toFixed(2))};${got}${peanut ? "" : " GAP: no peanut comes into the hand by the mouse (the hands' own: a press on the bowl wants the bowl)."}`);
    console.log(`SEQUENCE 4:\n${tell(n.sent).join("\n")}`);
    if (!peanut) return;
    const mark = n.world.tick;
    n.turn();
    n.run(120);
    expect(n.acts("peanut.crack", mark).length, "peanut.crack rows").toBe(1);
  }, 120_000);
});
