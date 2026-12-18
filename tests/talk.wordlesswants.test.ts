// THE PAGE ASKS FOR A WORDLESS SOUND WHILE THE MAN WAITS TO MAKE IT (the lead's B11507, Dec 18, 2026: "fixing the
// one-tick wordless start in the live wants path only. Use only a real publicly held pending face/sound request
// already determined at that tick; no peeking at a scripted future ... or broad prefetched list").
//
// THE FAULT (MEASURED Dec 18, 2026, package 64, night.first seed 8 with the pouring hand, the page's wants of
// B11161): 11 of the night's 13 wordless sounds had their file "fetched" and not decoded when their row was read,
// and the page's player started each one tick after. The page asked for a line of world.talk.coming and for the
// lines a play sets off; a wordless sound is in neither before its own row.
// THE MEND UNDER TEST. The faces hold a man's want from the game's happening on: the row, and the first and last
// tick it may start on (src/faces/wordless.ts). `wordlessWantedOf` reads those wants and changes nothing;
// `wordlessWanted` is their ids; the page's wants (src/sound/wants.ts, `soundsWanted`) ask the loader for a file
// of them that is "fetched". Nothing is read that is not already held on that tick; a want is no promise (it starts
// in a quiet gap or is dropped), so a file may be decoded and not played: that is counted below, not hidden.
//
// THE NIGHT is the one of tests/talk.pourfordonnie.test.ts: seed 8, the list read, the made-up player playing, the
// player's real right hand pouring a short drink for Donnie from tick 4,108 (tests/talk.pourforhand.ts). No tick
// is typed in here but that action: everything asked is read off the night's rows.
// A SOUND UNDER A STORY (the lead's B11518, "the old harness negative control ... including the seed 11 overlap"):
// seed 11, the made-up player, nobody's hand. Donnie tells D2.29 and Vince's F1.27 starts under it (MEASURED,
// package 62). With the reader the page has F1.27's file decoded and starts it on the tick its row is read, while
// D2.29 is still sounding; D2.29's own row fares the same with and without. The harness's `olderTwoWants` control
// (the page's two wants before B11161) is kept as it was: it never makes this want, a reader handed to it is not
// used, and under it F1.27 is still read with its file not decoded. No row passes by the control's numbers.
// Where the reader is not in the tree the rows FAIL and say so; they do not skip. Nobody here can hear.
import { existsSync, readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { World } from "../src/core/world";
import * as faces from "../src/faces/wordless";
import { readTheList } from "../src/sound/testing/listread";
import { TUNING } from "../src/sound/tuning";
import { pourForByHand } from "./talk.pourforhand";

const { ROWS, SETTLE_SECONDS, wordlessOf } = faces;
type Wanted = { id: string; man: string; from: number; until: number };
/** The mend's two readers, read by name so a tree without them fails on an assertion and not on an import. */
const wantedOf = (faces as unknown as { wordlessWantedOf?: (w: Readonly<World>) => readonly Wanted[] }).wordlessWantedOf;
const wantedIds = (faces as unknown as { wordlessWanted?: (w: Readonly<World>) => string[] }).wordlessWanted;

const SEED = 8;
const FROM = 4108;
const HOLD = 35;
const hz = config.clock.tickHz;
const row = ROWS.find((r) => r.id === "F1.45")!;
const LEN = Math.max(1, Math.round(row.seconds * hz));
const SETTLE = Math.max(1, Math.round(SETTLE_SECONDS * hz));
const WITHIN = Math.round((row as unknown as { withinSeconds: number }).withinSeconds * hz);

/** The night with the hand, to the end of Donnie's F1.45. `read`: the faces' wants are read after every step. */
const play = (read: boolean) => {
  const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
  pourForByHand(night, { man: "Donnie", fromTick: FROM, holdTicks: HOLD });
  const w = night.engine.world as World;
  const seenE = new Set<unknown>();
  const perTick: Array<{ tick: number; wanted: Wanted[] }> = [];
  let poured: number | null = null;
  let end = Infinity;
  for (let n = 0; n < 40000 && !w.game.over && w.tick < end; n++) {
    night.engine.step(1);
    for (const e of w.game.happenings as unknown as Array<{ kind: string; man?: string }>) {
      if (seenE.has(e)) continue;
      seenE.add(e);
      if (e.kind === "drink_poured_for" && e.man === "Donnie" && poured === null) {
        poured = w.tick;
        end = w.tick + SETTLE + WITHIN + LEN + 2;
      }
    }
    if (read) perTick.push({ tick: w.tick, wanted: (wantedOf!(w) as Wanted[]).map((x) => ({ ...x })) });
  }
  return { w, poured, perTick, sound: JSON.stringify(w.sound.events), log: JSON.stringify(wordlessOf(w)), talk: w.talk.said, last: w.tick };
};

describe("the page asks for a wordless sound's file while the man waits to make it (night.first, seed 8, the pouring hand)", () => {
  let timed = "";
  beforeAll(async () => {
    timed = (await readTheList()).timed;
  });

  it("the faces' reader: Donnie's want of F1.45 is held from the pour to the tick the sound starts, and only then; reading it changes nothing", () => {
    expect(timed).toBe("the list read");
    expect(typeof wantedOf, "src/faces/wordless.ts has wordlessWantedOf").toBe("function");
    expect(typeof wantedIds, "src/faces/wordless.ts has wordlessWanted").toBe("function");
    const a = play(true);
    expect(a.poured, "the hand's pour reached the game").not.toBeNull();
    const said = wordlessOf(a.w).filter((r) => r.id === row.id);
    expect(said.length, "one F1.45 in the stretch").toBe(1);
    const t0 = said[0]!.tick;
    const mine = (x: { wanted: Wanted[] }) => x.wanted.filter((v) => v.id === row.id && v.man === "Donnie");
    const held = a.perTick.filter((x) => mine(x).length > 0);
    console.log(`MEASURED seed ${SEED}: game's pour ${a.poured}; F1.45 wanted on ticks ${held[0]?.tick}..${held[held.length - 1]?.tick} (${held.length} ticks), from ${mine(held[0]!)[0]?.from}, until ${mine(held[0]!)[0]?.until}; F1.45 starts ${t0}; ticks of warning ${t0 - held[0]!.tick}`);
    // Not before the game's own happening: nothing of a future is read.
    expect(a.perTick.filter((x) => x.tick < a.poured! && mine(x).length > 0).map((x) => x.tick), "wanted before the pour").toEqual([]);
    // From the tick the men heard of the pour (the game's tick or the one after) on every tick to the one before the sound.
    expect(held[0]!.tick - a.poured!, "first held on the pour's tick or the next").toBeLessThanOrEqual(1);
    expect(held.map((x) => x.tick), "held on every tick from then to the tick before the sound starts").toEqual(Array.from({ length: t0 - held[0]!.tick }, (_, i) => held[0]!.tick + i));
    // One want, the same on every tick: what was settled when it was made, never moved after.
    expect(new Set(held.map((x) => JSON.stringify(mine(x)))).size, "one want, unchanged while held").toBe(1);
    const want = mine(held[0]!)[0]!;
    expect(want.until - want.from, "its window is the row's").toBe(WITHIN);
    expect(want.from - held[0]!.tick, "its first tick is a settle after it was made, to a tick").toBeGreaterThanOrEqual(SETTLE - 1);
    expect(want.from - held[0]!.tick).toBeLessThanOrEqual(SETTLE);
    expect(t0, "the sound starts inside the want").toBeGreaterThanOrEqual(want.from);
    expect(t0).toBeLessThanOrEqual(want.until);
    // The ids' reader says the same rows, each once.
    const ids = wantedIds!(a.w);
    expect(ids, "the ids are the wants' ids, each once").toEqual([...new Set(wantedOf!(a.w).map((x) => x.id))]);
    // Reading changes nothing: the same night not read gives the same sound rows, faces' log and count of lines.
    const b = play(false);
    expect({ sound: b.sound, log: b.log, talk: b.talk, last: b.last }, "the night not read").toEqual({ sound: a.sound, log: a.log, talk: a.talk, last: a.last });
  }, 240000);

  it("the page's wants: the file is asked for while the want is held and the file is fetched; not before the pour, not when loaded, waiting, missing or failed, not with no reader given", async () => {
    expect(typeof wantedIds, "src/faces/wordless.ts has wordlessWanted").toBe("function");
    const { pageWants } = (await import("../src/sound/wants" as string)) as { pageWants: (w: Readonly<World>, d: Record<string, unknown>) => string[] };
    const clock = clockNumbers(config);
    const night = startNight({ preset: "night.first" as never, seed: SEED, mode: "capture", autoplay: true });
    pourForByHand(night, { man: "Donnie", fromTick: FROM, holdTicks: HOLD });
    const w = night.engine.world as World;
    const ask = (state: string, readers: Record<string, unknown> = { soundsWanted: wantedIds }) => pageWants(w, { fileState: (id: string) => (id === row.id ? state : "loaded"), clock, config, linesSetOff: null, ...readers });
    let before: string[] = [];
    for (let n = 0; n < 40000 && !wantedIds!(w).includes(row.id); n++) {
      before = ask("fetched");
      night.engine.step(1);
    }
    expect(wantedIds!(w), "the want is held").toContain(row.id);
    expect(before, "the step before the want was held, the page asked for nothing of it").not.toContain(row.id);
    expect(ask("fetched").filter((id) => id === row.id), "asked for, once").toEqual([row.id]);
    for (const state of ["loaded", "waiting", "absent", "missing", "undecodable", "failed"]) expect(ask(state), `a file that is ${state} is not asked for`).not.toContain(row.id);
    expect(ask("fetched", { soundsWanted: null }), "the reader given as null: the page's wants are what they were").not.toContain(row.id);
    expect(ask("fetched", {}), "no reader given: the same").not.toContain(row.id);
  }, 240000);

  // THE PAGE'S PLAYER, the whole night, at the loader's own decoding time and at 4 and 10 times it. One night, three
  // loaders and players (pipeline/sound/lib/heldnight.mjs). And the same night with no reader handed in, x1: the
  // control, which must still show the fault, so that these rows cannot pass by the harness having gone soft.
  const page = existsSync("src/sound/wants.ts");
  type Run = Record<string, any>;
  const nights = new Map<string, Promise<{ runs: Run[]; pours: string[] }>>();
  const pageNight = (withReader: boolean, factors: number[]) => {
    const k = `${withReader}:${factors.join()}`;
    if (!nights.has(k))
      nights.set(
        k,
        (async () => {
          const { heldNight } = await import("../pipeline/sound/lib/heldnight.mjs" as string);
          const { createLoader } = await import("../src/sound/loader");
          const { createPlayer } = await import("../src/sound/player");
          const { FakeAudio, settle } = await import("../src/sound/testing/fake-audio");
          const { pageWants } = await import("../src/sound/wants" as string);
          const { linesSetOff } = (await import("../src/talk/system")) as unknown as { linesSetOff: unknown };
          let did: ReturnType<typeof pourForByHand> | null = null;
          const withHand = (o: Parameters<typeof startNight>[0]) => {
            const night = startNight(o);
            did = pourForByHand(night, { man: "Donnie", fromTick: FROM, holdTicks: HOLD });
            return night;
          };
          const runs = (await heldNight({ startNight: withHand, createLoader, createPlayer, FakeAudio, settle, config, clock: clockNumbers(config), pageWants, linesSetOff, ...(withReader ? { soundsWanted: wantedIds } : {}) }, SEED, factors)) as Run[];
          return { runs, pours: did!.cues.filter((c) => c.startsWith("pour.")) };
        })(),
      );
    return nights.get(k)!;
  };
  const wordless = (r: Run) => (r.lines as Run[]).filter((l) => String(l.key).startsWith("wordless:"));
  const short = (l: Run) => `${l.id}@${l.tick} ${l.state} held ${l.heldTicks}`;
  /** A row of the page's player with what the mend may change left out: the file's state when read, and the start. */
  const plain = (l: Run) => JSON.stringify({ stop: l.stop ?? false, tick: l.tick, readAt: l.readAt, id: l.id, key: l.key, offsetTicks: l.offsetTicks, stopAt: l.stopAt ?? null, momentId: l.momentId ?? null });

  it.skipIf(!page)("the page, x1, x4 and x10: every wordless sound of the night has its file loaded when its row is read and starts on that tick, from its start; nothing skipped, nothing never started", async () => {
    expect(timed).toBe("the list read");
    expect(typeof wantedIds, "src/faces/wordless.ts has wordlessWanted").toBe("function");
    const { runs, pours } = await pageNight(true, [1, 4, 10]);
    expect(pours.map((c) => c.slice(0, c.indexOf("@"))), "the hand's one pour, no overfill").toEqual(["pour.for on Donnie"]);
    for (const r of runs) {
      const ws = wordless(r);
      const forNothing = (r.forNothing as string[]).filter((f) => ROWS.some((x) => f.includes(x.id)));
      console.log(`MEASURED page WITH the faces' wants, seed ${SEED}, x${r.factor}: ${r.ticks} ticks; wordless ${ws.length}: ${ws.map(short).join(", ")}; lines held ${r.held.length} of ${r.lines.length}; notLoaded ${r.stats?.notLoaded}, skipped ${r.stats?.skipped?.length}, late ${r.stats?.late}; never ${r.never.length}; decodes ${r.nightDecodes}, for nothing ${r.forNothing.length} (wordless of them: ${forNothing.join(", ") || "none"}); most decoded MB ${r.mostMb}; let go while speaking ${r.speakingLetGo}`);
      expect(r.wants).toBe("the page's");
      expect(ws.length, "the night has wordless sounds").toBeGreaterThan(0);
      expect(ws.filter((l) => l.id === row.id).length, "and F1.45 among them").toBeGreaterThan(0);
      expect(ws.filter((l) => !(l.state === "loaded" && l.heldTicks === 0 && l.startedAt === l.readAt && Math.abs(l.intoSeconds) < 1 / hz)).map(short), `x${r.factor}: wordless sounds not loaded and on time`).toEqual([]);
      expect({ notLoaded: r.stats?.notLoaded, skipped: r.stats?.skipped?.length }, `x${r.factor}: rows skipped`).toEqual({ notLoaded: 0, skipped: 0 });
      expect((r.never as Array<{ id: string }>).map((x) => x.id), `x${r.factor}: lines never started`).toEqual([]);
      expect(r.speakingLetGo, `x${r.factor}: a decoded line let go while it was speaking`).toBe(0);
    }
  }, 900000);

  it.skipIf(!page)("the control, x1, no reader handed in: the fault is still seen there, and nothing else of the page's night differs", async () => {
    const [off] = (await pageNight(false, [1])).runs;
    const [on] = (await pageNight(true, [1, 4, 10])).runs;
    const late = wordless(off!).filter((l) => l.state !== "loaded" || l.heldTicks !== 0);
    console.log(`MEASURED page WITHOUT the faces' wants, seed ${SEED}, x1: wordless ${wordless(off!).length}, of them not loaded when read ${late.length}: ${late.map(short).join(", ")}; lines held ${off!.held.length} of ${off!.lines.length}; decodes ${off!.nightDecodes}, for nothing ${off!.forNothing.length}; most decoded MB ${off!.mostMb}`);
    // A sound that was cut short (a man's own line, or the laugh's end): the same tick with and without, and what the page read then.
    // (`stopAt` is the made-up context's seconds; the stop row and the rows about it are the world's ticks.)
    const cutOf = (r: Run) =>
      wordless(r)
        .filter((l) => l.stopAt !== null && l.stopAt !== undefined)
        .map((l) => {
          const stop = (r.rows as Run[]).find((x) => x.stop === true && x.key === l.key && x.tick >= l.tick);
          const about = stop ? (r.lines as Run[]).filter((x) => !String(x.key).startsWith("wordless:") && Math.abs(x.tick - stop.tick) <= 2).map((x) => `${x.id} ${x.key} row ${x.tick}`) : [];
          return `${l.id} ${l.key} row ${l.tick} ${l.state} started ${l.startedAt}, stop row ${stop?.tick ?? "none"}, voice stopped at ${(l.stopAt * hz).toFixed(1)} ticks; lines read within 2 ticks of the stop row: ${about.join(", ") || "none"}`;
        });
    console.log(`MEASURED page, seed ${SEED}, x1, wordless sounds stopped before their end. WITH: ${cutOf(on!).join(" | ") || "none"}. WITHOUT: ${cutOf(off!).join(" | ") || "none"}`);
    expect(late.length, "without the reader a wordless sound is still read with its file not loaded").toBeGreaterThan(0);
    // The world's rows the page read are the same rows, in the same order, with the same stops: the mend is the page's alone.
    expect((on!.rows as Run[]).map(plain), "the rows the page read, with and without").toEqual((off!.rows as Run[]).map(plain));
    // Every line that is not a wordless sound fares the same: loaded or not when read, started when, held how long.
    const others = (r: Run) => (r.lines as Run[]).filter((l) => !String(l.key).startsWith("wordless:")).map((l) => `${l.id}@${l.tick} ${l.state} started ${l.startedAt} held ${l.heldTicks} into ${l.intoSeconds} stop ${l.stopAt}`);
    expect(others(on!), "the lines of the talk, with and without").toEqual(others(off!));
    // A wordless sound that was on time without the mend is on time with it; one cut short is cut on the same tick.
    expect(wordless(on!).map((l) => `${l.id}@${l.tick} stop ${l.stopAt}`), "the wordless sounds' stops, with and without").toEqual(wordless(off!).map((l) => `${l.id}@${l.tick} stop ${l.stopAt}`));
    expect(on!.mostMb, "the most decoded lines alive stay inside the loader's room").toBeLessThanOrEqual(TUNING.decodedLinesMb);
  }, 900000);
});

describe("a sound under a story, and the older two wants as the control (night.first, seed 11, the made-up player)", () => {
  type Run = Record<string, any>;
  const STORY = "D2.29";
  const UNDER = "F1.27";
  let timed = "";
  beforeAll(async () => {
    timed = (await readTheList()).timed;
  });
  const page = existsSync("pipeline/sound/lib/heldnight.mjs") && existsSync("src/sound/wants.ts");
  const nights = new Map<string, Promise<Run>>();
  /** The whole night at x1 on the page's harness. `reader`: the faces' reader is handed in. `older`: the harness's older-two control. */
  const pageNight = (reader: boolean, older: boolean) => {
    const k = `${reader}:${older}`;
    if (!nights.has(k))
      nights.set(
        k,
        (async () => {
          const { heldNight } = await import("../pipeline/sound/lib/heldnight.mjs" as string);
          const { createLoader } = await import("../src/sound/loader");
          const { createPlayer } = await import("../src/sound/player");
          const { FakeAudio, settle } = await import("../src/sound/testing/fake-audio");
          const { pageWants } = await import("../src/sound/wants" as string);
          const { linesSetOff } = (await import("../src/talk/system")) as unknown as { linesSetOff: unknown };
          const [run] = (await heldNight({ startNight, createLoader, createPlayer, FakeAudio, settle, config, clock: clockNumbers(config), pageWants, linesSetOff, ...(reader ? { soundsWanted: wantedIds } : {}), ...(older ? { olderTwoWants: true } : {}) }, 11, [1])) as Run[];
          return run as Run;
        })(),
      );
    return nights.get(k)!;
  };
  /** A line's file length by the shipped list, for a row read before its file was decoded. */
  const listSeconds = (id: string): number => (JSON.parse(readFileSync("public/audio/manifest.json", "utf8")) as { items: Record<string, { pieces?: { seconds: number }[] }> }).items[id]?.pieces?.[0]?.seconds ?? 0;
  /** The story's row and the first row of the sound read while the story's file is still sounding. */
  const pair = (r: Run) => {
    const lines = r.lines as Run[];
    for (const story of lines.filter((l) => l.id === STORY)) {
      const from = story.startedAt as number | null;
      if (from === null || from === undefined) continue;
      // `stopAt` is the made-up context's seconds; a tick is 1 / hz of them.
      const to = story.stopAt !== null && story.stopAt !== undefined ? Math.round((story.stopAt as number) * hz) : from + Math.round(((story.seconds as number | null) ?? listSeconds(STORY)) * hz);
      const under = lines.find((l) => l.id === UNDER && String(l.key).startsWith("wordless:") && l.readAt > from && l.readAt < to);
      if (under) return { story, under, to: to as number };
    }
    return null;
  };
  const tell = (r: Run) => {
    const p = pair(r);
    return p ? `${STORY} row ${p.story.tick} ${p.story.state} started ${p.story.startedAt} held ${p.story.heldTicks} stop ${p.story.stopAt ?? "none"}, sounding to ${p.to}; ${UNDER} row ${p.under.tick} read ${p.under.readAt} ${p.under.state} started ${p.under.startedAt} held ${p.under.heldTicks} into ${p.under.intoSeconds} stop ${p.under.stopAt ?? "none"}` : `no ${UNDER} read while ${STORY} sounds`;
  };
  const storyRow = (r: Run) => { const p = pair(r)!.story; return `${p.id}@${p.tick} ${p.state} started ${p.startedAt} held ${p.heldTicks} into ${p.intoSeconds} stop ${p.stopAt ?? null}`; };

  it("the faces' reader under a story: the sound is wanted from the tick after the story's start to the tick before it starts, with no gap, and not once it has started", () => {
    expect(typeof wantedOf, "src/faces/wordless.ts has wordlessWantedOf").toBe("function");
    const night = startNight({ preset: "night.first" as never, seed: 11, mode: "capture", autoplay: true });
    const w = night.engine.world as World;
    let storyAt: number | null = null;
    let storyEnd = Infinity;
    const seen: Array<{ tick: number; wanted: Wanted[] }> = [];
    let two = 0;
    for (let n = 0; n < 60000 && !w.game.over && w.tick <= storyEnd; n++) {
      night.engine.step(1);
      const wanted = (wantedOf!(w) as Wanted[]).map((x) => ({ ...x }));
      if (new Set(wanted.map((x) => x.man)).size < wanted.length) two++;
      for (const l of (w.talk.started ?? []) as unknown as Array<{ lineId: string; endTick: number }>) if (l.lineId === STORY && storyAt === null) { storyAt = w.tick; storyEnd = l.endTick; }
      if (storyAt !== null) seen.push({ tick: w.tick, wanted });
    }
    expect(storyAt, `${STORY} is said in seed 11`).not.toBeNull();
    const made = wordlessOf(w).find((x) => x.id === UNDER && x.tick > (storyAt as number) && x.tick < storyEnd);
    expect(made, `${UNDER} starts under ${STORY}`).toBeDefined();
    const has = seen.filter((x) => x.wanted.some((y) => y.id === UNDER));
    const want = has[0]?.wanted.find((y) => y.id === UNDER);
    const others = [...new Set(seen.flatMap((x) => x.wanted.filter((y) => y.id !== UNDER).map((y) => `${y.id} ${y.man}`)))];
    console.log(`MEASURED seed 11: ${STORY} starts ${storyAt}, ends ${storyEnd}; ${UNDER} wanted (${want?.man}) on ticks ${has[0]?.tick}..${has[has.length - 1]?.tick} (${has.length} ticks), from ${want?.from}, until ${want?.until}; ${UNDER} starts ${made!.tick}; other wants held while the story sounds: ${others.join(", ") || "none"}; ticks before the story's end with two wants of one man: ${two}`);
    // Held from the story's start (the tick it starts, or the one after) to the tick before the sound starts, with no gap.
    expect(has.length).toBeGreaterThan(0);
    expect(has[0]!.tick - (storyAt as number)).toBeLessThanOrEqual(1);
    expect(has[has.length - 1]!.tick).toBe(made!.tick - 1);
    expect(has.length).toBe(has[has.length - 1]!.tick - has[0]!.tick + 1);
    // The sound starts inside what the reader said.
    expect(made!.tick).toBeGreaterThanOrEqual(want!.from);
    expect(made!.tick).toBeLessThanOrEqual(want!.until);
    // And once it has started the want is gone.
    expect(seen.find((x) => x.tick === made!.tick)!.wanted.some((y) => y.id === UNDER)).toBe(false);
  }, 120000);

  it.skipIf(!page)("with the reader: the sound's file is decoded and it starts on the tick its row is read, while the story still sounds; the story's row fares the same without", async () => {
    expect(timed).toBe("the list read");
    expect(typeof wantedIds, "src/faces/wordless.ts has wordlessWanted").toBe("function");
    const [on, off] = [await pageNight(true, false), await pageNight(false, false)];
    console.log(`MEASURED page, seed 11, x1, ${on.ticks} ticks. WITH the faces' wants (${on.wants}): ${tell(on)}. WITHOUT (${off.wants}): ${tell(off)}`);
    const [a, b] = [pair(on), pair(off)];
    expect(a, `${UNDER} was not read while ${STORY} was sounding, with the reader`).not.toBeNull();
    expect(b, `${UNDER} was not read while ${STORY} was sounding, without`).not.toBeNull();
    expect({ state: a!.under.state, held: a!.under.heldTicks, onRead: a!.under.startedAt === a!.under.readAt, fromStart: Math.abs(a!.under.intoSeconds) < 1 / hz, stop: a!.under.stopAt ?? null }).toEqual({ state: "loaded", held: 0, onRead: true, fromStart: true, stop: null });
    // The story is not touched by it: the same row, the same start, not held longer, not stopped.
    expect(storyRow(on)).toBe(storyRow(off));
    expect(a!.story.stopAt ?? null, "the story is not stopped").toBeNull();
    expect([a!.under.tick, a!.under.readAt]).toEqual([b!.under.tick, b!.under.readAt]);
    // Without the reader the same sound is still read with its file not decoded: the fault this mend is for.
    expect(b!.under.state === "loaded" && b!.under.heldTicks === 0, "on time without the reader: this night shows nothing").toBe(false);
  }, 900000);

  it.skipIf(!page)("the older two wants stay the control they were: a reader handed to them is not used, and the sound is still read with its file not decoded", async () => {
    const [older, olderWithReader] = [await pageNight(false, true), await pageNight(true, true)];
    console.log(`MEASURED page, seed 11, x1, the harness's older two wants. No reader given (${older.wants}): ${tell(older)}; lines held ${older.held.length} of ${older.lines.length}. A reader given (${olderWithReader.wants}): ${tell(olderWithReader)}; lines held ${olderWithReader.held.length} of ${olderWithReader.lines.length}`);
    expect(older.wants).toBe("the older two");
    expect(olderWithReader.wants).toBe("the older two");
    const [a, b] = [pair(older), pair(olderWithReader)];
    expect(a, `${UNDER} under ${STORY}, the control`).not.toBeNull();
    expect(a!.under.state === "loaded" && a!.under.heldTicks === 0, "the control no longer shows the fault").toBe(false);
    // Handing the reader to the control changes nothing of what the page's player did with any row.
    const all = (r: Run) => (r.lines as Run[]).map((l) => `${l.id}@${l.tick} ${l.state} started ${l.startedAt} held ${l.heldTicks} into ${l.intoSeconds} stop ${l.stopAt ?? null}`);
    expect(all(olderWithReader)).toEqual(all(older));
    expect(b!.under.heldTicks).toBe(a!.under.heldTicks);
  }, 900000);
});
