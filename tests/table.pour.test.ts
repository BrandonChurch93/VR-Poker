// THE POUR FILLS A GLASS (the lead's B8051 and B8053, Dec 15, 2026: "build actual filling into glasses (self
// and men) ... overflow and stream/wet landing"; the rows by src/core/CONTRACT.md, "An action with a thing").
//
// WHAT IS ASKED: a bottle in the player's hand leant over a glass fills that glass, litre for litre, no faster
// than its mouth lets drink through; standing the bottle up ends the pour on that tick and loses nothing; a
// full glass takes no more and what runs over lands wet at its foot; a stream beside a glass lands wet on the
// felt and fills nothing; one row "pour.own" or "pour.for" a pour and one "pour.overfill", never one a tick;
// a sealed beer pours nothing and a broken glass takes nothing.
//
// WHAT THIS DOES NOT SHOW: the stream or the wet as drawn; any sound; the game's `pour_for` (the lead takes
// the row into the game); a hand of the hands' own system (the hand is set as tests/table.beer.test.ts sets
// it). The table's own step in Node; ticks are asserted, nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND, POUR, SERVE, glassOn, litresOf, mostFillAt, mouthPointOf, rimOf, system, thingById, tiltOf } from "../src/scenes/table";
import { tiltThatHolds } from "../src/scenes/table/glass";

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
/** A turn of `rad` about the room's x: with a minus the vessel's top leans toward the player's side less z. */
const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
/** The right hand holds `id` with its grip point at `at`, turned by `q` (as tests/table.beer.test.ts). */
const hold = (n: Night, id: string, at: Vec3, q: Quat): void => {
  const o = HAND.gripOffset;
  const x = q[0], w = q[3];
  const oy = o[1] * (1 - 2 * x * x) - o[2] * 2 * x * w;
  const oz = o[1] * 2 * x * w + o[2] * (1 - 2 * x * x);
  n.world.hands.right.wrist = { p: [at[0] - o[0], at[1] - oy, at[2] - oz], q };
  n.world.hands.right.pinch = 1;
  n.world.hands.right.holds = id;
};
/** The mouth is asked this far over the glass's rim: the leant bottle's body is then clear of the glass, and the table holds it up over nothing. */
const OVER_RIM_M = 0.08;
const HIGH: Vec3 = [0.0, 1.25, 0.75];
const deg = (d: number) => (d * Math.PI) / 180;
/** Where the grip point must be for the vessel's mouth to stand at `mouth` at this lean: read off a night of its own. */
const gripFor = (id: string, item: string | null, rad: number, mouth: Vec3): Vec3 => {
  const n = night();
  n.step(2);
  const t = item ? n.buy(id, item) : thingById(n.world.things, id)!;
  t.data.fill = 0; // nothing leaves it in this reading
  hold(n, t.id, HIGH, lean(0));
  n.step(20);
  hold(n, t.id, HIGH, lean(rad));
  n.step(3);
  const m = mouthPointOf(t);
  return [HIGH[0] + mouth[0] - m[0], HIGH[1] + mouth[1] - m[1], HIGH[2] + mouth[2] - m[2]];
};
// RESTATED Dec 15, 2026, 10:38 PM MT (the joiner's read of the stage with the first table's 9a59ad7d2099; the
// same line the first table wrote into tests/table.drinks.test.ts): the hand's taking of the whiskey bottle and
// of a beer of the case say their own rows (acts.ts: cue "bottle.pickup", cue "beer.take"). They are no rows of
// a pour and are not counted here; tests/table.breaks and tests/table.beercap read them.
const TAKINGS: readonly unknown[] = ["bottle.pickup", "beer.take"];
const acts = (n: Night, cue?: string) => n.rows.filter((r) => r.h.what === "activity" && !TAKINGS.includes(r.h.cue) && (cue === undefined || r.h.cue === cue));
const litres = (t: Thing) => Number(t.data.fill) * litresOf(t.kind) + (typeof t.data.neck === "number" ? t.data.neck : 0);
/** A night with the whiskey bottle in the right hand, upright and high, and the mouth's place over `glassId` worked out for `rad`. */
const overGlass = (glassId: string, rad: number, aside: Vec3 = [0, 0, 0]) => {
  const n = night();
  n.step(2);
  const bottle = thingById(n.world.things, "whiskey_bottle")!;
  const glass = thingById(n.world.things, glassId)!;
  const rim = rimOf(glass);
  const mouth: Vec3 = [rim[0] + aside[0], rim[1] + OVER_RIM_M + aside[1], rim[2] + aside[2]];
  const grip = gripFor("whiskey_bottle", null, rad, mouth);
  hold(n, bottle.id, HIGH, lean(0));
  n.step(20);
  return { n, bottle, glass, rim, mouth, grip };
};
const LEAN = -deg(82);

describe("the pour fills a glass (B8051)", () => {
  it("the player's own glass: the bottle leant over it fills it litre for litre at no more than the mouth's flow; one pour.own on the tick 0.03 l is in, none after; stood up, the pour ends on that tick and no drink is lost", () => {
    const { n, bottle, glass, rim, mouth, grip } = overGlass("glass.You", LEAN);
    expect(bottle.heldBy, "the bottle is in the right hand").toBe("right");
    const total = litres(bottle) + litres(glass);
    const glassWas = Number(glass.data.fill);
    hold(n, bottle.id, grip, lean(LEAN));
    const most = POUR.flowLps.whiskey_bottle! / clock.tickHz;
    let mostStep = 0;
    let before = litres(glass);
    let offMouth = 0;
    let inAt = -1;
    const from = n.now();
    for (let i = 0; i < 60; i++) {
      n.step(1);
      const m = mouthPointOf(bottle);
      offMouth = Math.max(offMouth, Math.hypot(m[0] - mouth[0], m[1] - mouth[1], m[2] - mouth[2]));
      mostStep = Math.max(mostStep, litres(glass) - before);
      before = litres(glass);
      if (inAt < 0 && litres(glass) - glassWas * litresOf("glass") >= POUR.saidAtL) inAt = i;
      expect(Math.abs(litres(bottle) + litres(glass) - total), "drink in the two, litres, against the start").toBeLessThan(1e-9);
    }
    const own = acts(n, "pour.own");
    const mid = Number(glass.data.fill);
    console.log(`MEASURED the whiskey bottle (${(total - glassWas * litresOf("glass")).toFixed(4)} l) leant ${((tiltOf(bottle) * 180) / Math.PI).toFixed(1)} degrees over glass.You, mouth ${(offMouth * 1000).toFixed(2)} mm off the place asked: in 60 ticks the glass went ${glassWas.toFixed(3)} to ${mid.toFixed(3)} of full, most in one tick ${(mostStep * 1000).toFixed(3)} ml (the mouth lets ${(most * 1000).toFixed(3)}); pour.own rows ${own.length}, at +${own[0] ? own[0].tick - from : -1} ticks, on ${own[0]?.h.on}, id ${own[0]?.h.id}; wet ${String(bottle.data.wetTick)}.`);
    expect(offMouth, "the mouth against the place asked, metres").toBeLessThan(0.002);
    expect(mid, "the glass is fuller").toBeGreaterThan(glassWas + 0.1);
    expect(mostStep, "the most into the glass in one tick, litres").toBeLessThanOrEqual(most + 1e-12);
    expect(Math.abs(Number(bottle.data.fill) - mostFillAt(bottle, tiltOf(bottle))), "the bottle's fill is the most its shape holds at the lean, as before").toBeLessThan(1e-9);
    expect(own.length, "pour.own rows").toBe(1);
    expect(own[0]!.h.id).toBe("whiskey_bottle");
    expect(own[0]!.h.on).toBe("You");
    // RESTATED Dec 15, 2026, 11:30 PM MT (the lead's B8200: the flow follows the lean): it asked for the tick
    // 0.03 l is in at the mouth's whole flow, tick 29. At 82 degrees this bottle is 7 degrees past the lean where
    // it begins to lose, so less than the whole flow leaves (the row below); the row is asked on the tick 0.03 l
    // is in, read here from the glass, and that tick is no sooner than the whole flow's.
    expect(inAt, "the tick 0.03 l is in, no sooner than at the mouth's whole flow").toBeGreaterThanOrEqual(Math.ceil(POUR.saidAtL / most - 1e-9) - 1);
    expect(own[0]!.tick - from, "the row is on the tick 0.03 l is in").toBe(inAt);
    expect(Math.hypot(own[0]!.h.at[0] - rim[0], own[0]!.h.at[1] - rim[1], own[0]!.h.at[2] - rim[2]), "the row's place against the glass's rim").toBeLessThan(1e-9);
    expect(acts(n).length, "activity rows in all").toBe(1);
    expect(bottle.data.wetTick, "nothing landed wet").toBeUndefined();
    // Stood up: nothing more goes in, and what had not left is in the bottle again.
    hold(n, bottle.id, grip, lean(0));
    n.step(1);
    const stood = Number(glass.data.fill);
    n.step(90);
    console.log(`MEASURED stood up after 60 ticks: the glass ${mid.toFixed(4)} then ${stood.toFixed(4)} and ${Number(glass.data.fill).toFixed(4)} after 90 more; the bottle's fill ${Number(bottle.data.fill).toFixed(4)}, behind its mouth ${Number(bottle.data.neck)} l; the two hold ${(litres(bottle) + litres(glass)).toFixed(6)} l of ${total.toFixed(6)}.`);
    expect(stood, "the glass on the tick the bottle is stood up").toBe(mid);
    expect(Number(glass.data.fill), "the glass 90 ticks on").toBe(mid);
    expect(Number(bottle.data.neck), "behind the mouth").toBe(0);
    expect(Math.abs(litres(bottle) + litres(glass) - total), "drink in the two against the start").toBeLessThan(1e-9);
    expect(acts(n).length, "activity rows in all").toBe(1);
  });

  it("the flow follows the lean (B8200): past the lean where the bottle begins to lose by POUR.riseRad and more, the mouth's whole flow leaves each tick; nearer, the root of the lean's share of it; stood up a degree and a half a tick from 115 degrees, no tick lets more go than the one before, the last lets no more go than the rule gives one tick's turn past that lean and a tenth, none leaves once the lean holds it all, and the glass is not run over", () => {
    const rise = POUR.riseRad.whiskey_bottle!;
    const whole = POUR.flowLps.whiskey_bottle! / clock.tickHz;
    const { n, bottle, glass, grip } = overGlass("glass.You", -deg(115));
    const total = litres(bottle) + litres(glass);
    const all = () => Number(bottle.data.fill) + Number(bottle.data.neck ?? 0) / litresOf("whiskey_bottle");
    const begins = tiltThatHolds(bottle, all());
    const wrong: string[] = [];
    let was = litres(glass);
    /** One tick at `rad`: what went into the glass, against the rule read from the bottle as it was before the tick. */
    const tick = (rad: number): number => {
      hold(n, bottle.id, grip, lean(-rad));
      const before = all();
      n.step(1);
      const out = litres(glass) - was;
      was = litres(glass);
      const share = (tiltOf(bottle) - tiltThatHolds(bottle, before)) / rise;
      const asked = whole * (share >= 1 ? 1 : share > 0 ? Math.sqrt(share) : 0);
      if (Math.abs(out - Math.max(0, Math.min(asked, (before - mostFillAt(bottle, tiltOf(bottle))) * litresOf("whiskey_bottle")))) > 1e-9) wrong.push(`at ${((rad * 180) / Math.PI).toFixed(1)} degrees: ${(out * 1e6).toFixed(1)} mm3, asked ${(asked * 1e6).toFixed(1)}`);
      return out;
    };
    // Deep: the whole flow.
    tick(deg(115));
    tick(deg(115));
    let deep = Infinity;
    for (let i = 0; i < 10; i++) deep = Math.min(deep, tick(deg(115)));
    // Stood up as the mouse stands it up (src/hands/poses.ts, USE.radPerSecond: 90 degrees a second).
    const outs: number[] = [];
    const leans: number[] = [];
    for (let d = 115 - 1.5; d >= 0; d -= 1.5) {
      outs.push(tick(deg(d)));
      leans.push(d);
    }
    const ran = outs.filter((o) => o > 0);
    const rose = outs.findIndex((o, i) => i > 0 && o > outs[i - 1]! + 1e-12);
    const lastAt = leans[ran.length - 1]!;
    const beginsNow = (tiltThatHolds(bottle, all()) * 180) / Math.PI;
    console.log(`MEASURED the whiskey bottle ${all().toFixed(3)} full at the end, beginning to lose at ${((begins * 180) / Math.PI).toFixed(1)} degrees before and ${beginsNow.toFixed(1)} after: at 115 degrees ${(deep * 1e6).toFixed(0)} mm3 a tick (the whole flow ${(whole * 1e6).toFixed(0)}); stood up 1.5 degrees a tick, drink left on ${ran.length} ticks, ${(ran.reduce((a, b) => a + b, 0) * 1000).toFixed(1)} ml, the last at ${lastAt} degrees ${(ran.at(-1)! * 1e6).toFixed(0)} mm3; the glass ${Number(glass.data.fill).toFixed(3)}; ticks off the rule ${wrong.length}. Headset: UNKNOWN.`);
    expect(wrong.slice(0, 5), "ticks whose flow is not the rule's").toEqual([]);
    expect(Math.abs(deep - whole), "at 115 degrees, against the whole flow, litres a tick").toBeLessThan(1e-12);
    expect(rose, "a tick that let more go than the one before, stood up").toBe(-1);
    expect(ran.length, "the ticks drink left are the first ones").toBe(outs.findIndex((o) => !(o > 0)));
    expect(ran.at(-1)!, "the last tick's flow, litres").toBeLessThan(whole / 10 + whole * Math.sqrt(deg(1.5) / rise));
    expect(lastAt, "the last drink leaves no lower than the lean that holds it all, degrees").toBeGreaterThanOrEqual(beginsNow - 1.5);
    expect(Number(bottle.data.neck), "behind the mouth, upright").toBe(0);
    expect(Number(glass.data.fill), "the glass is not run over").toBeLessThan(1);
    expect(acts(n, "pour.overfill").length).toBe(0);
    expect(Math.abs(litres(bottle) + litres(glass) - total), "drink in the two against the start").toBeLessThan(1e-9);
  });

  it("run over: the glass is never over full; one pour.overfill on the first tick it runs over; what ran over is wet at the glass's foot on the felt, and the litres add up", () => {
    const { n, bottle, glass, grip } = overGlass("glass.You", -deg(100));
    const total = litres(bottle) + litres(glass);
    hold(n, bottle.id, grip, lean(-deg(100)));
    let most = 0;
    let fullAt = -1;
    const from = n.now();
    for (let i = 0; i < 420; i++) {
      n.step(1);
      most = Math.max(most, Number(glass.data.fill));
      if (fullAt < 0 && typeof glass.data.overAt === "number") fullAt = n.now() - 1;
    }
    const over = acts(n, "pour.overfill");
    const wet = Number(bottle.data.wetL);
    console.log(`MEASURED the bottle leant 100 degrees over glass.You for 420 ticks: the glass's fill at most ${most}, first ran over at +${fullAt - from}; pour.overfill rows ${over.length} at +${over[0] ? over[0].tick - from : -1}, on ${over[0]?.h.on}; wet ${wet.toFixed(4)} l on the ${String(bottle.data.wetOn)} at (${Number(bottle.data.wetX).toFixed(3)}, ${Number(bottle.data.wetY).toFixed(3)}, ${Number(bottle.data.wetZ).toFixed(3)}), the glass at (${glass.p[0].toFixed(3)}, ${glass.p[2].toFixed(3)}); bottle ${litres(bottle).toFixed(4)} l, glass ${litres(glass).toFixed(4)} l, of ${total.toFixed(4)} l.`);
    expect(most, "the glass's fill at most").toBe(1);
    expect(over.length, "pour.overfill rows").toBe(1);
    expect(over[0]!.tick, "on the first tick it ran over").toBe(fullAt);
    expect(over[0]!.h.id).toBe("whiskey_bottle");
    expect(over[0]!.h.on).toBe("You");
    expect(acts(n, "pour.own").length, "pour.own rows").toBe(1);
    expect(acts(n).length, "activity rows in all").toBe(2);
    expect(bottle.data.wetOn).toBe("felt");
    expect(Math.hypot(Number(bottle.data.wetX) - glass.p[0], Number(bottle.data.wetZ) - glass.p[2]), "the wet against the glass's foot").toBeLessThan(1e-9);
    expect(wet, "litres that ran over").toBeGreaterThan(0.05);
    expect(Math.abs(litres(bottle) + litres(glass) + wet - total), "bottle, glass and wet against the start, litres").toBeLessThan(1e-9);
  });

  it("for a man: over Vince's glass the row is pour.for on Vince, once; over Sal's and Donnie's the same with their names", () => {
    const lines: string[] = [];
    for (const man of ["Vince", "Sal", "Donnie"] as const) {
      const { n, bottle, glass, grip } = overGlass(`glass.${man}`, LEAN);
      const was = Number(glass.data.fill);
      expect(glassOn(glass)).toBe(man);
      hold(n, bottle.id, grip, lean(LEAN));
      n.step(90);
      const rows = acts(n);
      lines.push(`${man}: glass ${was.toFixed(3)} to ${Number(glass.data.fill).toFixed(3)}; rows ${rows.map((r) => `${r.h.cue} on ${r.h.on}`).join(", ")}`);
      expect(Number(glass.data.fill), `${man}'s glass is fuller`).toBeGreaterThan(was + 0.1);
      expect(rows.length, `activity rows over ${man}'s glass`).toBe(1);
      expect(rows[0]!.h.cue).toBe("pour.for");
      expect(rows[0]!.h.on).toBe(man);
      expect(rows[0]!.h.id).toBe("whiskey_bottle");
    }
    console.log(`MEASURED the bottle leant 82 degrees over each man's glass for 90 ticks:\n  ${lines.join("\n  ")}`);
  });

  it("beside the glass: a stream 60 mm off the rim's middle fills nothing, lands wet on the felt under the mouth, and no row names a pour", () => {
    const { n, bottle, glass, grip } = overGlass("glass.You", LEAN, [-0.06, 0, 0]);
    const was = Number(glass.data.fill);
    const total = litres(bottle);
    hold(n, bottle.id, grip, lean(LEAN));
    n.step(60);
    const m = mouthPointOf(bottle);
    console.log(`MEASURED the stream 60 mm beside glass.You for 60 ticks: the glass ${was} to ${Number(glass.data.fill)}; wet ${Number(bottle.data.wetL).toFixed(4)} l on the ${String(bottle.data.wetOn)}, ${(Math.hypot(Number(bottle.data.wetX) - m[0], Number(bottle.data.wetZ) - m[2]) * 1000).toFixed(3)} mm from under the mouth, last on tick ${String(bottle.data.wetTick)} of ${n.now() - 1}; activity rows ${acts(n).length}.`);
    expect(Number(glass.data.fill), "the glass's fill").toBe(was);
    expect(bottle.data.wetOn).toBe("felt");
    expect(Math.hypot(Number(bottle.data.wetX) - m[0], Number(bottle.data.wetZ) - m[2]), "the wet against the place under the mouth").toBeLessThan(1e-9);
    expect(bottle.data.wetTick).toBe(n.now() - 1);
    expect(Math.abs(litres(bottle) + Number(bottle.data.wetL) - total), "bottle and wet against the start, litres").toBeLessThan(1e-9);
    expect(acts(n).length, "activity rows").toBe(0);
  });

  it("a sealed beer leant over the glass pours nothing; open, it fills the glass with beer; a broken glass takes nothing", () => {
    const n = night();
    n.step(2);
    const beer = n.buy("bought.1", "beer");
    const glass = thingById(n.world.things, "glass.You")!;
    glass.data.fill = 0;
    const rim = rimOf(glass);
    const grip = gripFor("bought.1", "beer", -deg(100), [rim[0], rim[1] + OVER_RIM_M, rim[2]]);
    beer.data.sealed = true;
    hold(n, beer.id, HIGH, lean(0));
    n.step(20);
    hold(n, beer.id, grip, lean(-deg(100)));
    n.step(60);
    const spills = n.rows.filter((r) => r.h.what === "spill" && r.h.id === beer.id).length;
    expect(Number(beer.data.fill), "the sealed beer's fill").toBe(SERVE.fill.beer_bottle);
    expect(spills, "spill rows of the sealed beer").toBe(0);
    expect(Number(glass.data.fill), "the glass under the sealed beer").toBe(0);
    beer.data.sealed = false;
    n.step(60);
    const withBeer = Number(glass.data.fill);
    expect(withBeer, "the glass under the open beer").toBeGreaterThan(0.1);
    expect(glass.data.drink, "what the glass holds").toBe("beer");
    expect(acts(n, "pour.own").length, "pour.own rows").toBe(1);
    // RESTATED Dec 15, 2026, 10:38 PM MT: it was "the broken glass's fill stays what it was" (0.208). The first
    // table's stepBroken (acts.ts) now empties whatever is marked broken (a broken glass holds nothing), so what is
    // asked is: empty from the tick after it is broken, and still empty after 60 ticks of the beer's stream on it,
    // while the beer goes on losing drink and what it loses lands wet on the felt.
    glass.data.broken = true;
    const beerWas = litres(beer);
    n.step(1);
    expect(Number(glass.data.fill), "the broken glass's fill on the tick after it broke").toBe(0);
    let took = 0;
    for (let i = 0; i < 59; i++) {
      n.step(1);
      took = Math.max(took, Number(glass.data.fill));
    }
    expect(took, "the most the broken glass held on any of those ticks").toBe(0);
    expect(beerWas, "litres the beer still has when the glass breaks (its fill and what is behind its mouth)").toBeGreaterThan(0);
    expect(litres(beer), "the beer goes on losing drink, litres").toBeLessThan(beerWas);
    console.log(`MEASURED a bought beer leant 100 degrees over the emptied glass.You: sealed 60 ticks, fill ${SERVE.fill.beer_bottle} kept, ${spills} spill rows, glass 0; open 60 ticks, glass ${withBeer.toFixed(3)} of ${String(glass.data.drink)}; the glass broken 60 ticks, glass ${Number(glass.data.fill).toFixed(3)}, wet on the ${String(beer.data.wetOn)}.`);
    expect(Number(glass.data.fill), "the broken glass's fill").toBe(0);
    expect(beer.data.wetOn).toBe("felt");
  });
});
