// WHAT THE SHOP SAYS OF THE PLAYER'S LIGHTER AND CIGAR, HEARD (the lead's B8126: "shop takes cigar and lighter";
// B8127: "`lighter.open` on the tick the flame comes up"; the shop's 3f2f50467933).
//
// WHAT IS ASKED:
//   1. In a night of the page's own systems, played by the hands' scripted source: a lighter is bought, the left hand
//      takes it and closes its index finger on it twice. On the tick world.shop.lighterLit turns true the sound's log
//      holds one lighter.open (the shop's row, "the lid flips open") and one lighter.strike (stepLighter, "the wheel is
//      struck and the flame catches"), and the flame's loop; held on, no second of either. The table's own lighter
//      the same way: the wheel and the flame; as many lids as the shop said (MEASURED Dec 15, 2026: none; the shop's
//      row looks its lighter up by `data.bought`, which the table's own has not: the shop's to mend, not the sound's).
//   2. The shop's own step of the cigar (cigarStep) and its own engine (cigarOfTick, syncWorld) write the rows; the
//      sound's step on the same world writes one cigar.cut on the tick it is cut, at the mouth end, and one cigar.light
//      on the tick it is lit, at the foot. No row is made up here.
//   3. The same world on: the lit foot brought within the shop's own CIGAR.ashtrayM of the ashtray; the shop puts it
//      out (it says no cue) and the sound writes one cigar.ash on that tick, at the ashtray (B8468: "keep all genuine
//      ashtray events"). Lit again and put out by the extinguisher's blast: no ash.
//
// WHAT THIS DOES NOT SHOW: the page, a speaker, how any of it sounds. In 2 the things and the hands are set by hand,
// as tests/shop.cigar.test.ts sets them (the night that plays the cigar by hands is tests/sound.cigarhands.test.ts), and this file empties
// world.things.happened at the start of a tick as the table's step does. Ticks and rows are asserted; nothing is
// timed. MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type HandSide, type Inputs, type InputSource, type Thing, type Vec3, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cigarEndsOf, cigarStep, newCigarMemory } from "../src/shop/cigar";
import { createShopEngine } from "../src/shop/engine";
import { createSoundSystem } from "../src/sound/system";
import { CIGAR_OUT_ID, unheardActivities } from "../src/sound/things";

/** A night by the hands' scripted source: `press` once on step 30; the left hand takes the lighter `pick` finds and closes its index finger on it twice. */
const flicked = (press: string | null, pick: (w: World, before: Set<string>) => string | null) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let work: { from: number; ticks: number } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (press !== null && n === 30) inputs.presses.push(press);
      if (work && n >= work.from && n < work.from + work.ticks) {
        // The index finger open, closed, open, closed, open, open: sixths of the stay (as tests/shop.lightershut.test.ts).
        const h = (n - work.from) / work.ticks;
        inputs.hands.left.pinch = h < 2 / 3 && Math.floor(h * 6) % 2 === 1 ? 1 : 0;
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const lit: number[] = [];
  const said: number[] = [];
  let was = false;
  const play = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      const tick = world.tick;
      night.engine.step(1);
      const now = world.shop.lighterLit === true;
      if (now && !was) lit.push(tick);
      was = now;
      for (const h of world.things.happened as readonly { what: string; cue?: string }[]) if (h.what === "activity" && h.cue === "lighter.open") said.push(tick);
    }
  };
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    play(1);
    id = pick(world, before);
  }
  expect(id, "no lighter to take in 2,400 ticks").not.toBeNull();
  play(120);
  hands.add([{ do: "take", hand: "left", thing: id! }]);
  play(150);
  expect(world.hands.left.holds, "the left hand holds the lighter").toBe(id);
  work = { from: n, ticks: 60 };
  play(180);
  const of = (sound: string) => world.sound.events.filter((e) => e.id === sound).map((e) => `${e.tick} ${e.action}`);
  return { id: id!, lit, said, of };
};

describe("the lighter's lid, in a night played by the hands", () => {
  it("a bought lighter, taken and flicked by two closings of the index finger: the shop says lighter.open once, and lighter.open and lighter.strike play once each on the tick the flame comes up", () => {
    const got = flicked("shop.buy:lighter", (w, before) => w.things.list.find((t) => !before.has(t.id) && t.kind === "lighter" && t.asleep)?.id ?? null);
    console.log(`MEASURED a bought lighter by hands (night.later, seed 1987): ${got.id}; lighterLit turned true on ${got.lit.join(", ") || "none"}; the shop's lighter.open rows on ${got.said.join(", ") || "none"}; lighter.open ${got.of("lighter.open").join(", ") || "none"}; lighter.strike ${got.of("lighter.strike").join(", ") || "none"}; lighter.flame ${got.of("lighter.flame")[0]}`);
    expect(got.lit.length, "the flame came up once").toBe(1);
    const litOn = got.lit[0]!;
    expect(got.said, "the shop's lighter.open rows").toEqual([litOn]);
    expect(got.of("lighter.open")).toEqual([`${litOn} play`]);
    expect(got.of("lighter.strike")).toEqual([`${litOn} play`]);
    expect(got.of("lighter.flame")[0]).toBe(`${litOn} play`);
    expect(got.of("lighter.close")).toEqual([]);
  }, 120000);

  it("the table's own lighter, the same way: the wheel and the flame once on the tick it is lit; whether the shop says its lid is printed, not asked (the shop's row names a bought thing)", () => {
    const got = flicked(null, (w) => (w.things.list.find((t) => t.id === "lighter" && t.asleep) ? "lighter" : null));
    console.log(`MEASURED the table's own lighter by hands (night.later, seed 1987): lighterLit turned true on ${got.lit.join(", ") || "none"}; the shop's lighter.open rows on ${got.said.join(", ") || "none"}; lighter.open ${got.of("lighter.open").join(", ") || "none"}; lighter.strike ${got.of("lighter.strike").join(", ") || "none"}`);
    expect(got.lit.length, "the flame came up once").toBe(1);
    const litOn = got.lit[0]!;
    expect(got.of("lighter.strike")).toEqual([`${litOn} play`]);
    expect(got.of("lighter.flame")[0]).toBe(`${litOn} play`);
    // As many lids as the shop said, each on its tick: none made up, none dropped.
    expect(got.of("lighter.open")).toEqual(got.said.map((t) => `${t} play`));
  }, 120000);
});

describe("the player's cigar, by the shop's own step and engine", () => {
  it("the cutter worked at the mouth end: cigar.cut once on that tick, there; the foot in a lit lighter's flame: cigar.light once on that tick, there", () => {
    const clock = clockNumbers();
    const world: World = emptyWorld(config, config.seed);
    const ctx: Ctx = { config, random: createRandom(config.seed), clock };
    const sound = createSoundSystem({ gameSounds: false });
    sound.init?.(world, ctx);
    const thing = (id: string, kind: string, p: Vec3, data: Thing["data"] = {}): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data }) as Thing;
    const list = world.things.list as Thing[];
    list.push(thing("cigar_box", "cigar_box", [0.717, 0.72, 0.697]), thing("cigar_cutter", "cigar_cutter", [0.557, 0.7, 0.866]), thing("ashtray", "ashtray", [-0.152, 0.77, 0.182]), thing("bought.1", "lighter", [0.2, 0.77, 0.3], { bought: "bought.1", item: "lighter" }));
    const cigar = thing("made.1", "cigar", [0.3, 0.9, 0.4], { made: "made.1", from: "cigar_box" });
    list.push(cigar);
    const engine = createShopEngine();
    const mem = newCigarMemory();
    const pinch: Record<HandSide, number> = { left: 0, right: 0 };
    let tick = 0;
    let cursor = 0;
    const cues: { tick: number; cue: string; at: Vec3 }[] = [];
    const step = () => {
      tick++;
      world.tick = tick;
      (world.things.happened as unknown[]).length = 0; // as the table's step does at the start of a tick
      const inputs = stillInputs(tick, config);
      inputs.hands.left.pinch = pinch.left;
      inputs.hands.right.pinch = pinch.right;
      engine.tick = tick;
      const out = cigarStep(world, inputs, tick, mem, false);
      engine.cigarOfTick(out);
      cursor = engine.syncWorld(world, cursor);
      for (const h of world.things.happened as readonly { what: string; cue?: string; at: Vec3 }[]) if (h.what === "activity" && h.cue) cues.push({ tick, cue: h.cue, at: h.at });
      sound.step(world, inputs, tick, ctx);
      return out;
    };
    const hold = (side: HandSide, id: string, p: Vec3) => {
      world.hands[side].holds = id;
      const t = list.find((x) => x.id === id)!;
      t.p = p;
      t.heldBy = side;
      t.where = "hand" as Thing["where"];
      (world.hands[side] as { gripBlend: number }).gripBlend = 1; // the grip has settled (the shop cuts with no hand still closing on the cutter)
    };
    step();
    const ends = cigarEndsOf(world, cigar)!;
    // The cutter at the mouth end, its index finger closing anew: cut.
    hold("right", "cigar_cutter", ends.mouth);
    step();
    pinch.right = 1;
    const cut = step();
    const cutTick = tick;
    expect(cut.state?.cut, "the shop says it is cut").toBe(true);
    pinch.right = 0;
    step();
    pinch.right = 1;
    step();
    pinch.right = 0;
    // The foot 50 mm over a lit lighter a hand holds: lit.
    world.shop.lighterLit = true;
    hold("left", "bought.1", [ends.foot[0], ends.foot[1] - 0.05, ends.foot[2]]);
    const lit = step();
    const litTick = tick;
    expect(lit.lighted, "the shop says it is lit").toBe(true);
    for (let i = 0; i < 30; i++) step();
    expect(cues.filter((c) => c.cue.startsWith("cigar.")).map((c) => `${c.tick} ${c.cue}`), "the shop's own rows").toEqual([`${cutTick} cigar.cut`, `${litTick} cigar.light`]);
    const heard = world.sound.events.filter((e) => e.id.startsWith("cigar.")).map((e) => `${e.tick} ${e.action} ${e.id}`);
    expect(heard).toEqual([`${cutTick} play cigar.cut`, `${litTick} play cigar.light`]);
    const at = (id: string) => world.sound.events.find((e) => e.id === id)!.at;
    expect(at("cigar.cut"), "at the mouth end").toEqual([ends.mouth[0], ends.mouth[1], ends.mouth[2]]);
    expect(at("cigar.light"), "at the foot").toEqual([ends.foot[0], ends.foot[1], ends.foot[2]]);
    expect([...unheardActivities(world)]).toEqual([]);
    console.log(`MEASURED the cigar: the shop said cigar.cut on tick ${cutTick} and cigar.light on tick ${litTick}; the sound's rows: ${heard.join("; ")}`);

    // 3. THE LIT CIGAR PRESSED OUT IN THE ASHTRAY (the lead's B8468: "keep all genuine ashtray events"). The shop puts
    // it out where the lit foot is within its own CIGAR.ashtrayM of the ashtray and says no cue; the sound hears the
    // shop's state go out with the foot there: one cigar.ash on that tick, at the ashtray. Lit again and put out by
    // the extinguisher's blast away from the ashtray: no ash.
    expect(world.shop.cigar?.lit, "lit before it is pressed out").toBe(true);
    const tray = list.find((t) => t.id === "ashtray")!;
    const foot = cigarEndsOf(world, cigar)!.foot;
    // The cigar moved so that its foot is 20 mm over the ashtray's middle (the lighter put away first: no flame at it).
    world.shop.lighterLit = false;
    const away: Vec3 = [cigar.p[0], cigar.p[1], cigar.p[2]];
    cigar.p = [cigar.p[0] + tray.p[0] - foot[0], cigar.p[1] + tray.p[1] + 0.02 - foot[1], cigar.p[2] + tray.p[2] - foot[2]];
    const out = step();
    const outTick = tick;
    expect(out.state?.lit, "the shop says it is out").toBe(false);
    for (let i = 0; i < 30; i++) step();
    const ash = () => world.sound.events.filter((e) => e.id === CIGAR_OUT_ID).map((e) => `${e.tick} ${e.action}`);
    expect(ash(), "one ash, on the tick it went out").toEqual([`${outTick} play`]);
    expect(world.sound.events.find((e) => e.id === CIGAR_OUT_ID)!.at, "at the ashtray").toEqual([tray.p[0], tray.p[1], tray.p[2]]);
    // Lit again away from the ashtray, then put out by the blast: the shop's `doused`, and the room's blast held.
    cigar.p = away;
    world.shop.lighterLit = true;
    const again = cigarEndsOf(world, cigar)!.foot;
    hold("left", "bought.1", [again[0], again[1] - 0.05, again[2]]);
    expect(step().lighted, "lit again").toBe(true);
    world.shop.lighterLit = false;
    step();
    (world.shop as { blast: unknown }).blast = { since: tick, until: null };
    tick++;
    world.tick = tick;
    (world.things.happened as unknown[]).length = 0;
    const inputs = stillInputs(tick, config);
    engine.tick = tick;
    const doused = cigarStep(world, inputs, tick, mem, true);
    engine.cigarOfTick(doused);
    cursor = engine.syncWorld(world, cursor);
    (world.shop as { blast: unknown }).blast = { since: tick, until: null };
    sound.step(world, inputs, tick, ctx);
    expect(doused.state?.lit, "the blast put it out").toBe(false);
    expect(ash(), "the blast is no ash in the glass").toEqual([`${outTick} play`]);
    console.log(`MEASURED the cigar put out: pressed in the ashtray on tick ${outTick}, cigar.ash ${ash().join(", ")}; doused on tick ${tick}, no ash`);
  });
});
