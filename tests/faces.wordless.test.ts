// THE MEN'S WORDLESS REACTIONS (src/faces/wordless.ts; the lead's B8052 and B8067, Dec 15, 2026).
//
// THE BARS, by ticks:
//   1. THE TABLE: every row is a wordless row of script/lines.json of that man with that text, ships a voice
//      file (both codecs) and a face file of the table's own length, and is no row of the laugh pool. F1.27 is
//      not in it (left for its story).
//   2. THE KEYS: each row is named by its own happening and by no other.
//   3. THE TALK IS NOT MOVED: a whole night (night.first, seed 2, the list read, the engine alone) with these
//      sounds and without them has the same lines on the same ticks, the same happenings and the same actions
//      of the men. In the night with them: each sound begins after SETTLE_SECONDS with no line live, has one
//      play row from his mouth on the tick before, is on his face (faceLineId) and never in world.talk.
//   4. BY HAND, on that night's world at a quiet tick: the wait, the sound's row, the stop for a line of the
//      talk, the row's most a night, the spacing, a row with no file, the modes probe and face.
// PRINTED, not barred: how many sounds the night had and which.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type SpokenLine, type World } from "../src/core/world";
import { gamePresets } from "../src/capture/presets";
import { hisRow, leaveWordlessOut, PICKED_PIECES, rowOfHappening, ROWS, SETTLE_SECONDS, SPACING_SECONDS, wordlessOf } from "../src/faces/wordless";
import type { GameEvent, ManName } from "../src/game/events";
import { REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";

const root = process.cwd();
const json = (p: string) => JSON.parse(readFileSync(resolve(root, p), "utf8"));
const MEN = ["Sal", "Vince", "Donnie"] as const;
const SETTLE = Math.round(SETTLE_SECONDS * 60);
const SPACING = Math.round(SPACING_SECONDS * 60);
const ticksOf = (seconds: number) => Math.max(1, Math.round(seconds * 60));
const ev = (e: Record<string, unknown>) => ({ tick: 0, hand: 1, ...e }) as unknown as GameEvent;
const inHand = { inHand: () => true };

describe("the table of wordless rows", () => {
  const lines = json("script/lines.json") as { lines?: unknown[] } | unknown[];
  const rows = (Array.isArray(lines) ? lines : (lines.lines ?? [])) as { id: string; speaker: string; kind: string; text: string }[];
  const manifest = json("public/audio/manifest.json") as { items: Record<string, { kind: string; pieces: { seconds: number }[] }> };

  it("holds 13 rows, each once, and not F1.27", () => {
    expect(ROWS.map((r) => r.id).sort()).toEqual(["F1.06", "F1.08", "F1.16", "F1.18", "F1.19", "F1.20", "F1.22", "F1.23", "F1.24", "F1.25", "F1.26", "F1.29", "F1.45"]);
  });
  it.each(ROWS.map((r) => [r.id, r] as const))("%s is the script's row, ships its voice and its face, and is no laugh of the pool", (_id, r) => {
    const row = rows.find((x) => x.id === r.id);
    expect(row, "a row of script/lines.json").toBeDefined();
    expect({ speaker: row!.speaker, kind: row!.kind, text: row!.text }).toEqual({ speaker: r.man, kind: "sound", text: r.text });
    expect(manifest.items[r.id]?.kind).toBe("line");
    expect(manifest.items[r.id]!.pieces[0]!.seconds).toBe(r.seconds);
    for (const f of [`public/audio/mp3/voice/${r.id}.mp3`, `public/audio/opus/voice/${r.id}.ogg`, `public/faces/${r.id}.json`]) expect(existsSync(resolve(root, f)), f).toBe(true);
    const face = json(`public/faces/${r.id}.json`) as { man: string; kind: string; silent: boolean; seconds: number };
    expect({ man: face.man, kind: face.kind, silent: face.silent, seconds: face.seconds }).toEqual({ man: r.man, kind: "sound", silent: false, seconds: r.seconds });
    for (const man of MEN) expect(REACTIVE_LAUGH_ROWS[man]).not.toContain(r.id);
    expect(r.most).toBeGreaterThanOrEqual(1);
  });
});

describe("the happening each row is keyed to", () => {
  const cases: [string, ManName, GameEvent][] = [
    ["F1.06", "Sal", ev({ kind: "pot_ended", endedBy: "showdown", winners: ["You"], lostAtTheEnd: ["Sal", "Vince"] })],
    ["F1.08", "Sal", ev({ kind: "nudge_due", about: "turn", which: 2, seconds: 15 })],
    ["F1.18", "Vince", ev({ kind: "move", seat: "You", move: "check" })],
    ["F1.19", "Vince", ev({ kind: "cards_swapped", seat: "You", count: 1 })],
    ["F1.20", "Vince", ev({ kind: "drink_poured_for", man: "Vince" })],
    ["F1.22", "Vince", ev({ kind: "move", seat: "Vince", move: "fold" })],
    ["F1.23", "Vince", ev({ kind: "move_refused", reason: "too_few" })],
    ["F1.24", "Vince", ev({ kind: "player_all_in", by: "raise", firstTonight: true })],
    ["F1.25", "Vince", ev({ kind: "move_refused", reason: "out_of_turn" })],
    ["F1.26", "Vince", ev({ kind: "player_showed_after_win", lessThanAPair: true })],
    ["F1.29", "Vince", ev({ kind: "move", seat: "Vince", move: "raise" })],
    ["F1.45", "Donnie", ev({ kind: "drink_poured_for", man: "Donnie" })],
  ];
  it.each(cases)("%s: %s, and no other man", (id, man, e) => {
    expect(rowOfHappening(e, man, inHand)).toBe(id);
    for (const other of MEN) if (other !== man) expect(rowOfHappening(e, other, inHand)).toBeNull();
  });
  it("is not named where the happening is not the row's own", () => {
    const none: [ManName, GameEvent][] = [
      ["Sal", ev({ kind: "pot_ended", endedBy: "showdown", winners: ["Sal"], lostAtTheEnd: ["Vince"] })],
      ["Sal", ev({ kind: "pot_ended", endedBy: "everyone_folded", winners: ["You"], lostAtTheEnd: [] })],
      ["Sal", ev({ kind: "nudge_due", about: "turn", which: 1, seconds: 6 })],
      ["Sal", ev({ kind: "move", seat: "Donnie", move: "fold" })],
      ["Sal", ev({ kind: "drink_poured_for", man: "Sal" })],
      ["Vince", ev({ kind: "move", seat: "Donnie", move: "check" })],
      ["Vince", ev({ kind: "move", seat: "Vince", move: "call" })],
      ["Vince", ev({ kind: "cards_swapped", seat: "You", count: 2 })],
      ["Vince", ev({ kind: "cards_swapped", seat: "Donnie", count: 0 })],
      ["Vince", ev({ kind: "player_all_in", by: "call", firstTonight: false })],
      ["Vince", ev({ kind: "player_showed_after_win", lessThanAPair: false })],
      ["Vince", ev({ kind: "man_tops_up", man: "Vince", dollars: 100, firstTonight: true })],
      ["Donnie", ev({ kind: "pot_pushed", to: ["Donnie"] })],
    ];
    for (const [man, e] of none) expect(rowOfHappening(e, man, inHand), `${man} ${e.kind}`).toBeNull();
    // Vince out of the hand does not read the player's check or draw.
    expect(rowOfHappening(ev({ kind: "move", seat: "You", move: "check" }), "Vince", { inHand: () => false })).toBeNull();
    expect(rowOfHappening(ev({ kind: "cards_swapped", seat: "You", count: 0 }), "Vince", { inHand: () => false })).toBeNull();
  });
});

type Walked = { said: string; tick: number; talk: string[]; happenings: string[]; actions: string[]; world: World; ctx: Ctx; faces: Map<string, number>; inTalk: string[]; liveAt: number[] };
const walk = async (out: boolean): Promise<Walked> => {
  const said = (await readTheList()) ? "the list read" : "SILENT LENGTHS";
  const night = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  if (out) leaveWordlessOut(world);
  const ids = new Set(ROWS.map((r) => r.id));
  const talk: string[] = [], happenings: string[] = [], actions: string[] = [], inTalk: string[] = [], liveAt: number[] = [];
  const faces = new Map<string, number>();
  for (let n = 0; n < 400000 && !world.game.over; n++) {
    night.engine.step(1);
    for (const l of world.talk.started) talk.push(`${l.startTick} ${l.speaker} ${l.lineId} ${l.endTick} ${l.momentId} ${l.what} ${l.cutTick}`);
    for (const l of [...world.talk.started, ...world.talk.speaking, ...world.talk.coming]) if (ids.has(l.lineId)) inTalk.push(`${world.tick} ${l.lineId}`);
    if (world.talk.speaking.some((l) => l.cutTick === null && l.endTick > world.tick)) liveAt.push(world.tick);
    for (const e of world.game.happenings) happenings.push(`${world.tick} ${e.kind}`);
    for (const m of MEN) {
      const s = world.men[m];
      if (s.actionSince === world.tick) actions.push(`${world.tick} ${m} ${s.action}#${s.variant} ${s.actionUntil}`);
      if (s.faceLineId && ids.has(s.faceLineId)) faces.set(`${m} ${s.faceLineId} ${s.faceLineSince}`, (faces.get(`${m} ${s.faceLineId} ${s.faceLineSince}`) ?? 0) + 1);
    }
  }
  return { said, tick: world.tick, talk, happenings, actions, world, ctx: night.engine.ctx, faces, inTalk, liveAt };
};
let both: Promise<[Walked, Walked]> | null = null;
const nights = () => (both ??= (async () => [await walk(false), await walk(true)] as [Walked, Walked])());

describe("a whole night with the wordless sounds and without", () => {
  it("has the same lines, happenings and actions on the same ticks", async () => {
    const [withThem, without] = await nights();
    expect(withThem.said).toBe("the list read");
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);
    expect(without.world.sound.events.filter((e) => String(e.key).startsWith("wordless:"))).toEqual([]);
    // Every other row of the sound's log is the same.
    const rest = (w: World) => w.sound.events.filter((e) => !String(e.key).startsWith("wordless:")).map((e) => `${e.tick} ${e.action} ${e.id} ${e.key}`);
    expect(rest(withThem.world)).toEqual(rest(without.world));
  }, 600000);

  it("makes each sound in a real gap, from his mouth, on his face, and never in the talk", async () => {
    const [night] = await nights();
    const made = wordlessOf(night.world);
    console.log(`night.first seed 2, ${night.said}, ${night.tick} ticks, ${night.talk.length} lines of the talk: ${made.length} wordless sounds: ${made.map((m) => `${m.man} ${m.id} at ${m.tick}`).join(", ")}`);
    expect(made.length).toBeGreaterThan(0);
    expect(night.inTalk).toEqual([]);
    const live = new Set(night.liveAt);
    const plays = night.world.sound.events.filter((e) => String(e.key).startsWith("wordless:") && e.action === "play");
    expect(plays.length).toBe(made.length);
    const lastOf = new Map<string, number>();
    const count = new Map<string, number>();
    for (const m of made) {
      const row = ROWS.find((r) => r.id === m.id)!;
      expect(row.man).toBe(m.man);
      // No line of the talk was live on any of the SETTLE ticks before it began (the talk's state after tick t-1 is what his step reads at t).
      for (let t = m.tick - SETTLE + 1; t < m.tick; t++) expect(live.has(t), `a line live at ${t}, ${m.id} at ${m.tick}`).toBe(false);
      const play = plays.find((e) => e.id === m.id && e.tick === m.tick - 1);
      expect(play, `${m.id}'s play row`).toBeDefined();
      expect({ kind: play!.kind, source: play!.source, key: play!.key, gain: play!.gain }).toEqual({ kind: "line", source: `${m.man}.mouth`, key: `wordless:${m.man}`, gain: 1 });
      expect(play!.at).not.toBeNull();
      // His face had the row on every tick of it that no line of the talk took.
      expect(night.faces.get(`${m.man} ${m.id} ${m.tick}`) ?? 0).toBeGreaterThanOrEqual(Math.min(m.endTick - m.tick, ticksOf(row.seconds)) - 4);
      const before = lastOf.get(m.man);
      if (before !== undefined) expect(m.tick - before).toBeGreaterThanOrEqual(SPACING);
      lastOf.set(m.man, m.tick);
      count.set(m.id, (count.get(m.id) ?? 0) + 1);
      expect(count.get(m.id)!).toBeLessThanOrEqual(row.most);
    }
  }, 600000);
});

describe("one sound by hand, at a quiet tick of that night's world", () => {
  const line = (man: ManName, T: number): SpokenLine => ({ lineId: "A6.05", speaker: man, what: "line", startTick: T, endTick: T + 60, cutTick: null, momentId: "A6.m01" });
  /** The night's world at its end, its talk emptied, with nothing happening: `hisRow` is called by hand from here. */
  const quietWorld = async (): Promise<{ world: World; ctx: Ctx; T0: number }> => {
    const [night] = await nights();
    const world = night.world;
    world.talk.speaking = [];
    world.talk.started = [];
    world.talk.coming = [];
    world.game.happenings = [];
    return { world, ctx: night.ctx, T0: world.tick + 10 * SPACING };
  };
  const wordlessRows = (world: World) => world.sound.events.filter((e) => String(e.key).startsWith("wordless:"));

  it("waits the settle, starts, is stopped for a line of the talk, and keeps the row's most and the spacing", async () => {
    const { world, ctx, T0 } = await quietWorld();
    const pour = ev({ kind: "drink_poured_for", man: "Donnie", plainForHands: 2 });
    const rowsBefore = wordlessRows(world).length;
    const run = (T: number, talks?: SpokenLine) => hisRow(world, "Donnie", T, ctx, talks);
    // The happenings on T0 (a drink for Donnie, and one for Vince): nothing until the settle has passed, then the row for its own length.
    world.game.happenings = [pour, ev({ kind: "drink_poured_for", man: "Vince", plainForHands: 2 })];
    expect(run(T0)).toBeUndefined();
    expect(hisRow(world, "Vince", T0, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T0 + 1; T < T0 + SETTLE; T++) {
      expect(run(T), `tick ${T - T0}`).toBeUndefined();
      expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    }
    const first = run(T0 + SETTLE);
    expect(first).toEqual({ lineId: "F1.45", speaker: "Donnie", what: "sound", startTick: T0 + SETTLE, endTick: T0 + SETTLE + ticksOf(1.11), cutTick: null, momentId: null });
    expect(wordlessRows(world).length).toBe(rowsBefore + 1);
    expect(wordlessRows(world).at(-1)).toMatchObject({ action: "play", id: "F1.45", kind: "line", source: "Donnie.mouth", key: "wordless:Donnie" });
    // Vince, whose want is as ready, makes none while Donnie's is live.
    expect(hisRow(world, "Vince", T0 + SETTLE, ctx, undefined)).toBeUndefined();
    // A line of the talk takes Donnie's mouth 20 ticks in: the line is given back, and one stop row is written.
    for (let T = T0 + SETTLE + 1; T < T0 + SETTLE + 20; T++) {
      expect(run(T)?.lineId).toBe("F1.45");
      expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    }
    const his = line("Donnie", T0 + SETTLE + 20);
    expect(run(T0 + SETTLE + 20, his)).toBe(his);
    expect(wordlessRows(world).at(-1)).toMatchObject({ action: "stop", id: "F1.45", key: "wordless:Donnie", gain: 0 });
    expect(run(T0 + SETTLE + 21, his)).toBe(his);
    expect(wordlessRows(world).length).toBe(rowsBefore + 2);
    expect(wordlessOf(world).at(-1)).toMatchObject({ id: "F1.45", man: "Donnie", tick: T0 + SETTLE, endTick: T0 + SETTLE + 20 });

    // A second pour inside the spacing: no sound. (The line has ended; the table settles again first.)
    const T1 = T0 + SETTLE + 200;
    world.game.happenings = [pour];
    expect(run(T1)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T1 + 1; T < T1 + 4 * SETTLE; T++) expect(run(T)).toBeUndefined();
    // After the spacing: the second and last of the night.
    const T2 = T0 + SETTLE + SPACING + 10;
    world.game.happenings = [pour];
    expect(run(T2)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T2 + 1; T < T2 + SETTLE; T++) expect(run(T)).toBeUndefined();
    expect(run(T2 + SETTLE)?.lineId).toBe("F1.45");
    for (let T = T2 + SETTLE + 1; T < T2 + SETTLE + ticksOf(1.11); T++) expect(run(T)?.lineId).toBe("F1.45");
    expect(run(T2 + SETTLE + ticksOf(1.11))).toBeUndefined();
    // A third, well after the spacing: the row has been made its most times.
    const T3 = T2 + 2 * SPACING;
    world.game.happenings = [pour];
    expect(run(T3)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T3 + 1; T < T3 + 4 * SETTLE; T++) expect(run(T)).toBeUndefined();
    expect(wordlessRows(world).length).toBe(rowsBefore + 3);
  }, 600000);

  it("does not start where a line was live inside the settle, and drops the want when its window has passed", async () => {
    const { world, ctx } = await quietWorld();
    const T0 = world.tick + 40 * SPACING;
    // What he wanted in the test above is long past: one call drops it.
    expect(hisRow(world, "Vince", T0 - 1, ctx, undefined)).toBeUndefined();
    const before = wordlessOf(world).length;
    const pour = ev({ kind: "drink_poured_for", man: "Vince", plainForHands: 2 });
    world.game.happenings = [pour];
    expect(hisRow(world, "Vince", T0, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    // Sal speaks from 10 ticks after the happening for 3 seconds: Vince's want (settle 51, window 90) passes.
    const sal = line("Sal", T0 + 10);
    sal.endTick = T0 + 190;
    world.talk.speaking = [sal];
    for (let T = T0 + 1; T < T0 + 190; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    world.talk.speaking = [];
    for (let T = T0 + 190; T < T0 + 400; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    expect(wordlessOf(world).length).toBe(before);
    // The same happening at a table that stays quiet: the sound, on the tick the settle ends.
    const T1 = T0 + 1000;
    world.game.happenings = [pour];
    expect(hisRow(world, "Vince", T1, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T1 + 1; T < T1 + SETTLE; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    expect(hisRow(world, "Vince", T1 + SETTLE, ctx, undefined)?.lineId).toBe("F1.20");
    expect(wordlessOf(world).at(-1)).toMatchObject({ id: "F1.20", man: "Vince", tick: T1 + SETTLE });
  }, 600000);

  it("says no row in a world of a review piece (a preset with picked rows), live or in a take, where the same world under the night's own preset says it", async () => {
    // The list in the file is the presets' own: every preset with picked rows, and no other.
    expect([...PICKED_PIECES].sort()).toEqual(Object.keys(gamePresets).filter((name) => (gamePresets as Record<string, { picks?: unknown }>)[name]!.picks !== undefined).sort());
    expect(PICKED_PIECES).toContain("review.hand");
    const { world, ctx } = await quietWorld();
    // Later than every tick of the tests above (they end before the night's last tick + 80 spacings).
    const T0 = world.tick + 80 * SPACING;
    const own = world.preset;
    expect(PICKED_PIECES).not.toContain(own);
    const rowsBefore = wordlessRows(world).length;
    const tryAt = (at: number): SpokenLine | undefined => {
      let got: SpokenLine | undefined;
      world.game.happenings = [ev({ kind: "drink_poured_for", man: "Donnie", plainForHands: 2 })];
      got = hisRow(world, "Donnie", at, ctx, undefined);
      world.game.happenings = [];
      for (let T = at + 1; T < at + 4 * SETTLE; T++) got = got ?? hisRow(world, "Donnie", T, ctx, undefined);
      return got;
    };
    for (const mode of ["capture", "live"] as const) {
      world.preset = "review.hand";
      world.mode = mode;
      expect(tryAt(T0)).toBeUndefined();
      expect(wordlessRows(world).length).toBe(rowsBefore);
    }
    world.preset = own;
    world.mode = "capture";
    // A new night in this world: the counts of the tests before this one are not his any more.
    world.game.happenings = [ev({ kind: "night_started" })];
    expect(hisRow(world, "Donnie", T0 + 9 * SPACING, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    expect(tryAt(T0 + 10 * SPACING)?.lineId).toBe("F1.45");
    expect(wordlessRows(world).length).toBe(rowsBefore + 1);
  }, 600000);

  it("says no row in a world with no shipped list, in the modes probe and face, or in a world told to leave it out", async () => {
    const { ctx } = await quietWorld();
    const tryIn = (world: World): SpokenLine | undefined => {
      let got: SpokenLine | undefined;
      world.game.happenings = [ev({ kind: "drink_poured_for", man: "Donnie", plainForHands: 2 })];
      got = hisRow(world, "Donnie", 100, ctx, undefined);
      world.game.happenings = [];
      for (let T = 101; T < 100 + 4 * SETTLE; T++) got = got ?? hisRow(world, "Donnie", T, ctx, undefined);
      expect(world.sound.events).toEqual([]);
      return got;
    };
    // No talk was started on this world: no row has a file here (`hasLineFile` is false).
    expect(tryIn(emptyWorld(config, 5, "capture"))).toBeUndefined();
    expect(tryIn(emptyWorld(config, 5, "probe"))).toBeUndefined();
    expect(tryIn(emptyWorld(config, 5, "face"))).toBeUndefined();
    const left = emptyWorld(config, 5, "live");
    leaveWordlessOut(left);
    expect(tryIn(left)).toBeUndefined();
    // A line of the talk is always given back as it is.
    const his: SpokenLine = { lineId: "A6.05", speaker: "Donnie", what: "line", startTick: 1, endTick: 99, cutTick: null, momentId: "A6.m01" };
    expect(hisRow(emptyWorld(config, 5, "probe"), "Donnie", 5, ctx, his)).toBe(his);
    expect(hisRow(emptyWorld(config, 5, "live"), "Donnie", 5, ctx, his)).toBe(his);
  }, 600000);
});
