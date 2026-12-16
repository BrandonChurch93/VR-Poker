// WHAT THE TABLES SAY OF A THING, HEARD (the lead's B8126 and B8164, Dec 15, 2026: "Table 21 takes short pour and
// peanut shell, table 20 the caps and glass/bottle breaks ... Coordinate names, test crunch"; "check all remaining
// sound triggers ... using only already shipped assets").
//
// WHAT IS ASKED: the table's OWN step writes the rows (no row is made up here) and the sound's step, after it on the
// same world, writes one sound for each: a glass, the whiskey bottle and a beer broken (glass.smash, bottle.smash,
// beer.smash), each once and with no second sound of that landing; a beer taken from the case (beer.crate, once); its
// cap off (beer.cap, once); a shell cracked and then eaten (peanut.crack once, then peanut.crunch once); a short pour
// (pour.short once: the stream stops on that tick, and no pour.end and no pour.glug beside it).
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how any of it sounds; the hands' own system (a wrist and a pinch are
// set by hand, as tests/table.breaks, table.beercap and table.shortpour set them). Ticks and rows are asserted;
// nothing is timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Quat, type SoundEvent, type Thing, type Vec3, type World } from "../src/core/world";
import { BEER, HAND, POUR, TABLE, capPointOf, kindOf, letFly, litresOf, makeThing, mouthPointOf, rimOf, system as tableSystem, thingById } from "../src/scenes/table";
import { CRACK } from "../src/scenes/table/crack";
import { mouthOf, peanutsOf } from "../src/scenes/table/peanut";
import { createSoundSystem } from "../src/sound/system";
import { cueOf, unheardActivities } from "../src/sound/things";

const clock = clockNumbers();
/** The table's system and the sound's on one world, the table first: every row is the table's own. */
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const sound = createSoundSystem({ gameSounds: false });
  tableSystem.init(world, ctx);
  sound.init?.(world, ctx);
  let tick = 0;
  const said: { tick: number; cue: string; id: string }[] = [];
  const whats: { tick: number; what: string; id: string; speed: number }[] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      const inputs = stillInputs(tick, config);
      tableSystem.step(world, inputs, tick, ctx);
      for (const r of world.things.happened) {
        const cue = cueOf(r);
        if (cue !== null) said.push({ tick, cue, id: r.id });
        else whats.push({ tick, what: r.what, id: r.id, speed: r.speed });
      }
      sound.step(world, inputs, tick, ctx);
    }
  };
  /** Every row of the sound's log but the four beds of tick 0. */
  const heard = (): string[] => world.sound.events.filter((e: SoundEvent) => !e.id.startsWith("bed.")).map((e: SoundEvent) => `${e.tick} ${e.action} ${e.id}`);
  const cues = (cue: string) => said.filter((s) => s.cue === cue);
  return { world, things: world.things, step, said, whats, heard, cues, now: () => tick };
};
type Night = ReturnType<typeof night>;
const UP: Quat = [0, 0, 0, 1];
const setHand = (world: World, side: HandSide, grip: Vec3, holds: string | null, pinch = holds ? 1 : 0, q: Quat = UP) => {
  const o = HAND.gripOffset;
  const x = q[0], w = q[3];
  const oy = o[1] * (1 - 2 * x * x) - o[2] * 2 * x * w;
  const oz = o[1] * 2 * x * w + o[2] * (1 - 2 * x * x);
  world.hands[side].wrist = { p: [grip[0] - o[0], grip[1] - oy, grip[2] - oz], q };
  world.hands[side].holds = holds;
  world.hands[side].pinch = pinch;
};

const lean = (rad: number): Quat => [Math.sin(rad / 2), 0, 0, Math.cos(rad / 2)];
/** The ticks, after `from`, on which the table says the thing landed or hit with a speed. */
const comesDownAfter = (n: Night, id: string, from: number): number[] => n.whats.filter((w) => w.id === id && w.tick > from && (w.what === "landed" || w.what === "hit") && w.speed > 0).map((w) => w.tick);

/**
 * THE WHOLE ONE A MAN TOSSES BACK (the lead's B8537 and B8544, Dec 16, 2026; src/sound/things.ts, TOSSED_BACK;
 * tests/sound.tossedback.test.ts holds the rule). A glass or the house's bottle that broke is cleared by the table
 * and comes back whole from the nearest man's hand (`came_back`); on the first tick it is at rest at its place it
 * is heard set down, once. This file held "nothing else" of a broken thing before that ruling and stepped past the
 * coming back: it now holds that the one row after the break is that set-down and no other, that the table said
 * `came_back` of the thing before it, that every landing of what was left of the broken one lies before the
 * coming back and is silent, and that the thing is whole and on the table at that tick.
 */
const tossedBack = (n: Night, id: string, smashTick: number, setDown: string): { back: number; down: number } => {
  const back = n.whats.filter((w) => w.id === id && w.what === "came_back" && w.tick > smashTick).map((w) => w.tick);
  expect(back.length, `the table's came_back rows of ${id} after its break`).toBe(1);
  const rows = n.world.sound.events.filter((e: SoundEvent) => !e.id.startsWith("bed.") && e.tick > smashTick);
  expect(rows.map((e: SoundEvent) => `${e.action} ${e.id}`), `the sound's rows after the break of ${id}`).toEqual([`play ${setDown}`]);
  const down = rows[0]!.tick;
  expect(down).toBeGreaterThan(back[0]!);
  // within the shop's own time for a thing to be back at its place, and a tick for the sound's step
  expect(down - back[0]!).toBeLessThanOrEqual(Math.round(config.shop.returnSeconds * config.clock.tickHz) + 1);
  // what was left of the broken one came down before the table cleared it: all of that is silent
  for (const t of comesDownAfter(n, id, smashTick)) expect(t, `a landing of what is left of ${id}`).toBeLessThan(back[0]!);
  const thing = thingById(n.things, id)!;
  expect(thing.data?.broken === true, `${id} is whole again`).toBe(false);
  expect(thing.where).toBe("table");
  return { back: back[0]!, down };
};

describe("a glass or a bottle the table breaks is heard once, as its break", () => {
  it("the player's glass let fall to the floor: glass.smash on the tick the table says it, and nothing else of the broken glass, though what is left of it comes down again; the whole one a man tosses back is set down once (B8537)", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    glass.p = [-0.3, TABLE.feltY + 0.05, 1.3];
    letFly(glass, [0, 0, 0]);
    n.step(400);
    const smash = n.cues("glass.smash");
    expect(smash.map((s) => s.id)).toEqual(["glass.You"]);
    const whole = tossedBack(n, "glass.You", smash[0]!.tick, "glass.down_felt");
    expect(n.heard()).toEqual([`${smash[0]!.tick} play glass.smash`, `${whole.down} play glass.down_felt`]);
    const again = comesDownAfter(n, "glass.You", smash[0]!.tick);
    expect(again.length, "landings of the broken glass after the break (each was a glass.bounce before it was held silent)").toBeGreaterThan(0);
    expect([...unheardActivities(n.world)]).toEqual([]);
    console.log(`MEASURED the glass on the floor: glass.smash on tick ${smash[0]!.tick}; what is left came down again on ticks ${again.join(", ")}, silent; the table's came_back on tick ${whole.back}, the whole glass set down on tick ${whole.down}; the sound's rows: ${n.heard().join("; ")}`);
  });

  it("the player's glass brought down on the felt at 5 m/s: glass.smash, and no glass set down when what is left of it comes to rest; the whole one a man tosses back is set down once (B8537)", () => {
    const n = night();
    n.step(5);
    const glass = thingById(n.things, "glass.You")!;
    glass.p = [glass.p[0], glass.p[1] + 0.3, glass.p[2]];
    letFly(glass, [0, -5, 0]);
    n.step(400);
    const smash = n.cues("glass.smash");
    expect(smash.length).toBe(1);
    const whole = tossedBack(n, "glass.You", smash[0]!.tick, "glass.down_felt");
    expect(n.heard()).toEqual([`${smash[0]!.tick} play glass.smash`, `${whole.down} play glass.down_felt`]);
    const again = comesDownAfter(n, "glass.You", smash[0]!.tick);
    expect(again.length, "landings of the broken glass after the break").toBeGreaterThan(0);
    console.log(`MEASURED the glass on the felt at 5 m/s: glass.smash on tick ${smash[0]!.tick}; came down again on ticks ${again.join(", ")}, silent; came_back on tick ${whole.back}, the whole glass set down on tick ${whole.down}`);
  });

  it("the whiskey bottle thrown at the wall at 6 m/s: bottle.smash once, and the whole one a man tosses back set down once (B8537); a bought beer let fall to the floor: beer.smash once and nothing after (a bought one stays broken); the table says no bottle.smash of a beer", () => {
    const b = night();
    b.step(5);
    const bottle = thingById(b.things, "whiskey_bottle")!;
    bottle.p = [1.2, 1.2, 0.3];
    letFly(bottle, [6, 0.5, 0]);
    b.step(400);
    const smash = b.cues("bottle.smash");
    expect(smash.map((s) => s.id)).toEqual(["whiskey_bottle"]);
    const whole = tossedBack(b, "whiskey_bottle", smash[0]!.tick, "bottle.down");
    expect(b.heard()).toEqual([`${smash[0]!.tick} play bottle.smash`, `${whole.down} play bottle.down`]);
    expect([...unheardActivities(b.world)]).toEqual([]);
    const c = night();
    c.step(5);
    const beer = makeThing(c.things, "beer_bottle", [-0.3, TABLE.feltY + 0.2, 1.3], { id: "bought.3", owner: "You", data: { bought: "bought.3", item: "beer", fill: 1 } });
    letFly(beer, [0, 0, 0]);
    c.step(400);
    const beerSmash = c.cues("beer.smash");
    expect(beerSmash.map((s) => s.id)).toEqual(["bought.3"]);
    expect(c.cues("bottle.smash")).toEqual([]);
    expect(c.heard()).toEqual([`${beerSmash[0]!.tick} play beer.smash`]);
    console.log(`MEASURED the whiskey bottle at the wall: bottle.smash on tick ${smash[0]!.tick}, came down again on ticks ${comesDownAfter(b, "whiskey_bottle", smash[0]!.tick).join(", ") || "none"}, silent, came_back on tick ${whole.back}, the whole bottle set down on tick ${whole.down}; the bought beer on the floor: beer.smash on tick ${beerSmash[0]!.tick}`);
  });
});

describe("a beer taken from the case and opened", () => {
  it("the hand closes in the case: beer.crate once on the tick the table says beer.take; the opener at its cap: beer.cap once on the tick of beer.pop; the cap comes down as a small metal thing", () => {
    const n = night();
    n.step(5);
    const crate = thingById(n.things, "beer_case")!;
    const top: Vec3 = [crate.p[0], crate.p[1] + kindOf("beer_case").size[1] / 2 + 0.02, crate.p[2]];
    const before = new Set(n.things.list.map((t) => t.id));
    setHand(n.world, "right", top, null, 0);
    n.step(3);
    setHand(n.world, "right", top, null, 1);
    n.step(1);
    const beer = n.things.list.find((t) => t.kind === "beer_bottle" && !before.has(t.id))!;
    expect(beer, "the beer the case gave").toBeDefined();
    setHand(n.world, "right", top, beer.id);
    n.step(2);
    const HELD: Vec3 = [-0.25, 1.05, 0.75];
    for (let i = 1; i <= 30; i++) {
      setHand(n.world, "right", [top[0] + ((HELD[0] - top[0]) * i) / 30, top[1] + ((HELD[1] - top[1]) * i) / 30, top[2] + ((HELD[2] - top[2]) * i) / 30], beer.id);
      n.step(1);
    }
    n.step(10);
    const cap = capPointOf(beer);
    const opener = thingById(n.things, "bottle_opener")!;
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], null, 0);
    n.step(2);
    setHand(n.world, "left", [opener.p[0], opener.p[1], opener.p[2]], "bottle_opener");
    n.step(2);
    setHand(n.world, "left", [cap[0] - 0.02, cap[1], cap[2]], "bottle_opener");
    n.step(Math.round(BEER.popSeconds * clock.tickHz) + 600);
    const take = n.cues("beer.take");
    const pop = n.cues("beer.pop");
    expect(take.map((s) => s.id)).toEqual([beer.id]);
    expect(pop.map((s) => s.id)).toEqual([beer.id]);
    const capThing = n.things.list.find((t) => t.kind === "cap" && t.data.from === beer.id)!;
    const lands = n.whats.filter((w) => w.id === capThing.id && w.what === "landed" && w.speed > 0);
    expect(lands.length, "the cap's landings with a speed").toBeGreaterThan(0);
    const heard = n.heard();
    expect(heard.slice(0, 2)).toEqual([`${take[0]!.tick} play beer.crate`, `${pop[0]!.tick} play beer.cap`]);
    // The cap's landing: on the floor "another small metal thing hits the floor", on the felt "a small hard thing".
    expect(heard.length).toBe(3);
    expect(heard[2]).toMatch(new RegExp(`^${lands[0]!.tick} play drop\\.(metal_floor|felt)$`));
    expect([...unheardActivities(n.world)]).toEqual([]);
    console.log(`MEASURED a beer from the case: beer.take and beer.crate on tick ${take[0]!.tick}; beer.pop and beer.cap on tick ${pop[0]!.tick}; the cap ${capThing.id} landed on tick ${lands[0]!.tick} at ${lands[0]!.speed.toFixed(2)} m/s: ${heard[2]}`);
  });
});

describe("a shell cracked and a peanut eaten", () => {
  it("a peanut from the bowl brought to the player's mouth: peanut.bowl, then peanut.crack on the tick the table says the crack, then peanut.crunch on the tick it is eaten; each once", () => {
    const n = night();
    n.step(2);
    const bowl = n.things.list.find((t) => t.kind === "peanut_bowl")!;
    setHand(n.world, "right", [bowl.p[0], bowl.p[1] + 0.03, bowl.p[2]], null, 0);
    n.step(2);
    const had = new Set(peanutsOf(n.things).map((t) => t.id));
    n.world.hands.right.pinch = 1;
    n.step(1);
    const made = peanutsOf(n.things).filter((t) => !had.has(t.id));
    expect(made.length, "peanuts made by one closing in the bowl").toBe(1);
    const nut: Thing = made[0]!;
    n.world.hands.right.holds = nut.id;
    n.step(1);
    const mouth = mouthOf(n.world);
    const from: Vec3 = [mouth[0] + 0.1, mouth[1] - 0.4, mouth[2] - 0.3];
    setHand(n.world, "right", from, nut.id);
    n.step(60);
    expect(n.cues("peanut.crack"), `held ${CRACK.nearM} m and more from his mouth`).toEqual([]);
    for (let i = 1; i <= 40 && nut.where !== "away"; i++) {
      const u = i / 40;
      setHand(n.world, "right", [from[0] + (mouth[0] - from[0]) * u, from[1] + (mouth[1] - from[1]) * u, from[2] + (mouth[2] - from[2]) * u], nut.id);
      n.step(1);
    }
    n.step(120);
    const crack = n.cues("peanut.crack");
    const eaten = n.whats.filter((w) => w.what === "eaten" && w.id === nut.id);
    expect(crack.map((s) => s.id)).toEqual([nut.id]);
    expect(eaten.length).toBe(1);
    expect(eaten[0]!.tick).toBeGreaterThan(crack[0]!.tick);
    expect(n.heard()).toEqual([`${Number(nut.data.madeAt)} play peanut.bowl`, `${crack[0]!.tick} play peanut.crack`, `${eaten[0]!.tick} play peanut.crunch`]);
    console.log(`MEASURED a peanut: peanut.bowl on tick ${String(nut.data.madeAt)}, peanut.crack on tick ${crack[0]!.tick}, peanut.crunch on tick ${eaten[0]!.tick} (${eaten[0]!.tick - crack[0]!.tick} ticks after the crack)`);
  });
});

describe("a short pour", () => {
  it("a splash of 0.01 l into the player's glass: the stream, then on the tick the table says pour.short the stream's stop and pour.short, and no pour.end and no pour.glug; the pour after it has its glug and its end", () => {
    const LEAN = (-82 * Math.PI) / 180;
    const HIGH: Vec3 = [0.0, 1.25, 0.75];
    /** Where the grip must be for the bottle's mouth to stand at `at` at the lean: read off a night of its own (as tests/table.shortpour.test.ts). */
    const gripFor = (at: Vec3): Vec3 => {
      const g = night();
      g.step(2);
      const t = thingById(g.things, "whiskey_bottle")!;
      t.data.fill = 0;
      setHand(g.world, "right", HIGH, t.id, 1, lean(0));
      g.step(20);
      setHand(g.world, "right", HIGH, t.id, 1, lean(LEAN));
      g.step(3);
      const m = mouthPointOf(t);
      return [HIGH[0] + at[0] - m[0], HIGH[1] + at[1] - m[1], HIGH[2] + at[2] - m[2]];
    };
    const n = night();
    n.step(2);
    const bottle = thingById(n.things, "whiskey_bottle")!;
    const glass = thingById(n.things, "glass.You")!;
    const rim = rimOf(glass);
    const grip = gripFor([rim[0], rim[1] + 0.08, rim[2]]);
    setHand(n.world, "right", HIGH, bottle.id, 1, lean(0));
    n.step(20);
    const litres = () => Number(glass.data.fill) * litresOf(glass.kind);
    const pour = (l: number): number => {
      const was = litres();
      setHand(n.world, "right", grip, bottle.id, 1, lean(LEAN));
      for (let i = 0; i < 600 && litres() - was < l - 1e-9; i++) n.step(1);
      setHand(n.world, "right", HIGH, bottle.id, 1, lean(0));
      return Number(bottle.data.pourInTick);
    };
    const lastIn = pour(0.01);
    n.step(180);
    const short = n.cues("pour.short");
    expect(short.map((s) => s.id)).toEqual([bottle.id]);
    expect(short[0]!.tick - lastIn, "ticks from the last drink in to the table's row").toBe(Math.round(POUR.shortSeconds * clock.tickHz));
    const first = n.heard();
    expect(first.length).toBe(3);
    expect(first[0]).toMatch(/^\d+ play pour\.stream$/);
    expect(first.slice(1)).toEqual([`${short[0]!.tick} stop pour.stream`, `${short[0]!.tick} play pour.short`]);
    expect(n.cues("pour.own")).toEqual([]);
    // The pour after it is a long one: its glug on the tick the table names it, its end after the hold, no second short.
    pour(0.05);
    n.step(180);
    const own = n.cues("pour.own");
    expect(own.length).toBe(1);
    expect(n.cues("pour.short").length).toBe(1);
    const second = n.heard().slice(3);
    expect(second.length).toBe(4);
    expect(second[0]).toMatch(/^\d+ play pour\.stream$/);
    expect(second[1]).toBe(`${own[0]!.tick} play pour.glug`);
    expect(second[2]).toMatch(/^\d+ stop pour\.stream$/);
    expect(second[3]).toBe(second[2]!.replace("stop pour.stream", "play pour.end"));
    expect([...unheardActivities(n.world)]).toEqual([]);
    console.log(`MEASURED a short pour: last drink in on tick ${lastIn}; ${first.join("; ")}. The pour after: ${second.join("; ")}`);
  });
});
