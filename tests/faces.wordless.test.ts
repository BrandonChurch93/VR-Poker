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
//   5. THE EXACT HOLDS: no sound starts where a line of the talk already queued, timed or coming, the game's
//      next scheduled step or the next nudge of a slow player is due before the sound's end, nor on a step the
//      game has a happening on. By hand at the exact boundary (due on the last tick of the sound: held; due on
//      the tick after: started), with nothing scheduled, with a step overdue, and on real nights: on seeds 5
//      and 6 no line of another man starts inside a sound and none is stopped.
// PRINTED, not barred: how many sounds the night had and which.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type SpokenLine, type World } from "../src/core/world";
import { gamePresets } from "../src/capture/presets";
import { dueBefore, hisRow, leaveWordlessOut, PICKED_PIECES, rowOfHappening, ROWS, SETTLE_SECONDS, SPACING_SECONDS, storyStartOf, UNDER_SECONDS, wordlessHeldOf, wordlessOf } from "../src/faces/wordless";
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

  it("holds 14 rows, each once; F1.27 alone is made under a line", () => {
    expect(ROWS.map((r) => r.id).sort()).toEqual(["F1.06", "F1.08", "F1.16", "F1.18", "F1.19", "F1.20", "F1.22", "F1.23", "F1.24", "F1.25", "F1.26", "F1.27", "F1.29", "F1.45"]);
    expect(ROWS.filter((r) => r.under).map((r) => r.id)).toEqual(["F1.27"]);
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
  it("F1.27: the first line of a longer story Donnie tells, for Vince alone, where the moment holds no cue of that sound", () => {
    const moments = (json("script/moments.json") as { moments: { id: string; block: string; teller?: string; entries: { id: string; speaker: string }[] }[] }).moments;
    const started = (lineId: string, speaker: ManName, momentId: string): SpokenLine => ({ lineId, speaker, what: "line", startTick: 0, endTick: 276, cutTick: null, momentId });
    // The two stories Donnie tells, by the script: the weather girl holds the cue D2.r01, whose sound is F1.27; the Velvet Hammer holds none.
    expect(moments.filter((m) => m.block === "D2" && m.teller === "Donnie").map((m) => `${m.id} ${m.entries[0]!.id}`)).toEqual(["D2.m01 D2.01", "D2.m02 D2.29"]);
    expect(moments.find((m) => m.id === "D2.m01")!.entries.map((e) => e.id)).toContain("D2.r01");
    expect(storyStartOf(started("D2.29", "Donnie", "D2.m02"), "Vince")).toBe("F1.27");
    expect(storyStartOf(started("D2.29", "Donnie", "D2.m02"), "Sal")).toBeNull();
    expect(storyStartOf(started("D2.29", "Donnie", "D2.m02"), "Donnie")).toBeNull();
    expect(storyStartOf(started("D2.01", "Donnie", "D2.m01"), "Vince"), "the weather girl is left to its cue").toBeNull();
    expect(storyStartOf(started("D2.31", "Donnie", "D2.m02"), "Vince"), "a later line of the story").toBeNull();
    expect(storyStartOf(started("D2.30", "Sal", "D2.m02"), "Vince")).toBeNull();
    expect(storyStartOf(started("D2.109", "Donnie", "D2.m06"), "Vince"), "Donnie starts Vince's own story").toBeNull();
    expect(storyStartOf(started("D2.57", "Sal", "D2.m03"), "Vince")).toBeNull();
    expect(storyStartOf({ ...started("D2.29", "Donnie", "D2.m02"), momentId: null }, "Vince")).toBeNull();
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

type Walked = { said: string; tick: number; talk: string[]; happenings: string[]; actions: string[]; world: World; ctx: Ctx; faces: Map<string, number>; inTalk: string[]; liveAt: number[]; triggers: { id: string; man: string; tick: number }[]; wins: { tick: number; strength: string | null }[] };
const walk = async (out: boolean, seed = 2, more: { until?: number; show?: number } = {}): Promise<Walked> => {
  const said = (await readTheList()) ? "the list read" : "SILENT LENGTHS";
  // `show`: the player's move `show`, handed to the game on that tick as a script's move (src/core/CONTRACT.md, section B).
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true, ...(more.show !== undefined ? { script: [{ tick: more.show, moves: [{ do: "show" }] }] } : {}) } as never);
  const world = night.engine.world as World;
  if (out) leaveWordlessOut(world);
  const triggers: Walked["triggers"] = [], wins: Walked["wins"] = [];
  const ids = new Set(ROWS.map((r) => r.id));
  const talk: string[] = [], happenings: string[] = [], actions: string[] = [], inTalk: string[] = [], liveAt: number[] = [];
  const faces = new Map<string, number>();
  for (let n = 0; n < (more.until ?? 400000) && !world.game.over; n++) {
    night.engine.step(1);
    // What each row is keyed to, as it happened: the game's happening, Sal's reach, the story's first line.
    const view = world.game.view;
    const told = { inHand: (seat: string) => Boolean(view && view.seats[seat as "You"]?.inHand && !view.seats[seat as "You"]?.folded) };
    for (const e of world.game.happenings) {
      for (const m of MEN) {
        const id = rowOfHappening(e, m, told as never);
        if (id) triggers.push({ id, man: m, tick: world.tick });
      }
      if (e.kind === "pot_ended" && e.endedBy === "everyone_folded" && e.winners.length === 1 && e.winners[0] === "You") wins.push({ tick: world.tick, strength: view?.seats.You.strength ?? null });
    }
    if (world.men.Sal.action === "push the pot" && world.men.Sal.actionSince === world.tick && !world.men.Sal.args.includes("Sal")) triggers.push({ id: "F1.16", man: "Sal", tick: world.tick });
    for (const l of world.talk.started) if (storyStartOf(l, "Vince")) triggers.push({ id: "F1.27", man: "Vince", tick: world.tick });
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
  return { said, tick: world.tick, talk, happenings, actions, world, ctx: night.engine.ctx, faces, inTalk, liveAt, triggers, wins };
};
const walked = new Map<number, Promise<[Walked, Walked]>>();
/** night.first of `seed`, played by the made-up player: with the wordless sounds, and without. One walk of each a seed. */
const nights = (seed = 2): Promise<[Walked, Walked]> => {
  let both = walked.get(seed);
  if (!both) walked.set(seed, (both = (async () => [await walk(false, seed), await walk(true, seed)] as [Walked, Walked])()));
  return both;
};
const startOf = (talkRow: string) => Number(talkRow.split(" ")[0]);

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
      expect(row.under, "night.first seed 2 has no story Donnie starts with no cue").toBeUndefined();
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
    // A MEASURE, printed: the talk cannot be asked what it says next, so a line may start inside a sound.
    const starts = night.talk.map(startOf);
    const inside = made.filter((m) => starts.some((t) => t >= m.tick && t < m.endTick));
    const cutShort = made.filter((m) => m.endTick - m.tick < ticksOf(ROWS.find((r) => r.id === m.id)!.seconds));
    console.log(`night.first seed 2: of ${made.length} wordless sounds, a line of the talk started inside ${inside.length} (${inside.map((m) => m.id).join(", ")}); ${cutShort.length} were stopped for the man's own line`);
  }, 600000);

  it("seeds 5 and 6, the made-up player: nine rows are heard, each after its own physical trigger and inside its window, none with a line started inside it", async () => {
    const heard = new Set<string>();
    const table: string[] = [];
    for (const seed of [5, 6]) {
      const night = await walk(false, seed);
      expect(night.said).toBe("the list read");
      for (const m of wordlessOf(night.world)) {
        const row = ROWS.find((r) => r.id === m.id)!;
        // The latest tick the row's own trigger may lie before the sound: the settle (or the wait under a story) and the window, and the 2 ticks between a step of the game and his own.
        const within = (row.under ? ticksOf(UNDER_SECONDS) : SETTLE) + ticksOf(row.withinSeconds) + 2;
        const from = night.triggers.filter((t) => t.id === m.id && t.man === m.man && t.tick < m.tick && m.tick - t.tick <= within).at(-1);
        expect(from, `${m.id} at ${m.tick} of seed ${seed} has no trigger of its own inside ${within} ticks before it`).toBeDefined();
        heard.add(m.id);
        table.push(`seed ${seed} ${m.man} ${m.id} "${row.on}": trigger ${from!.tick}, sound ${m.tick} to ${m.endTick}`);
      }
      // THE EXACT HOLDS on a real night: no line of the talk starts inside a sound made in a gap, and none is stopped short.
      for (const m of wordlessOf(night.world)) {
        const row = ROWS.find((r) => r.id === m.id)!;
        expect(m.endTick - m.tick, `${m.id} at ${m.tick} of seed ${seed} was stopped`).toBe(ticksOf(row.seconds));
        if (!row.under) expect(night.talk.filter((t) => startOf(t) >= m.tick - 1 && startOf(t) < m.endTick), `${m.id} at ${m.tick} of seed ${seed}`).toEqual([]);
      }
      const held = wordlessHeldOf(night.world);
      table.push(`seed ${seed}: wants held (once a want and a cause): by a line due ${held.filter((h) => h.by === "line").length}, by a step due ${held.filter((h) => h.by === "step").length}, by a nudge due ${held.filter((h) => h.by === "nudge").length}, on a step with a happening ${held.filter((h) => h.by === "happening").length}`);
      // The rows keyed and not heard on this night, with how often each was keyed.
      const not = ROWS.filter((r) => !wordlessOf(night.world).some((m) => m.id === r.id)).map((r) => `${r.id} ${night.triggers.filter((t) => t.id === r.id).length}`);
      table.push(`seed ${seed}: keyed and not heard (row, times keyed): ${not.join(", ")}`);
    }
    console.log(`THE ROWS ON A REAL PATH (night.first, capture, the made-up player, the list read)\n${table.join("\n")}`);
    // F1.08 is not heard on these two nights (it is on seeds 1 and 3: MEASURED in the header of src/faces/wordless.ts).
    expect([...heard].sort()).toEqual(["F1.06", "F1.18", "F1.19", "F1.20", "F1.22", "F1.23", "F1.25", "F1.27", "F1.29"]);
  }, 600000);

  it("F1.26 on a real path: the player wins with less than a pair, everyone folded, and shows; a pair shown names no row", async () => {
    // Found on the night itself: the first pot the made-up player wins with everyone folded, holding less than a pair (seed 4) or a pair (seed 6).
    const find = async (seed: number, strength: string) => {
      const first = (await walk(true, seed, { until: 20000 })).wins.find((w) => w.strength === strength);
      expect(first, `night.first seed ${seed}: no pot won with everyone folded and a hand of strength ${strength} in 20,000 ticks`).toBeDefined();
      return first!.tick;
    };
    const weakAt = await find(4, "weak");
    const weak = await walk(false, 4, { show: weakAt + 30, until: weakAt + 1100 });
    expect(weak.happenings).toContain(`${weakAt + 31} player_showed_after_win`);
    expect(weak.triggers.filter((t) => t.id === "F1.26")).toEqual([{ id: "F1.26", man: "Vince", tick: weakAt + 31 }]);
    const made = wordlessOf(weak.world).filter((m) => m.id === "F1.26");
    // A MEASURE, printed, not a pass: whether the scoff was heard, and the lines of the talk from the show on.
    const after = weak.talk.map((t) => t.split(" ")).filter((t) => Number(t[3]) > weakAt + 31).slice(0, 6).map((t) => `${t[1]} ${t[2]} ${t[0]} to ${t[3]}`);
    console.log(`F1.26, night.first seed 4: the player shows less than a pair at tick ${weakAt + 31}; Vince's scoff began ${made.length} times${made.length ? ` (tick ${made[0]!.tick})` : ""}; the talk from there: ${after.join("; ")}`);
    const live = new Set(weak.liveAt);
    for (const m of made) for (let t = m.tick - SETTLE + 1; t < m.tick; t++) expect(live.has(t), `a line live at ${t}`).toBe(false);
    // A pair: the same move on the same kind of pot, and no row is keyed or made.
    const pairAt = await find(6, "pair");
    const pair = await walk(false, 6, { show: pairAt + 30, until: pairAt + 1100 });
    expect(pair.happenings).toContain(`${pairAt + 31} player_showed_after_win`);
    expect(pair.triggers.filter((t) => t.id === "F1.26")).toEqual([]);
    expect(wordlessOf(pair.world).filter((m) => m.id === "F1.26")).toEqual([]);
  }, 600000);

  it("a night Donnie tells the Velvet Hammer in (seed 1): the same talk with and without, and Vince's F1.27 once, under the story's first line", async () => {
    const [withThem, without] = await nights(1);
    expect(withThem.said).toBe("the list read");
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);
    expect(withThem.inTalk).toEqual([]);
    const made = wordlessOf(withThem.world);
    console.log(`night.first seed 1, ${withThem.said}, ${withThem.tick} ticks: ${made.length} wordless sounds: ${made.map((m) => `${m.man} ${m.id} at ${m.tick}`).join(", ")}`);
    // The story's first line, as the talk started it: "tick speaker id endTick moment what cut".
    const first = withThem.talk.filter((t) => t.split(" ")[2] === "D2.29");
    expect(first.length).toBe(1);
    const [start, speaker, , end, moment] = first[0]!.split(" ");
    expect([speaker, moment]).toEqual(["Donnie", "D2.m02"]);
    const breaths = made.filter((m) => m.id === "F1.27");
    expect(breaths.length).toBe(1);
    const b = breaths[0]!;
    // MEASURED on this night: his step reads the started line at T = the line's startTick + 2 (his T is the step's tick + 1), and waits UNDER_SECONDS from there.
    expect(b.tick).toBe(Number(start) + 2 + ticksOf(UNDER_SECONDS));
    expect(b.endTick - b.tick).toBe(ticksOf(0.86));
    expect(b.endTick, "the story's first line is live for the whole breath").toBeLessThanOrEqual(Number(end));
    // No line of Vince's own starts, or is live, inside it; his face wears the row for its length.
    const vince = withThem.talk.map((t) => t.split(" ")).filter((t) => t[1] === "Vince" && Number(t[0]) < b.endTick && Number(t[3]) > b.tick);
    expect(vince).toEqual([]);
    expect(withThem.faces.get(`Vince F1.27 ${b.tick}`) ?? 0).toBeGreaterThanOrEqual(ticksOf(0.86) - 4);
    const play = withThem.world.sound.events.find((e) => e.key === "wordless:Vince" && e.id === "F1.27" && e.action === "play");
    expect(play).toMatchObject({ kind: "line", source: "Vince.mouth", tick: b.tick - 1 });
    // Every row but F1.27 began in a real gap, as on the other night.
    const live = new Set(withThem.liveAt);
    for (const m of made) if (m.id !== "F1.27") for (let t = m.tick - SETTLE + 1; t < m.tick; t++) expect(live.has(t), `a line live at ${t}, ${m.id} at ${m.tick}`).toBe(false);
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
    // The game is over: nothing of it is scheduled.
    world.game.nextStepTick = null;
    world.game.nextNudgeTick = null;
    // Nobody steps the men here: each sits idle with no idle business due (his puppet re-arms it on every step of a night).
    for (const m of MEN) Object.assign(world.men[m], { action: "idle", actionUntil: world.tick, nextBusinessAt: Number.MAX_SAFE_INTEGER });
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
    // Sal speaks from 10 ticks after the happening for 7.5 seconds: Vince's want (settle 51, a drink's window 390) passes.
    const window = ticksOf(ROWS.find((r) => r.id === "F1.20")!.withinSeconds);
    expect(SETTLE + window).toBe(441);
    const sal = line("Sal", T0 + 10);
    sal.endTick = T0 + 460;
    world.talk.speaking = [sal];
    for (let T = T0 + 1; T < T0 + 460; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    world.talk.speaking = [];
    for (let T = T0 + 460; T < T0 + 900; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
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

  it("a line of his own does not drop what he wants: Vince folds, says so, and sighs in the gap after, inside the window", async () => {
    const { world, ctx } = await quietWorld();
    const T0 = world.tick + 50 * SPACING;
    // A new night in this world: the counts of the night and of the tests before this one are not his any more.
    world.game.happenings = [ev({ kind: "night_started" })];
    expect(hisRow(world, "Vince", T0 - 5, ctx, undefined)).toBeUndefined();
    const before = wordlessOf(world).length;
    const fold = ev({ kind: "move", seat: "Vince", move: "fold" });
    world.game.happenings = [fold];
    expect(hisRow(world, "Vince", T0, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    // His own line from 10 ticks after his fold to 100 after: given back on each of its ticks.
    const his = line("Vince", T0 + 10);
    his.endTick = T0 + 100;
    for (let T = T0 + 1; T < T0 + 10; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    for (let T = T0 + 10; T < T0 + 100; T++) expect(hisRow(world, "Vince", T, ctx, his)).toBe(his);
    // The table is quiet from T0 + 100: the settle from the last tick of his line (T0 + 99), then the sigh.
    for (let T = T0 + 100; T < T0 + 99 + SETTLE; T++) expect(hisRow(world, "Vince", T, ctx, undefined), `tick ${T - T0}`).toBeUndefined();
    expect(hisRow(world, "Vince", T0 + 99 + SETTLE, ctx, undefined)).toEqual({ lineId: "F1.22", speaker: "Vince", what: "sound", startTick: T0 + 99 + SETTLE, endTick: T0 + 99 + SETTLE + ticksOf(0.9), cutTick: null, momentId: null });
    expect(wordlessOf(world).length).toBe(before + 1);
    // The same fold where his line runs past the window (settle 51 + 390): no sigh.
    const T1 = T0 + 2 * SPACING;
    world.game.happenings = [fold];
    expect(hisRow(world, "Vince", T1, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    const long = line("Vince", T1 + 1);
    long.endTick = T1 + 400;
    for (let T = T1 + 1; T < T1 + 400; T++) expect(hisRow(world, "Vince", T, ctx, long)).toBe(long);
    for (let T = T1 + 400; T < T1 + 900; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    expect(wordlessOf(world).length).toBe(before + 1);
    // The same fold, the table quiet, and the hand's pot ends before the settle is over: the sigh is about that hand and goes with it.
    const T2 = T0 + 4 * SPACING;
    world.game.happenings = [fold];
    expect(hisRow(world, "Vince", T2, ctx, undefined)).toBeUndefined();
    world.game.happenings = [ev({ kind: "pot_ended", endedBy: "everyone_folded", winners: ["Sal"], lostAtTheEnd: [] })];
    expect(hisRow(world, "Vince", T2 + 10, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    for (let T = T2 + 11; T < T2 + 600; T++) expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
    expect(wordlessOf(world).length).toBe(before + 1);
  }, 600000);

  it("THE EXACT HOLDS by hand: a line, a step or a nudge due on the sound's last tick holds it, due on the tick after does not; nothing scheduled holds nothing; a step overdue and a happening on the step hold", async () => {
    const { world, ctx } = await quietWorld();
    const LEN = ticksOf(ROWS.find((r) => r.id === "F1.23")!.seconds);
    const refused = ev({ kind: "move_refused", seat: "You", reason: "not_enough" });
    let n = 60;
    /** A new night, Vince's want of F1.23 at T, the table quiet: the first tick he may start on. */
    const wantAt = (): number => {
      const T = world.tick + n++ * SPACING;
      world.game.happenings = [ev({ kind: "night_started" })];
      expect(hisRow(world, "Vince", T - 5, ctx, undefined)).toBeUndefined();
      world.game.happenings = [refused];
      expect(hisRow(world, "Vince", T, ctx, undefined)).toBeUndefined();
      world.game.happenings = [];
      for (let t = T + 1; t < T + SETTLE; t++) expect(hisRow(world, "Vince", t, ctx, undefined)).toBeUndefined();
      return T + SETTLE;
    };
    const clear = () => {
      world.talk.coming = [];
      world.game.nextStepTick = null;
      world.game.nextNudgeTick = null;
      world.game.happenings = [];
    };
    const set: Record<"line" | "step" | "nudge", (tick: number) => void> = {
      line: (tick) => { world.talk.coming = [line("Sal", tick)]; },
      step: (tick) => { world.game.nextStepTick = tick; },
      nudge: (tick) => { world.game.nextNudgeTick = tick; },
    };
    for (const by of ["line", "step", "nudge"] as const) {
      // Due on the last tick of the sound (start + LEN - 1): held, on that tick and on each tick it stays so.
      const Tq = wantAt();
      const heldBefore = wordlessHeldOf(world).length;
      set[by](Tq + LEN - 1);
      expect(dueBefore(world, Tq + LEN), by).toEqual({ by, dueTick: Tq + LEN - 1 });
      expect(hisRow(world, "Vince", Tq, ctx, undefined), `${by} due on the sound's last tick`).toBeUndefined();
      expect(wordlessHeldOf(world).slice(heldBefore)).toEqual([{ id: "F1.23", man: "Vince", tick: Tq, by, dueTick: Tq + LEN - 1 }]);
      // Due on the tick after the sound's last (start + LEN): not held, the sound starts.
      set[by](Tq + 1 + LEN);
      expect(dueBefore(world, Tq + 1 + LEN), by).toBeNull();
      expect(hisRow(world, "Vince", Tq + 1, ctx, undefined)?.lineId, `${by} due on the tick after the sound`).toBe("F1.23");
      // Once a want and a cause: the hold is in the log once.
      expect(wordlessHeldOf(world).length).toBe(heldBefore + 1);
      clear();
    }
    // Nothing scheduled (null, and a world of an older take with neither field): no hold.
    {
      const Tq = wantAt();
      delete (world.game as { nextStepTick?: unknown }).nextStepTick;
      delete (world.game as { nextNudgeTick?: unknown }).nextNudgeTick;
      expect(dueBefore(world, Tq + LEN)).toBeNull();
      expect(hisRow(world, "Vince", Tq, ctx, undefined)?.lineId).toBe("F1.23");
      clear();
    }
    // A short time left: a step due on the very next tick, and a step overdue (a gate may put it off, never forward), hold for as long as they stand.
    {
      const Tq = wantAt();
      world.game.nextStepTick = Tq + 1;
      expect(hisRow(world, "Vince", Tq, ctx, undefined)).toBeUndefined();
      world.game.nextStepTick = Tq - 40;
      for (let t = Tq + 1; t < Tq + 20; t++) expect(hisRow(world, "Vince", t, ctx, undefined), `overdue, tick ${t - Tq}`).toBeUndefined();
      // The step is taken on this tick: its happening holds this step (the talk hears it after the men), and the tick after is free.
      world.game.nextStepTick = null;
      world.game.happenings = [ev({ kind: "move", seat: "Donnie", move: "call" })];
      expect(dueBefore(world, Tq + 20 + LEN)).toEqual({ by: "happening", dueTick: world.tick });
      expect(hisRow(world, "Vince", Tq + 20, ctx, undefined)).toBeUndefined();
      world.game.happenings = [];
      expect(hisRow(world, "Vince", Tq + 21, ctx, undefined)?.lineId).toBe("F1.23");
      clear();
    }
    // A hold that outlasts the window: the want is dropped and nothing is said (a timer that never speaks costs the sound: STATED).
    {
      const Tq = wantAt();
      const before = wordlessOf(world).length;
      for (let t = Tq; t < Tq + 400; t++) {
        world.game.nextNudgeTick = t + 5;
        expect(hisRow(world, "Vince", t, ctx, undefined)).toBeUndefined();
      }
      clear();
      for (let t = Tq + 400; t < Tq + 500; t++) expect(hisRow(world, "Vince", t, ctx, undefined)).toBeUndefined();
      expect(wordlessOf(world).length).toBe(before);
    }
  }, 600000);

  it("is held while his body is not free: a glass at his mouth, or his next idle business due before the sound ends", async () => {
    const { world, ctx } = await quietWorld();
    const T0 = world.tick + 70 * SPACING;
    world.game.happenings = [ev({ kind: "night_started" })];
    expect(hisRow(world, "Donnie", T0 - 5, ctx, undefined)).toBeUndefined();
    const before = wordlessOf(world).length;
    const LEN = ticksOf(ROWS.find((r) => r.id === "F1.45")!.seconds);
    const step = Math.ceil(config.clock.tickHz / config.clock.puppetStepHz);
    world.game.happenings = [ev({ kind: "drink_poured_for", man: "Donnie", plainForHands: 2 })];
    expect(hisRow(world, "Donnie", T0, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    const s = world.men.Donnie;
    // He sips to T0 + 100: no sound with the glass at his mouth, though the table is quiet and the settle has passed.
    Object.assign(s, { action: "sip", variant: 0, actionSince: T0 - 20, actionUntil: T0 + 100, nextBusinessAt: T0 + 100 + LEN + step - 1 });
    for (let T = T0 + 1; T < T0 + 100; T++) expect(hisRow(world, "Donnie", T, ctx, undefined), `tick ${T - T0}`).toBeUndefined();
    // Idle again, his next business due 1 tick before the sound and one step of his body would be over: held until it is not.
    Object.assign(s, { action: "idle", actionUntil: T0 + 100 });
    for (let T = T0 + 100; T <= T0 + 140; T++) expect(hisRow(world, "Donnie", T, ctx, undefined), `tick ${T - T0}`).toBeUndefined();
    // His puppet has put the business off (as it does on every step): the sound starts on that tick, inside the drink's window.
    s.nextBusinessAt = Number.MAX_SAFE_INTEGER;
    expect(hisRow(world, "Donnie", T0 + 141, ctx, undefined)?.lineId).toBe("F1.45");
    expect(wordlessOf(world).length).toBe(before + 1);
  }, 600000);

  it("F1.27 by hand: under the story's first line 90 ticks in, once a night; not under a line too short for it, nor with a line of his own coming", async () => {
    const { world, ctx } = await quietWorld();
    const T0 = world.tick + 60 * SPACING;
    world.game.happenings = [ev({ kind: "night_started" })];
    expect(hisRow(world, "Vince", T0 - 5, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    const before = wordlessOf(world).length;
    const UNDER = ticksOf(UNDER_SECONDS), LEN = ticksOf(0.86);
    const story = (at: number, ticks: number): SpokenLine => ({ lineId: "D2.29", speaker: "Donnie", what: "line", startTick: at - 1, endTick: at - 1 + ticks, cutTick: null, momentId: "D2.m02" });
    /** The story's first line is seen by his step at `at`; his step is called for 400 ticks; what he was on, by tick. */
    const tell = (at: number, ticks: number, coming: SpokenLine[] = []): Map<number, string> => {
      const l = story(at, ticks);
      const on = new Map<number, string>();
      for (let T = at; T < at + 400; T++) {
        world.talk.started = T === at ? [l] : [];
        world.talk.speaking = T < l.endTick ? [l] : [];
        world.talk.coming = coming.filter((c) => c.startTick > T);
        // A line of his own that has started is live, and is what his step is given, as in the game.
        const own = coming.find((c) => c.speaker === "Vince" && c.startTick <= T && c.endTick > T);
        if (own) world.talk.speaking.push(own);
        const got = hisRow(world, "Vince", T, ctx, own);
        if (own) { expect(got).toBe(own); continue; }
        if (got) on.set(T, got.lineId);
      }
      world.talk.started = [];
      world.talk.speaking = [];
      world.talk.coming = [];
      return on;
    };
    // A first line that ends before the breath would: none. (Live to at - 1 + 100; the breath would run to at + 90 + 52.)
    expect(tell(T0, 100).size).toBe(0);
    // A line of Vince's own coming inside the breath: none.
    const own = line("Vince", T0 + SPACING + UNDER + 20);
    expect(tell(T0 + SPACING, 276, [own]).size).toBe(0);
    expect(wordlessOf(world).length).toBe(before);
    // The story as the script has it (276 ticks): the breath from 90 ticks in, for its own length, on his mouth.
    const T2 = T0 + 2 * SPACING;
    const on = tell(T2, 276);
    expect([...on.keys()]).toEqual(Array.from({ length: LEN }, (_, i) => T2 + UNDER + i));
    expect(new Set(on.values())).toEqual(new Set(["F1.27"]));
    expect(wordlessOf(world).at(-1)).toEqual({ id: "F1.27", man: "Vince", tick: T2 + UNDER, endTick: T2 + UNDER + LEN });
    expect(wordlessRows(world).at(-1)).toMatchObject({ action: "play", id: "F1.27", kind: "line", source: "Vince.mouth", key: "wordless:Vince" });
    // The story again that night, well past the spacing: the row has been made its one time.
    expect(tell(T2 + 3 * SPACING, 276).size).toBe(0);
    expect(wordlessOf(world).length).toBe(before + 1);
  }, 600000);

  it("says no row in a world of the review piece review.hand, live or in a take, where the same world under the night's own preset says it", async () => {
    // The lead's B8119: the one piece, review.hand with its 23 picked rows, and no other preset by rule.
    expect(PICKED_PIECES).toEqual(["review.hand"]);
    expect((gamePresets as Record<string, { picks?: unknown }>)["review.hand"]!.picks).toBeDefined();
    const { world, ctx } = await quietWorld();
    // Later than every tick of the tests above (they end before the night's last tick + 80 spacings).
    const T0 = world.tick + 100 * SPACING;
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
