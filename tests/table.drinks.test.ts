// THE PLAYER DRINKS, HOLDS HIS GLASS UP AND CLINKS; A MAN'S SIP LOWERS HIS GLASS (the lead's B8051, B8053 and
// B8063, Dec 15, 2026; the rows by src/core/CONTRACT.md, "An action with a thing").
//
// WHAT IS ASKED: drink that leaves a vessel in the player's hand at his mouth is drunk (not wet, not on the
// felt) and one row a visit names it: sip (a glass), drink.bottle (the whiskey bottle), beer.drink (a beer); an
// empty glass at his mouth says nothing. A glass held up by the talk's own measures (src/talk/tuning.ts:
// above 0.25 m over the felt for 0.5 s; within 0.25 m of the middle, or within 0.5 m of a man's glass) writes
// one glass.up, on "middle" or the man. Two vessels that meet write one glass.clink. A man's sip takes
// MAN_SIP_L out of his own glass once.
//
// WHAT THIS DOES NOT SHOW: a hand of the hands' own system (the hand is set as tests/table.beer.test.ts sets
// it); any sound or line; a man lifting his glass in answer. The table's own step in Node; ticks are asserted,
// nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { CLINK, MAN_SIP_L, TABLE, UP, kindOf, litresOf, mostFillAt, mouthPointOf, system, thingById, tiltOf, vesselGap } from "../src/scenes/table";
import { mouthOf } from "../src/scenes/table/peanut";

const clock = clockNumbers();
const slideTicks = Math.max(1, Math.round(config.shop.slideAcrossSeconds * clock.tickHz));
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: { tick: number; h: World["things"]["happened"][number] }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      for (const h of world.things.happened) rows.push({ tick, h });
      world.shop.gone = [];
    }
  };
  const buy = (uid: string, item: string): Thing => {
    world.shop.serve = { uid, item, phase: "sliding", since: tick - 1 };
    step(slideTicks + 1);
    world.shop.serve = null;
    world.shop.bought.push({ uid, item, tick: tick - 1 });
    step(30);
    return thingById(world.things, uid)!;
  };
  return { world, rows, step, buy, now: () => tick };
};
type Night = ReturnType<typeof night>;
/** A turn of `rad` about the room's x: the vessel's top leans toward the player (+z). */
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
const UPRIGHT: Quat = [0, 0, 0, 1];
const HIGH: Vec3 = [0.0, 1.25, 0.6];
const deg = (d: number) => (d * Math.PI) / 180;
/** The hand `side` holds `id`, its wrist at `wrist`, turned by `q`. */
const hold = (n: Night, side: HandSide, id: string, wrist: Vec3, q: Quat): void => {
  n.world.hands[side].wrist = { p: [wrist[0], wrist[1], wrist[2]], q };
  n.world.hands[side].pinch = 1;
  n.world.hands[side].holds = id;
};
/** From the thing's point `of` (its middle, or its mouth) to the wrist that holds it turned by `q`: read off a night of its own, the vessel empty. */
const wristFrom = (id: string, item: string | null, side: HandSide, q: Quat, of: (t: Thing) => Vec3): Vec3 => {
  const n = night();
  n.step(2);
  const t = item ? n.buy(id, item) : thingById(n.world.things, id)!;
  t.data.fill = 0;
  hold(n, side, t.id, HIGH, UPRIGHT);
  n.step(20);
  hold(n, side, t.id, HIGH, q);
  n.step(3);
  const p = of(t);
  return [HIGH[0] - p[0], HIGH[1] - p[1], HIGH[2] - p[2]];
};
const add = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const middleOf = (t: Thing): Vec3 => [t.p[0], t.p[1], t.p[2]];
// RESTATED Dec 15, 2026 by the table's first builder (the lead's B8053, B8063): the hand's taking of the whiskey
// bottle and of a sealed beer of the case now say their own rows (acts.ts: cue "bottle.pickup", cue "beer.take"). They are
// no rows of the drinking and are not counted here; tests/table.breaks and tests/table.beercap read them.
const TAKINGS: readonly unknown[] = ["bottle.pickup", "beer.take"];
const acts = (n: Night, cue?: string) => n.rows.filter((r) => r.h.what === "activity" && !TAKINGS.includes(r.h.cue) && (cue === undefined || r.h.cue === cue));

describe("the player drinks (B8051)", () => {
  it("a glass at his mouth: one sip on the first tick drink goes in, at his mouth, on You; what left the glass is drunk and nothing is wet; held there and leant further, no second row; lowered and brought back, a second sip", () => {
    const n = night();
    n.step(2);
    const glass = thingById(n.world.things, "glass.You")!;
    const his = mouthOf(n.world);
    const at: Vec3 = [his[0], his[1], his[2] - 0.03];
    const w60 = add(at, wristFrom("glass.You", null, "right", lean(deg(60)), mouthPointOf));
    const w75 = add(at, wristFrom("glass.You", null, "right", lean(deg(75)), mouthPointOf));
    hold(n, "right", glass.id, HIGH, UPRIGHT);
    n.step(20);
    const was = Number(glass.data.fill);
    hold(n, "right", glass.id, w60, lean(deg(60)));
    const from = n.now();
    n.step(1);
    const m = mouthPointOf(glass);
    const off = Math.hypot(m[0] - his[0], m[1] - his[1], m[2] - his[2]);
    n.step(59);
    const after60 = Number(glass.data.fill);
    const sips1 = acts(n, "sip");
    hold(n, "right", glass.id, w75, lean(deg(75)));
    n.step(60);
    const after75 = Number(glass.data.fill);
    const drunk = Number(glass.data.sipL);
    const sips2 = acts(n, "sip").length;
    hold(n, "right", glass.id, HIGH, UPRIGHT);
    n.step(60);
    hold(n, "right", glass.id, add(at, wristFrom("glass.You", null, "right", lean(deg(85)), mouthPointOf)), lean(deg(85)));
    n.step(60);
    const sips3 = acts(n, "sip");
    console.log(`MEASURED glass.You (fill ${was}) with its mouth ${(off * 1000).toFixed(1)} mm from the player's: leant 60 degrees its fill ${after60.toFixed(4)} (the most at that lean ${mostFillAt(glass, deg(60)).toFixed(4)}), sip rows ${sips1.length} at +${sips1[0] ? sips1[0].tick - from : -1}, on ${sips1[0]?.h.on}, speed ${sips1[0]?.h.speed.toFixed(3)} l/s; leant 75 its fill ${after75.toFixed(4)}, sip rows ${sips2}, drunk in the visit ${(drunk * 1000).toFixed(2)} ml of ${((was - after75) * litresOf("glass") * 1000).toFixed(2)} lost; lowered 60 ticks and back at 85: sip rows ${sips3.length}; wet ${String(glass.data.wetTick)}; spill rows ${n.rows.filter((r) => r.h.what === "spill").length}.`);
    expect(off, "the glass's mouth from the player's, metres").toBeLessThan(0.05);
    expect(Math.abs(tiltOf(glass) - deg(85)), "the lean read off the glass").toBeLessThan(1e-6);
    expect(after60, "leant 60 degrees it holds less").toBeLessThan(was);
    expect(sips1.length, "sip rows after 60 ticks at his mouth").toBe(1);
    expect(sips1[0]!.tick, "on the first tick drink went in").toBe(from);
    expect(sips1[0]!.h.id).toBe("glass.You");
    expect(sips1[0]!.h.on).toBe("You");
    expect(Math.hypot(sips1[0]!.h.at[0] - his[0], sips1[0]!.h.at[1] - his[1], sips1[0]!.h.at[2] - his[2]), "the row's place against his mouth").toBeLessThan(1e-9);
    expect(sips2, "sip rows held there and leant further").toBe(1);
    expect(Math.abs(drunk - (was - after75) * litresOf("glass")), "drunk against what the glass lost, litres").toBeLessThan(1e-9);
    expect(sips3.length, "sip rows after it was lowered and brought back").toBe(2);
    expect(glass.data.wetTick, "nothing landed wet").toBeUndefined();
    expect(acts(n).filter((r) => r.h.cue !== "sip").length, "rows of any other name").toBe(0);
  });

  it("the whiskey bottle at his mouth says drink.bottle, a beer says beer.drink, once each; an empty glass at his mouth says nothing", () => {
    const lines: string[] = [];
    for (const [id, item, cue] of [["whiskey_bottle", null, "drink.bottle"], ["bought.1", "beer", "beer.drink"], ["glass.You", null, ""]] as const) {
      const n = night();
      n.step(2);
      const t = item ? n.buy(id, item) : thingById(n.world.things, id)!;
      if (cue === "") t.data.fill = 0;
      const his = mouthOf(n.world);
      const w = add([his[0], his[1], his[2] - 0.03], wristFrom(id, item, "right", lean(deg(100)), mouthPointOf));
      hold(n, "right", t.id, HIGH, UPRIGHT);
      n.step(20);
      const was = Number(t.data.fill);
      hold(n, "right", t.id, w, lean(deg(100)));
      n.step(120);
      const rows = acts(n);
      lines.push(`${t.kind}: fill ${was} to ${Number(t.data.fill).toFixed(3)} with ${Number(t.data.neck ?? 0).toFixed(3)} l behind its mouth, drunk ${(Number(t.data.sipL ?? 0) * 1000).toFixed(1)} ml in 120 ticks; rows ${rows.map((r) => `${r.h.cue} on ${r.h.on}`).join(", ") || "none"}; wet ${String(t.data.wetTick)}`);
      expect(rows.length, `activity rows of the ${t.kind}`).toBe(cue === "" ? 0 : 1);
      if (cue !== "") {
        expect(rows[0]!.h.cue).toBe(cue);
        expect(rows[0]!.h.id).toBe(t.id);
        expect(rows[0]!.h.on).toBe("You");
        expect(Number(t.data.sipL), "litres drunk").toBeGreaterThan(0.05);
      }
      expect(t.data.wetTick, "nothing landed wet").toBeUndefined();
    }
    console.log(`MEASURED at the player's mouth, leant 100 degrees:\n  ${lines.join("\n  ")}`);
  });
});

describe("the glass held up (B8053: by the talk's measures)", () => {
  const underOver = (g: Thing) => g.p[1] - kindOf("glass").size[1] / 2 - TABLE.feltY;
  it("over the middle: no row before 0.5 s, one glass.up on middle on that tick, none more while it stays; under 0.25 m over the felt none; brought down and up near Vince's glass, one on Vince", () => {
    const n = night();
    n.step(2);
    const glass = thingById(n.world.things, "glass.You")!;
    const off = wristFrom("glass.You", null, "right", UPRIGHT, middleOf);
    const half = kindOf("glass").size[1] / 2;
    const ticks = Math.round(UP.seconds * clock.tickHz);
    // Under the height: 0.24 m over the felt, at the middle.
    hold(n, "right", glass.id, add([0, TABLE.feltY + half + 0.24, 0.05], off), UPRIGHT);
    n.step(90);
    const low = underOver(glass);
    expect(acts(n).length, "rows while it is 0.24 m over the felt").toBe(0);
    hold(n, "right", glass.id, add([0, TABLE.feltY + half + 0.26, 0.05], off), UPRIGHT);
    const from = n.now();
    n.step(ticks);
    expect(acts(n).length, `rows before ${ticks} ticks are up`).toBe(0);
    n.step(1);
    const mid = acts(n, "glass.up");
    n.step(120);
    expect(mid.length, "glass.up rows on the tick 0.5 s is up").toBe(1);
    expect(mid[0]!.tick - from, "ticks after it came up").toBe(ticks);
    expect(mid[0]!.h.on).toBe("middle");
    expect(mid[0]!.h.id).toBe("glass.You");
    expect(acts(n).length, "rows after 120 more ticks up").toBe(1);
    // Down, then up near Vince's glass.
    hold(n, "right", glass.id, add([0, TABLE.feltY + half + 0.1, 0.3], off), UPRIGHT);
    n.step(30);
    const vince = thingById(n.world.things, "glass.Vince")!;
    hold(n, "right", glass.id, add([vince.p[0] + 0.05, TABLE.feltY + half + 0.3, vince.p[2] + 0.2], off), UPRIGHT);
    n.step(ticks + 30);
    const all = acts(n, "glass.up");
    const far = Math.hypot(glass.p[0] - vince.p[0], glass.p[1] - vince.p[1], glass.p[2] - vince.p[2]);
    console.log(`MEASURED glass.You held up: ${low.toFixed(3)} m over the felt at the middle for 90 ticks, 0 rows; ${(0.26).toFixed(2)} m: glass.up on ${mid[0]!.h.on} at +${mid[0]!.tick - from} ticks, 1 row in ${ticks + 121}; then ${underOver(glass).toFixed(3)} m over the felt, ${Math.hypot(glass.p[0], glass.p[2]).toFixed(3)} m from the middle and ${far.toFixed(3)} m from glass.Vince: rows ${all.map((r) => r.h.on).join(", ")}.`);
    expect(Math.abs(low - 0.24), "the height asked under the measure, read off the glass").toBeLessThan(1e-6);
    expect(Math.hypot(glass.p[0], glass.p[2]), "from the middle, metres").toBeGreaterThan(UP.middleM);
    expect(far, "from Vince's glass, metres").toBeLessThan(UP.towardM);
    expect(all.length, "glass.up rows in all").toBe(2);
    expect(all[1]!.h.on).toBe("Vince");
    expect(acts(n).length, "activity rows in all").toBe(2);
  });
});

describe("the clink", () => {
  it("two glasses in his two hands brought together at 0.3 m/s: one glass.clink on the tick they meet, of one of them on the other, at the closing speed, between the two; held together, none more; parted and met again, a second", () => {
    const n = night();
    n.step(2);
    const mine = thingById(n.world.things, "glass.You")!;
    const other = n.buy("bought.1", "glass");
    const offR = wristFrom("glass.You", null, "right", UPRIGHT, middleOf);
    const offL = wristFrom("bought.1", "glass", "left", UPRIGHT, middleOf);
    const y = 1.1;
    const r = kindOf("glass").size[0] / 2;
    const put = (gapM: number) => {
      hold(n, "right", mine.id, add([r + gapM / 2, y, 0.6], offR), UPRIGHT);
      hold(n, "left", other.id, add([-r - gapM / 2, y, 0.6], offL), UPRIGHT);
    };
    put(0.1);
    n.step(20);
    expect(mine.heldBy).toBe("right");
    expect(other.heldBy).toBe("left");
    expect(Math.abs(vesselGap(mine, other) - 0.1), "the gap read against the gap asked, metres").toBeLessThan(1e-6);
    const perTick = 0.3 / clock.tickHz;
    let gap = 0.1;
    let metAt = -1;
    while (gap > 0.0005) {
      gap = Math.max(0, gap - perTick);
      put(gap);
      n.step(1);
      if (metAt < 0 && vesselGap(mine, other) <= CLINK.touchM) metAt = n.now() - 1;
    }
    const first = acts(n, "glass.clink");
    n.step(60);
    const held = acts(n, "glass.clink").length;
    put(0.05);
    n.step(10);
    for (let g = 0.05; g > 0.0005; ) {
      g = Math.max(0, g - perTick);
      put(g);
      n.step(1);
    }
    const all = acts(n, "glass.clink");
    console.log(`MEASURED two glasses in two hands closed at 0.3 m/s: met (${CLINK.touchM * 1000} mm) on tick ${metAt}; glass.clink rows ${first.length} on tick ${first[0]?.tick}, id ${first[0]?.h.id} on ${first[0]?.h.on}, speed ${first[0]?.h.speed.toFixed(3)} m/s, at (${first[0]?.h.at.map((v) => v.toFixed(3)).join(", ")}); held together 60 ticks: ${held} rows; parted to 50 mm and met again: ${all.length} rows.`);
    expect(first.length, "glass.clink rows when they met").toBe(1);
    expect(first[0]!.tick, "on the tick they met").toBe(metAt);
    expect([first[0]!.h.id, first[0]!.h.on].sort()).toEqual(["bought.1", "glass.You"]);
    expect(Math.abs(first[0]!.h.speed - 0.3), "the closing speed, m/s").toBeLessThan(0.01);
    expect(Math.hypot(first[0]!.h.at[0], first[0]!.h.at[1] - y, first[0]!.h.at[2] - 0.6), "the row's place against the point between them (two upright axes side by side are nearest at their ends, 3.5 mm off their middles)").toBeLessThan(0.004);
    expect(held, "rows while held together").toBe(1);
    expect(all.length, "rows after the second meeting").toBe(2);
    expect(acts(n).filter((r) => r.h.cue !== "glass.clink").length, "rows of any other name").toBe(0);
  });
});

describe("a man's sip", () => {
  it("half way through a sip of Vince's his glass holds MAN_SIP_L less, once; a cut sip takes nothing", () => {
    const n = night();
    n.step(2);
    const g = thingById(n.world.things, "glass.Vince")!;
    const was = Number(g.data.fill);
    const man = n.world.men.Vince;
    const t0 = n.now();
    man.action = "sip";
    man.actionSince = t0;
    man.actionUntil = t0 + 120;
    man.cut = false;
    n.step(60);
    const before = Number(g.data.fill);
    n.step(1);
    const at = Number(g.data.fill);
    n.step(200);
    const after = Number(g.data.fill);
    man.actionSince = n.now();
    man.actionUntil = n.now() + 120;
    man.cut = true;
    n.step(130);
    console.log(`MEASURED Vince's sip of 120 ticks: his glass ${was} for the first 60 ticks (${before}), ${at.toFixed(4)} on tick +60, ${after.toFixed(4)} 200 ticks on; a cut sip: ${Number(g.data.fill).toFixed(4)}; MAN_SIP_L ${MAN_SIP_L}.`);
    expect(before, "before half way").toBe(was);
    expect(Math.abs(was - at - MAN_SIP_L / litresOf("glass")), "what it lost half way, of full").toBeLessThan(1e-12);
    expect(after, "once a sip").toBe(at);
    expect(Number(g.data.fill), "after a cut sip").toBe(at);
    expect(acts(n).length, "activity rows").toBe(0);
  });
});
