// VINCE'S WORDLESS RETREAT (the lead's B9221, Dec 16, 2026): "narrow own stream for the wordless retreat,
// independent of ordinary variants AND rests, no cuts to occupied hands, no overwriting waiting work ... Test same
// unaffected deterministic night, reached and not reached".
//
// The night is night.first, seed 2, played by the page's made-up player, with the page's own presses (a press goes
// to the same engine.handOnMan as a hand the shop hears; the real hand's route is tests/talk.vincedodge-hands).
// Each row plays it twice, tick for tick: not reached (the three slaps that bring him to his last step and no
// more) and reached (the same and one reach he dodges).
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type World } from "../src/core/world";
import { DODGE_ARG, DODGE_GESTURE, isRetreat, RETREAT_ACTION, retreatAsked, retreatMayBegin } from "../src/scenes/men/dodge";
import { handsPress } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;

describe("the rules of the retreat", () => {
  const man = () => {
    const s = emptyWorld(config, 1987).men.Vince;
    s.nextBusinessAt = 10_000;
    return s;
  };
  const shopOf = (row?: { event: string; tick: number }) => ({ shop: { ...emptyWorld(config, 1987).shop, ...(row ? { vinceDodged: row } : {}) } });
  it("it is asked for on the step after a dodged reach, and not while his palm stands or waits", () => {
    const row = { event: "hands.slap.vince", tick: 99 };
    expect(retreatAsked(man(), shopOf(row), 100)).toBe(true);
    expect(retreatAsked(man(), shopOf(), 100)).toBe(false);
    expect(retreatAsked(man(), shopOf({ ...row, tick: 97 }), 100)).toBe(false);
    const palm = man();
    palm.gesture = { id: DODGE_GESTURE, cue: 101, until: 213 };
    expect(retreatAsked(palm, shopOf(row), 100)).toBe(false);
    const stroke = man();
    stroke.gesture = { id: "H1.14", event: "hands.hair.vince", cue: 60, until: 400, since: 64 };
    expect(retreatAsked(stroke, shopOf(row), 100)).toBe(true);
  });
  it("it may begin only in his rest, with nothing ordered, queued, awaited, said, taken, caught or carried, and over before his next business", () => {
    const w = shopOf();
    expect(retreatMayBegin(man(), w, 104, 96)).toBe(true);
    const cases: [string, (s: ReturnType<typeof man>) => void][] = [
      ["an action", (s) => { s.action = "sip" as never; }],
      ["a queue", (s) => { s.queue = [{ action: "call", args: [], ticks: 40 }] as never; }],
      ["an await", (s) => { s.awaits = [{ action: "look at his cards", args: [], since: 90 }] as never; }],
      ["busy for the game", (s) => { s.busyUntil = 140; }],
      ["a line of his", (s) => { s.lineId = "D5.08"; }],
      ["a thing he takes", (s) => { s.counter = {} as never; }],
      ["a catch", (s) => { s.catchMotion = {} as never; }],
      ["a way home", (s) => { (s as { homing?: unknown }).homing = {}; }],
      ["a thing carried", (s) => { s.carried = [{ what: "glass", hand: "R", from: [0, 1, 0] }] as never; }],
      ["his business one tick too near", (s) => { s.nextBusinessAt = 104 + 96 - 1; }],
    ];
    for (const [name, set] of cases) {
      const s = man();
      set(s);
      expect(retreatMayBegin(s, w, 104, 96), name).toBe(false);
    }
    const just = man();
    just.nextBusinessAt = 104 + 96;
    expect(retreatMayBegin(just, w, 104, 96)).toBe(true);
    const held = { shop: { ...w.shop, dartHeld: [{ man: "Vince" }] } } as never;
    expect(retreatMayBegin(man(), held, 104, 96)).toBe(false);
  });
});

interface Reach { tick: number; kind: string }
const BRING: Reach[] = [{ tick: 2100, kind: "slap" }, { tick: 2230, kind: "slap" }, { tick: 2360, kind: "slap" }];
const nightOf = (reaches: Reach[]) => {
  const script = reaches.map((r) => ({ tick: r.tick, presses: [handsPress({ kind: r.kind, man: "Vince" } as never)] }));
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true, script } as never);
  return { night, world: night.engine.world as World };
};
interface Start { since: number; action: string; variant: number; args: string }
interface Told {
  rows: number[];
  palms: number[];
  /** Every start of Vince's, in order. */
  starts: Start[];
  /** The first ticks on which the two nights were unlike, by part. */
  unlike: string[];
  onlyReached: string[];
  onlyPlain: string[];
  /** The ticks on which what Vince's picks are made from was unlike. */
  picksUnlike: number[];
  plainStarts: Start[];
  /** The names of the later sounds that are played with another take or loudness. */
  otherTake: string[];
  sounds: number;
}
/** What every later pick of his is made from, and what the game waits on. */
const picks = (w: World): string => {
  const v = w.men.Vince;
  return JSON.stringify({ idlePick: v.idlePick, lastVariant: v.lastVariant, nextBusinessAt: v.nextBusinessAt, queue: v.queue, awaits: v.awaits, busyUntil: v.busyUntil, lookAt: v.lookAt, lookSince: v.lookSince, lineId: v.lineId, gesture: v.gesture?.id === DODGE_GESTURE ? undefined : v.gesture, replies: v.replies, counter: v.counter, cards: v.cards, tells: v.tells });
};
/** A tick of the night, but for Vince and the sounds (each told apart below) and the shop's one row. */
const rest = (w: World): Record<string, string> => {
  const { vinceDodged: _row, ...shop } = w.shop;
  return { game: JSON.stringify([w.game.happenings, w.game.view, w.game.pending]), talk: JSON.stringify([w.talk.started, w.talk.speaking, w.talk.coming]), sal: JSON.stringify(w.men.Sal), donnie: JSON.stringify(w.men.Donnie), shop: JSON.stringify(shop), things: JSON.stringify(w.things.list.length) };
};
const playBeside = (reaches: Reach[], until: number): Told => {
  const plain = nightOf(BRING), reached = nightOf([...BRING, ...reaches]);
  const told: Told = { rows: [], palms: [], starts: [], unlike: [], onlyReached: [], onlyPlain: [], picksUnlike: [], plainStarts: [], otherTake: [], sounds: 0 };
  const sounds = { plain: [] as string[], reached: [] as string[] };
  let a = 0, b = 0, was = -1, plainWas = -1, palm = -1;
  while (reached.world.tick < until) {
    plain.night.engine.step(1);
    reached.night.engine.step(1);
    const p = plain.world, w = reached.world, tick = w.tick;
    const x = rest(p), y = rest(w);
    for (const key of Object.keys(x)) if (x[key] !== y[key] && told.unlike.length < 6) told.unlike.push(`${tick} ${key}`);
    if (picks(p) !== picks(w)) told.picksUnlike.push(tick);
    for (const e of p.sound.events.slice(a)) sounds.plain.push(`${tick} ${JSON.stringify(e)}`);
    for (const e of w.sound.events.slice(b)) sounds.reached.push(`${tick} ${JSON.stringify(e)}`);
    a = p.sound.events.length;
    b = w.sound.events.length;
    if (w.shop.vinceDodged) told.rows.push(tick);
    const v = w.men.Vince, pv = p.men.Vince;
    if (v.gesture?.id === DODGE_GESTURE && v.gesture.cue !== palm) told.palms.push(palm = v.gesture.cue);
    if (v.actionSince !== was) told.starts.push({ since: was = v.actionSince, action: v.action, variant: v.variant, args: JSON.stringify(v.args) });
    if (pv.actionSince !== plainWas) told.plainStarts.push({ since: plainWas = pv.actionSince, action: pv.action, variant: pv.variant, args: JSON.stringify(pv.args) });
    // The night not reached: no row, no palm, no retreat.
    expect(p.shop.vinceDodged).toBeUndefined();
    expect(isRetreat(pv.action, pv.args)).toBe(false);
  }
  // A sound is its tick, its name, its place and how it is played. Which take of its file and how loud are picked
  // by the sound's own system, one after another for each name (src/sound): told apart, below.
  const bare = (s: string): string => {
    const at = s.indexOf(" ");
    const { take: _take, gain: _gain, ...e } = JSON.parse(s.slice(at + 1)) as Record<string, unknown>;
    return `${s.slice(0, at)} ${JSON.stringify(e)}`;
  };
  const plainBare = sounds.plain.map(bare), reachedBare = sounds.reached.map(bare);
  told.onlyReached = reachedBare.filter((s) => !plainBare.includes(s));
  told.onlyPlain = plainBare.filter((s) => !reachedBare.includes(s));
  told.otherTake = sounds.reached.filter((s) => !sounds.plain.includes(s) && plainBare.includes(bare(s))).map((s) => (JSON.parse(s.slice(s.indexOf(" ") + 1)) as { id: string }).id);
  told.sounds = sounds.reached.length;
  return told;
};
const same = (a: Start, b: Start): boolean => a.since === b.since && a.action === b.action && a.variant === b.variant && a.args === b.args;

describe("in a night, reached and not reached", () => {
  it("a reach while his warning is too near its last tick for the palm: he leans back once, at once; two sounds of the room are added; and every other pick, start, line, sound and move of the night is the night's not reached", async () => {
    await readTheList();
    const told = playBeside([{ tick: 2520, kind: "slap" }], 16_000);
    expect(told.rows).toEqual([2521]);
    expect(told.palms).toEqual([]);
    const mine = told.starts.filter((s) => s.action === RETREAT_ACTION && s.args === JSON.stringify([DODGE_ARG]));
    expect(mine.length).toBe(1);
    // Within one step of his body of the row.
    expect(mine[0]!.since - told.rows[0]!).toBeLessThanOrEqual(K);
    const at = told.starts.indexOf(mine[0]!);
    const after = told.starts[at + 1]!;
    // The rest he left: begun over the retreat, and the only other start the night not reached does not have.
    expect(after.action).toBe("idle");
    const others = told.starts.filter((_, i) => i !== at && i !== at + 1);
    expect(others.length).toBe(told.plainStarts.length);
    expect(others.filter((s, i) => !same(s, told.plainStarts[i]!))).toEqual([]);
    console.log(`MEASURED retreat: row ${told.rows[0]}, lean back variant ${mine[0]!.variant} from ${mine[0]!.since}, at rest again from ${after.since} (${after.since - mine[0]!.since} ticks); starts of his in the night not reached ${told.plainStarts.length}, reached ${told.starts.length}; sounds only in the night reached: ${told.onlyReached.map((x) => { const e = JSON.parse(x.slice(x.indexOf(" ") + 1)) as { id: string; source: string }; return `${x.slice(0, x.indexOf(" "))} ${e.id} ${e.source}`; }).join(", ")}`);
    // What his later picks are made from is the same on every tick.
    expect(told.picksUnlike).toEqual([]);
    // The game, the talk, Sal, Donnie and the shop: the same on every tick.
    expect(told.unlike).toEqual([]);
    // The sounds: the lean back's own two at his seat, and no other added or lost.
    expect(told.onlyPlain).toEqual([]);
    expect(told.onlyReached.map((s) => (JSON.parse(s.slice(s.indexOf(" ") + 1)) as { id: string }).id).sort()).toEqual(["chair.creak", "cloth.leather"]);
    for (const s of told.onlyReached) {
      const tick = Number(s.slice(0, s.indexOf(" ")));
      expect(tick).toBeGreaterThanOrEqual(mine[0]!.since);
      expect(tick).toBeLessThan(after.since);
    }
    // THE GAP THAT STANDS: the sound's system picks the take and the loudness of each name one after another, so
    // the later sounds of these two names, and of no other, are played with another take or loudness.
    console.log(`MEASURED of ${told.sounds} sounds, later ones with another take or loudness: ${told.otherTake.length} (${[...new Set(told.otherTake)].join(", ")})`);
    expect([...new Set(told.otherTake)].sort()).toEqual(["chair.creak", "cloth.leather"]);
  });

  it("a second reach while he leans back from the first: no second retreat, the first is not begun again or cut, and nothing else of the night moves", async () => {
    await readTheList();
    const once = playBeside([{ tick: 2520, kind: "slap" }], 3400);
    // (A second slap inside the shop's own wait between two of a kind makes no row: a pat does.)
    const told = playBeside([{ tick: 2520, kind: "slap" }, { tick: 2570, kind: "pat" }], 3400);
    console.log(`MEASURED a slap on tick 2520 and a pat on tick 2570: rows ${told.rows}, palms ${told.palms.length}, retreats ${told.starts.filter((s) => s.args === JSON.stringify([DODGE_ARG])).map((s) => s.since)}`);
    expect(told.rows).toEqual([2521, 2571]);
    expect(told.palms).toEqual([]);
    // His starts are the starts of the night reached once: one retreat, of the same length.
    expect(told.starts).toEqual(once.starts);
    expect(told.starts.filter((s) => s.args === JSON.stringify([DODGE_ARG])).length).toBe(1);
    expect(told.picksUnlike).toEqual([]);
    expect(told.unlike).toEqual([]);
    expect(told.onlyReached).toEqual(once.onlyReached);
    expect(told.onlyPlain).toEqual([]);
  });

  it("a reach his palm answers begins no retreat", async () => {
    await readTheList();
    const told = playBeside([{ tick: 2620, kind: "pat" }], 3200);
    expect(told.rows).toEqual([2621]);
    expect(told.palms.length).toBe(1);
    expect(told.starts.filter((s) => s.action === RETREAT_ACTION && s.args === JSON.stringify([DODGE_ARG]))).toEqual([]);
    expect(told.starts).toEqual(told.plainStarts);
    expect(told.picksUnlike).toEqual([]);
    expect(told.unlike).toEqual([]);
    expect(told.onlyReached).toEqual([]);
    expect(told.onlyPlain).toEqual([]);
    expect(told.otherTake).toEqual([]);
  });
});
