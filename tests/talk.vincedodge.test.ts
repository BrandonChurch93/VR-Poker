// VINCE'S BLOCK OF A DODGED REACH, AND THE TALK'S SILENCE THROUGH IT (the lead's B9181 and B9201, Dec 16, 2026).
//
// kit/13-SHOP.md, section 6: "until the hand is over he dodges or blocks every reach toward him, as the first row
// of the table has a man do with a fast fist. He says nothing."
//
// What the rows hold:
//   1. the shop says one row for one attempt (world.shop.vinceDodged), for one step, and none for an act the temper
//      counts as the same act, for a thing that is no reach, or once the hand is over;
//   2. in a night, each attempt gives his open palm (the gesture H1.05 that a fast fist already has) once, and a
//      reach that comes while the palm stands gives no second one;
//   3. the dodged reaches change nothing else: two nights that differ only in the dodged reaches have the same
//      lines, the same sounds, the same events of the game and the same three men but for Vince's one field
//      `gesture`, on every tick;
//   4. dodging by itself moves nothing: a night with the flag up and no reach has no palm on any tick.
//
// THE INPUT. A night is the page's own capture night (startNight, preset night.first) and every reach is the page's
// own press "shop.hands:{...}" in the night's script (src/shop/gags.ts, handsPress): the shop's system gives it to
// the engine's handOnMan, the same call a hand that lands on him is given to (src/shop/system.ts). No field of the
// world is written by this file. By ticks; nothing waits on the wall clock.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { DODGE_GESTURE, DODGE_WAIT_STEPS, noteDodge, palmTicks } from "../src/scenes/men/dodge";
import { stepGesture } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { createShopEngine, secondsToTicks } from "../src/shop";
import { handsPress } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const GAP = secondsToTicks(config.talk.betweenCausesSeconds) + 1;

describe("the shop says a dodged reach once, for one step", () => {
  /** An engine whose Vince is at his last step with nothing to take: three slaps, each its own act. */
  const dodging = () => {
    const shop = createShopEngine({ wallet: { looseStacks: 3, rolls: 0, potDollars: 50 } });
    const world = emptyWorld(config, 1987);
    for (let i = 0; i < 3; i++) {
      shop.handOnMan({ kind: "slap", man: "Vince" });
      shop.syncWorld(world);
      shop.advanceTicks(GAP);
    }
    return { shop, world };
  };

  it("the slaps that bring him to his last step are no dodged reach: they land, and no row is said", () => {
    const shop = createShopEngine({ wallet: { looseStacks: 3, rolls: 0, potDollars: 50 } });
    const world = emptyWorld(config, 1987);
    for (let i = 0; i < 3; i++) {
      const r = shop.handOnMan({ kind: "slap", man: "Vince" }).resolutions[0]!;
      expect(r.raisedEvents).toContain("hands.slap.vince");
      shop.syncWorld(world);
      expect(world.shop.vinceDodged).toBeUndefined();
      shop.advanceTicks(GAP);
    }
    expect(shop.temper.vinceDodgingThisHand).toBe(true);
  });

  it("a slap, a pat, a fist, the lighter's flame: each is one row with its own name and tick, gone on the next step", () => {
    const { shop, world } = dodging();
    const reaches: [string, () => unknown][] = [
      ["hands.slap.vince", () => shop.handOnMan({ kind: "slap", man: "Vince" })],
      ["hands.pat.vince", () => shop.handOnMan({ kind: "pat", man: "Vince" })],
      ["hands.fist.vince", () => shop.handOnMan({ kind: "fist", man: "Vince" })],
      ["use.lighter.flame.vince", () => shop.useItem({ item: "lighter", kind: "flame_at_man", man: "Vince" } as never, { uid: "lighter_1", kind: "lighter" })],
    ];
    for (const [event, reach] of reaches) {
      const raised = shop.raisedEvents.length, sounds = shop.sounds.length;
      const tick = shop.tick;
      reach();
      shop.syncWorld(world);
      expect(world.shop.vinceDodged).toEqual({ event, tick });
      // Nothing for the game, the talk or the sound.
      expect(shop.raisedEvents.length).toBe(raised);
      expect(shop.sounds.length).toBe(sounds);
      shop.advanceTicks(1);
      shop.syncWorld(world);
      expect(world.shop.vinceDodged).toBeUndefined();
      shop.advanceTicks(GAP);
    }
  });

  it("the same reach again inside talk.betweenCausesSeconds is the same act: no second row", () => {
    const { shop, world } = dodging();
    shop.handOnMan({ kind: "slap", man: "Vince" });
    shop.syncWorld(world);
    expect(world.shop.vinceDodged?.event).toBe("hands.slap.vince");
    shop.advanceTicks(GAP - 2);
    const again = shop.handOnMan({ kind: "slap", man: "Vince" }).resolutions[0]!;
    expect(again.debounced).toBe(true);
    shop.syncWorld(world);
    expect(world.shop.vinceDodged).toBeUndefined();
  });

  it("a thing thrown at him is no reach: no row; and once the hand is over a slap lands again and no row is said", () => {
    const { shop, world } = dodging();
    const thrown = shop.handOnMan({ kind: "throw_other", man: "Vince" }).resolutions[0]!;
    expect(thrown.dodgedByVince).toBe(false);
    shop.syncWorld(world);
    expect(world.shop.vinceDodged).toBeUndefined();
    shop.advanceTicks(GAP);
    shop.onHandEnd();
    expect(shop.temper.vinceDodgingThisHand).toBe(false);
    const lands = shop.handOnMan({ kind: "slap", man: "Vince" }).resolutions[0]!;
    expect(lands.raisedEvents).toContain("hands.slap.vince");
    shop.syncWorld(world);
    expect(world.shop.vinceDodged).toBeUndefined();
  });
});

describe("Vince's scene asks for the palm only for a row of the step before, and takes nothing from another act", () => {
  const man = () => emptyWorld(config, 1987).men.Vince;
  const shopOf = (row?: { event: string; tick: number }) => ({ shop: { ...emptyWorld(config, 1987).shop, ...(row ? { vinceDodged: row } : {}) } });

  it("a row of the step before: the fist's own row, once", () => {
    const s = man();
    expect(noteDodge(s, shopOf({ event: "hands.slap.vince", tick: 99 }), 100, 101, K)).toBe(true);
    expect(s.gesture).toEqual({ id: DODGE_GESTURE, cue: 101, until: 101 + DODGE_WAIT_STEPS * K });
  });

  it("no row, or an older row: nothing", () => {
    const s = man();
    expect(noteDodge(s, shopOf(), 100, 101, K)).toBe(false);
    expect(noteDodge(s, shopOf({ event: "hands.slap.vince", tick: 97 }), 100, 101, K)).toBe(false);
    expect(s.gesture).toBeUndefined();
  });

  it("a gesture that stands or waits, a touch that waits, a thing he takes, a catch: each keeps its turn", () => {
    const row = { event: "hands.slap.vince", tick: 99 };
    const standing = man();
    standing.gesture = { id: DODGE_GESTURE, cue: 60, until: 60 + DODGE_WAIT_STEPS * K, since: 64 };
    expect(noteDodge(standing, shopOf(row), 100, 101, K)).toBe(false);
    expect(standing.gesture).toEqual({ id: DODGE_GESTURE, cue: 60, until: 60 + DODGE_WAIT_STEPS * K, since: 64 });
    // A stroke of an answer in motion, and the gesture of a line of his that has not begun.
    const moving = man();
    moving.gesture = { id: "H2.04", event: "temper.vince.2", cue: 50, until: 400, since: 96 };
    expect(noteDodge(moving, shopOf(row), 100, 101, K)).toBe(false);
    expect(moving.gesture).toEqual({ id: "H2.04", event: "temper.vince.2", cue: 50, until: 400, since: 96 });
    const ofLine = man();
    ofLine.gesture = { id: "D5.08", cue: 90, until: 300 };
    expect(noteDodge(ofLine, shopOf(row), 100, 101, K)).toBe(false);
    expect(ofLine.gesture).toEqual({ id: "D5.08", cue: 90, until: 300 });
    const touched = man();
    touched.replies = { seen: {}, waiting: [{ event: "hands.hair.vince", id: "H1.14", cue: 90, until: 500 }] };
    expect(noteDodge(touched, shopOf(row), 100, 101, K)).toBe(false);
    const taking = man();
    taking.counter = { id: "clippers.1", man: "Vince", since: 80, away: false, p: [0, 1, 0], source: [0, 1, 0], slot: 0 } as never;
    expect(noteDodge(taking, shopOf(row), 100, 101, K)).toBe(false);
    const catching = man();
    catching.catchMotion = {} as never;
    expect(noteDodge(catching, shopOf(row), 100, 101, K)).toBe(false);
    for (const s of [touched, taking, catching]) expect(s.gesture).toBeUndefined();
  });

  // The lead's B9201, "B": the warning that stands and has not begun gives way, and loses nothing.
  const warning = (until: number) => ({ id: "H2.04", event: "temper.vince.2", cue: 50, until });
  const whole = palmTicks(K);
  it("an answer of his hand that has not begun gives way when the whole palm is over a step before its last tick: it is put back first in line, whole", () => {
    expect(whole).toBe((10 + 6 + 10) * K);
    const s = man();
    s.gesture = warning(101 + whole + K + 1);
    expect(noteDodge(s, shopOf({ event: "hands.slap.vince", tick: 99 }), 100, 101, K)).toBe(true);
    // The palm's clock is begun on this step; its wait is the fist's own.
    expect(s.gesture).toEqual({ id: DODGE_GESTURE, cue: 101, until: 101 + DODGE_WAIT_STEPS * K, since: 101 });
    expect(s.replies?.waiting).toEqual([warning(101 + whole + K + 1)]);
  });

  it("it does not give way when the palm would not be over in time, when another answer waits behind it, or when his hand is not free on this step", () => {
    const row = { event: "hands.slap.vince", tick: 99 };
    const late = man();
    late.gesture = warning(101 + whole + K);
    expect(noteDodge(late, shopOf(row), 100, 101, K)).toBe(false);
    expect(late.gesture).toEqual(warning(101 + whole + K));
    expect(late.replies).toBeUndefined();
    const two = man();
    two.gesture = warning(900);
    two.replies = { seen: {}, waiting: [{ event: "hands.hair.vince", id: "H1.14", cue: 90, until: 500 }] };
    expect(noteDodge(two, shopOf(row), 100, 101, K)).toBe(false);
    expect(two.gesture).toEqual(warning(900));
    expect(two.replies.waiting.length).toBe(1);
    const busy = man();
    busy.gesture = warning(900);
    busy.action = "raise" as never;
    expect(noteDodge(busy, shopOf(row), 100, 101, K)).toBe(false);
    expect(busy.gesture).toEqual(warning(900));
    const waitingMove = man();
    waitingMove.gesture = warning(900);
    waitingMove.busyUntil = 140;
    expect(noteDodge(waitingMove, shopOf(row), 100, 101, K)).toBe(false);
    expect(waitingMove.gesture).toEqual(warning(900));
  });

  it("the system puts the answer in his hand again on the first step the palm is done, before the answer's last tick, as it was", () => {
    const world = emptyWorld(config, 1987);
    const s = world.men.Vince;
    const until = 101 + whole + K + 1;
    s.gesture = warning(until);
    world.shop.vinceDodged = { event: "hands.slap.vince", tick: 99 };
    expect(noteDodge(s, world, 100, 101, K)).toBe(true);
    let back = -1;
    for (let t = 101; t <= until + K && back < 0; t += K) {
      stepGesture(world, "Vince", t, K);
      if (s.gesture?.event === "temper.vince.2") back = t;
      else expect(s.gesture?.id).toBe(DODGE_GESTURE);
    }
    expect(back).toBe(101 + whole + K);
    expect(back).toBeLessThan(until);
    expect(s.gesture).toMatchObject(warning(until));
    expect(s.replies?.waiting).toEqual([]);
  });
});

/** What one tick of a night shows, but for Vince's one field `gesture` and the shop's one row. */
const shown = (world: World, soundsFrom: number): string => {
  const { gesture: _gesture, ...vince } = world.men.Vince;
  const { vinceDodged: _row, ...shop } = world.shop;
  return JSON.stringify({
    game: world.game.happenings, view: world.game.view, started: world.talk.started, speaking: world.talk.speaking,
    sounds: world.sound.events.slice(soundsFrom), sal: world.men.Sal, vince, donnie: world.men.Donnie, shop,
  });
};
interface Reach { tick: number; kind: string }
/** The three slaps that bring him to his last step inside the first hand of night.first, seed 2 (it starts on tick 2078). */
const BRING: Reach[] = [{ tick: 2100, kind: "slap" }, { tick: 2230, kind: "slap" }, { tick: 2360, kind: "slap" }];
const SEED = 2;
const scriptOf = (reaches: Reach[]) => reaches.map((r) => ({ tick: r.tick, presses: [handsPress({ kind: r.kind, man: "Vince" } as never)] }));
/** `plays`: the made-up player plays the hand (the page's autoplay); left out, the player touches no card or stack. */
const nightOf = (reaches: Reach[], plays = false) => {
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", script: scriptOf(reaches), ...(plays ? { autoplay: true } : {}) } as never);
  return { night, world: night.engine.world as World };
};

interface Told {
  /** Each row the shop said, by the tick it stood on. */
  rows: { tick: number; event: string }[];
  /** Each palm: the tick its row was written, the tick it began (or null), the ticks its hand was drawn off its place, its largest share. */
  palms: { cue: number; since: number | null; drawn: number; top: number }[];
  /** The first ticks on which the two nights showed something else, with which part. */
  unlike: string[];
  things: { tick: number; name: string }[];
  linesOfVince: { tick: number; id: string }[];
  handEnded: number | null;
  dodgingFrom: number | null;
}
/** Plays the night with `reaches` beside the night without them, tick for tick, to `until`. */
const playBeside = (reaches: Reach[], until: number): Told => {
  const plain = nightOf(BRING), with_ = nightOf([...BRING, ...reaches]);
  const told: Told = { rows: [], palms: [], unlike: [], things: [], linesOfVince: [], handEnded: null, dodgingFrom: null };
  let a = 0, b = 0;
  while (with_.world.tick < until) {
    plain.night.engine.step(1);
    with_.night.engine.step(1);
    const w = with_.world, tick = w.tick;
    if (shown(plain.world, a) !== shown(w, b) && told.unlike.length < 5) {
      const p = JSON.parse(shown(plain.world, a)) as Record<string, unknown>, q = JSON.parse(shown(w, b)) as Record<string, unknown>;
      told.unlike.push(`${tick}: ${Object.keys(p).filter((key) => JSON.stringify(p[key]) !== JSON.stringify(q[key])).join(",")}`);
    }
    a = plain.world.sound.events.length;
    b = w.sound.events.length;
    // The night without the reaches: dodging alone moves nothing.
    expect(plain.world.shop.vinceDodged).toBeUndefined();
    expect(plain.world.men.Vince.gesture?.id).not.toBe(DODGE_GESTURE);
    if (w.shop.vinceDodged) told.rows.push({ tick, event: w.shop.vinceDodged.event });
    if (w.shop.vinceDodging && told.dodgingFrom === null) told.dodgingFrom = tick;
    for (const e of w.game.happenings) {
      if (e.kind === "thing_done") told.things.push({ tick, name: e.name });
      if (e.kind === "hand_ended" && told.handEnded === null) told.handEnded = tick;
    }
    for (const l of w.talk.started) if (l.speaker === "Vince") told.linesOfVince.push({ tick, id: l.lineId });
    const g = w.men.Vince.gesture;
    if (g?.id === DODGE_GESTURE) {
      let palm = told.palms.find((row) => row.cue === g.cue);
      if (!palm) told.palms.push(palm = { cue: g.cue, since: null, drawn: 0, top: 0 });
      if (g.since != null) palm.since = g.since;
      const pose = linePoseAt(w, "Vince", tick, K);
      if (pose?.id === DODGE_GESTURE && pose.R.share > 0) {
        palm.drawn++;
        palm.top = Math.max(palm.top, pose.R.share);
      }
    }
  }
  return told;
};

describe("in a night, by the page's own presses", () => {
  it("each attempt is blocked by his open palm once; a reach during the palm gives no second one; and nothing else of the night changes", async () => {
    await readTheList();
    // A pat; a slap while the palm for the pat stands; the same slap again 10 ticks on (the same act); a fist later.
    const reaches: Reach[] = [{ tick: 2620, kind: "pat" }, { tick: 2650, kind: "slap" }, { tick: 2660, kind: "slap" }, { tick: 2880, kind: "fist" }];
    const told = playBeside(reaches, 3100);
    expect(told.dodgingFrom).toBe(2362);
    // One row for one attempt, on the step after the press; the slap of 2660 is the act of 2650.
    expect(told.rows).toEqual([
      { tick: 2621, event: "hands.pat.vince" }, { tick: 2651, event: "hands.slap.vince" }, { tick: 2881, event: "hands.fist.vince" },
    ]);
    // Two palms for three attempts: the slap of 2650 came while the pat's palm stood.
    expect(told.palms.map((p) => p.cue)).toEqual([2622, 2882]);
    const whole = (10 + 6 + 10) * K;
    for (const palm of told.palms) {
      expect(palm.since).not.toBeNull();
      expect(palm.since! - palm.cue).toBeLessThanOrEqual(DODGE_WAIT_STEPS * K);
      expect(palm.top).toBe(1);
      expect(palm.drawn).toBeGreaterThan(0);
      expect(palm.drawn).toBeLessThanOrEqual(whole);
    }
    // No dodged reach is an event of the game, and Vince starts no line the other night does not.
    expect(told.things.filter((t) => t.tick > 2362 && t.name.endsWith(".vince"))).toEqual([]);
    expect(told.unlike).toEqual([]);
  });

  it("a reach while his warning stands and has not begun: the palm takes the hand, the warning is first in line, and it stands again before its last tick as it was; nothing else of the night changes", async () => {
    await readTheList();
    const reach: Reach = { tick: 2490, kind: "slap" };
    const plain = nightOf(BRING), with_ = nightOf([...BRING, reach]);
    /** A tick of a night, but for Vince's gesture, the line of his waiting answers, and the shop's row. */
    const rest = (world: World, soundsFrom: number): string => {
      const { gesture: _g, replies, ...vince } = world.men.Vince;
      const { vinceDodged: _row, ...shop } = world.shop;
      return JSON.stringify({
        game: world.game.happenings, view: world.game.view, started: world.talk.started, speaking: world.talk.speaking,
        sounds: world.sound.events.slice(soundsFrom), sal: world.men.Sal, vince, seen: replies?.seen, previous: replies?.previous, donnie: world.men.Donnie, shop,
      });
    };
    let a = 0, b = 0;
    const unlike: number[] = [];
    let stood: unknown = null, palm: { since: number | null; drawn: number; top: number } | null = null, back = -1, gone = -1, plainGone = -1, began = -1, plainBegan = -1;
    const lineWhilePalm: unknown[] = [];
    while (with_.world.tick < 2800) {
      plain.night.engine.step(1);
      with_.night.engine.step(1);
      const w = with_.world, tick = w.tick, g = w.men.Vince.gesture, pg = plain.world.men.Vince.gesture;
      if (rest(plain.world, a) !== rest(w, b)) unlike.push(tick);
      a = plain.world.sound.events.length;
      b = w.sound.events.length;
      if (tick === reach.tick) stood = structuredClone(g);
      if (pg?.event === "temper.vince.2" && pg.since != null && plainBegan < 0) plainBegan = tick;
      if (tick > reach.tick && !pg && plainGone < 0) plainGone = tick;
      if (g?.id === DODGE_GESTURE) {
        palm ??= { since: null, drawn: 0, top: 0 };
        if (g.since != null) palm.since = g.since;
        const pose = linePoseAt(w, "Vince", tick, K);
        if (pose?.id === DODGE_GESTURE && pose.R.share > 0) {
          palm.drawn++;
          palm.top = Math.max(palm.top, pose.R.share);
        }
        lineWhilePalm.push(...structuredClone(w.men.Vince.replies?.waiting ?? []));
      } else if (palm && g?.event === "temper.vince.2") {
        if (back < 0) {
          back = tick;
          // As it was: the same answer, the same cue, the same last tick.
          expect({ id: g.id, event: g.event, cue: g.cue, until: g.until }).toEqual(stood);
          expect(w.men.Vince.replies?.waiting).toEqual([]);
        }
        if (g.since != null && began < 0) began = tick;
      } else if (palm && back >= 0 && !g && gone < 0) gone = tick;
    }
    console.log(`MEASURED a slap pressed on tick ${reach.tick}: the gesture that stood ${JSON.stringify(stood)}; palm ${JSON.stringify(palm)}; the warning stood again on tick ${back}, began ${began < 0 ? "never" : "on " + began}, was gone on tick ${gone}; in the night without the reach it began ${plainBegan < 0 ? "never" : "on " + plainBegan} and was gone on tick ${plainGone}; ticks unlike in the rest: ${unlike.length}`);
    expect(stood).toEqual({ id: "H2.04", event: "temper.vince.2", cue: expect.any(Number), until: expect.any(Number) });
    const until = (stood as { until: number }).until;
    expect(palm).not.toBeNull();
    expect(palm!.since).toBe(reach.tick + 2);
    expect(palm!.top).toBe(1);
    // While the palm stood the warning was the one answer in line, whole.
    expect(new Set(lineWhilePalm.map((r) => JSON.stringify(r)))).toEqual(new Set([JSON.stringify(stood)]));
    expect(back).toBeGreaterThan(reach.tick);
    expect(back).toBeLessThan(until);
    // What became of the warning is what became of it in the night without the reach.
    expect(began).toBe(plainBegan);
    expect(gone).toBe(plainGone);
    expect(unlike).toEqual([]);
  });

  it("a reach on a tick his hand is busy with the game: the palm waits or is not shown, and his move is as it was", async () => {
    await readTheList();
    // The first tick after he began to dodge on which an action of his own that is no free one begins.
    const plain = nightOf(BRING);
    let busyAt = 0, was = plain.world.men.Vince.actionSince;
    const free = ["idle", "lean in", "lean back", "turn to the player", "turn to a man", "nod", "laugh", "look at the player", "look at another man", "drum the rail", "fix his hair", "smooth his jacket"];
    while (plain.world.tick < 9000 && !busyAt) {
      plain.night.engine.step(1);
      const s = plain.world.men.Vince;
      if (plain.world.tick > 2700 && plain.world.shop.vinceDodging && s.actionSince !== was && !free.includes(s.action)) busyAt = plain.world.tick;
      was = s.actionSince;
    }
    expect(busyAt).toBeGreaterThan(0);
    const told = playBeside([{ tick: busyAt + 2, kind: "slap" }], busyAt + 400);
    expect(told.rows).toEqual([{ tick: busyAt + 3, event: "hands.slap.vince" }]);
    expect(told.unlike).toEqual([]);
    expect(told.palms.length).toBeLessThanOrEqual(1);
    console.log(`busy reach at ${busyAt + 2}: palms ${JSON.stringify(told.palms)}`);
  });

  it("once the hand is over a slap lands on him again: the game's event, and no row", async () => {
    await readTheList();
    // The made-up player plays this night, so the hand ends.
    const plain = nightOf(BRING, true);
    let ended = 0, dodged = false;
    while (plain.world.tick < 30000 && !ended) {
      plain.night.engine.step(1);
      if (plain.world.shop.vinceDodging) dodged = true;
      if (dodged && plain.world.game.happenings.some((e) => e.kind === "hand_ended")) ended = plain.world.tick;
    }
    expect(dodged).toBe(true);
    expect(ended).toBeGreaterThan(0);
    const after = nightOf([...BRING, { tick: ended + 30, kind: "slap" }], true);
    const things: string[] = [];
    let rows = 0;
    while (after.world.tick < ended + 60) {
      after.night.engine.step(1);
      if (after.world.tick === ended - 1) expect(after.world.shop.vinceDodging).toBe(true);
      // The hand is over: he dodges no more, until a reach lands and his last step answers it anew.
      if (after.world.tick === ended + 29) expect(after.world.shop.vinceDodging).toBe(false);
      if (after.world.shop.vinceDodged) rows++;
      for (const e of after.world.game.happenings) if (e.kind === "thing_done" && after.world.tick > ended) things.push(e.name);
    }
    expect(things).toContain("hands.slap.vince");
    expect(rows).toBe(0);
  });
});
