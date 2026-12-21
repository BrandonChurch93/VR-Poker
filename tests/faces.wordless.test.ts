// THE MEN'S WORDLESS REACTIONS (src/faces/wordless.ts; the lead's B8052 and B8067, Dec 15, 2026).
//
// THE BARS, by ticks:
//   1. THE TABLE: every row is a wordless row of script/lines.json of that man with that text, ships a voice
//      file (both codecs) and a face file of the table's own length, and is no row of the laugh pool.
//   2. THE KEYS: each row is named by its own happening and by no other.
//   3. THE TALK IS NOT MOVED: a whole night (night.first, seed 2, the list read, the engine alone) with these
//      sounds and without them has the same lines on the same ticks, the same happenings and the same actions
//      of the men. Each sound begins in a settled gap (F1.27 alone under Donnie's opening line), has one
//      play row from his mouth on the tick before, is on his face (faceLineId) and never in world.talk.
//   4. BY HAND, on a fresh night at a witnessed quiet tick: the wait, the sound's row, the stop for a line of the
//      talk, the row's most a night, the spacing, a row with no file, the modes probe and face.
//   5. THE EXACT HOLDS: no sound starts where a line of the talk already queued, timed or coming, the game's
//      next scheduled step or the next nudge of a slow player is due before the sound's end, nor on a step the
//      game has a happening on. By hand at the exact boundary (due on the last tick of the sound: held; due on
//      the tick after: started), with nothing scheduled, with a step overdue, and on real nights: on seeds 5,
//      6, 3 and 1 nothing stands booked inside a sound when it begins, and a sound is stopped only for a line
//      the player's own move brought after it began (seed 6: Donnie's F1.45; seed 1: Sal's F1.08).
// PRINTED, not barred: how many sounds the night had and which.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, stillInputs, type Ctx, type InputSource, type SpokenLine, type World } from "../src/core/world";
import { gamePresets } from "../src/capture/presets";
import { dueBefore, hisRow, leaveWordlessOut, PICKED_PIECES, CUT_FADE_SECONDS, rowOfHappening, ROWS, SETTLE_SECONDS, SPACING_SECONDS, storyStartOf, UNDER_SECONDS, wordlessCutOf, wordlessHeldOf, wordlessOf, wordlessWantedOf } from "../src/faces/wordless";
import type { GameEvent, ManName } from "../src/game/events";
import { cutByHisOwnLine, REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";
import { hasLineFile, nextLineTick, sirenStartTick } from "../src/talk/system";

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

type Walked = { said: string; tick: number; talk: string[]; happenings: string[]; actions: string[]; world: World; ctx: Ctx; faces: Map<string, number>; inTalk: string[]; liveAt: number[]; triggers: { id: string; man: string; tick: number; opener?: SpokenLine; alone?: Set<number> }[]; wins: { tick: number; strength: string | null }[]; shows: { own: number; read: number; held: { id: string; endTick: number }[] }[]; donnie: Map<number, { action: string; variant: number; until: number; next: number; happenings: number }>; allInAt: number; showStepAt: number; shownByHand: number; booked: Map<number, { line: number | null; step: number | null; nudge: number | null }>; inputs: { tick: number; what: string }[]; handShows: { tick: number; seat: string; pending: string; stepBooked: number | null; counted: boolean }[] };
const walk = async (out: boolean, seed = 2, more: { until?: number; show?: number; waitAtShow?: number; past?: number; bluff?: number[] } = {}): Promise<Walked> => {
  const said = (await readTheList()) ? "the list read" : "SILENT LENGTHS";
  // `show`: the player's move `show`, handed to the game on that tick as a script's move (src/core/CONTRACT.md, section B).
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true, ...(more.show !== undefined ? { script: [{ tick: more.show, moves: [{ do: "show" }] }] } : {}) } as never);
  const world = night.engine.world as World;
  if (out) leaveWordlessOut(world);
  const triggers: Walked["triggers"] = [], wins: Walked["wins"] = [];
  let story: Walked["triggers"][number] | undefined;
  // Each show of the player's after a win: the happening's OWN tick, the tick the men read it on (one later: what
  // `happenings` and `triggers` count), and the lines live then that BEGAN BEFORE the show. A line that starts on
  // the show's own tick is an answer to it and never a line that held the turn.
  const shows: Walked["shows"] = [];
  // Donnie's body after each step, from a drink poured for him to the end of his sigh's window (F1.45): what he
  // does, to when, when his next idle business is due, and the game's happenings of that step. Read, never run.
  const donnie: Walked["donnie"] = new Map();
  let pourWatch = -1;
  const ids = new Set(ROWS.map((r) => r.id));
  const talk: string[] = [], happenings: string[] = [], actions: string[] = [], inTalk: string[] = [], liveAt: number[] = [];
  const faces = new Map<string, number>();
  // What was booked, read after each step and never run: the next line of the talk, the game's next step, the next nudge.
  const booked: Walked["booked"] = new Map();
  // What the PLAYER did, as the game said it: his move, his draw, a move of his refused, his show. A human's move is booked nowhere.
  const inputs: Walked["inputs"] = [];
  // Every hand turned up at a showdown, with what the game waited on just before that step and whether a step stood
  // booked for it then. Only the player's own, unbooked one is counted as his doing (`counted`).
  const handShows: Walked["handShows"] = [];
  // `waitAtShow`: A PERSON AT HIS ALL IN. The made-up player plays the night to the player's first all in. From that
  // tick the player's hands are still (a person who waits); when the game comes to his step `show` (the showdown waits
  // on his cards) he turns them up `waitAtShow` ticks into it, handed to the game as a script's move, and the made-up
  // player plays on. `past`: the walk stops that many ticks after the all in.
  let allInAt = -1, showStepAt = -1, shownByHand = -1;
  const give: unknown[] = [];
  // `bluff`: A PLAYER WHO BLUFFS, to find a night with more than one shown bluff (the lead's B8379). Every move is a
  // legal move of the player's, handed to the game as a script's move 20 ticks into his step, the made-up player's
  // hands still for that step: holding less than a pair he keeps all five at the draw; on his turn he pushes his
  // stacks (a bet or a raise, the rest slid back) where every man still in holds less than a pair too, else folds to a
  // bet or knocks; holding one pair with every man still in weak he bets and gives one card of the pair at the draw.
  // The script READS THE MEN'S CARDS to pick its hands: it is a search for a sequence a person can play, not a claim
  // that a person would know. Every pot he wins so with everyone folded he turns his cards up `bluff[i]` ticks after;
  // below zero he keeps that one face down.
  let bluffStep = -1, bluffAt = -1, bluffMove: unknown = null, bluffBack = false;
  const bluffShows: { at: number; asked: boolean }[] = [];
  if (more.waitAtShow !== undefined || more.bluff) {
    night.setSource({ name: "scripted", at: (tick: number) => {
      const i = stillInputs(tick, config);
      for (const m of give.splice(0)) i.presses.push(`move:${JSON.stringify(m)}`);
      return i;
    } } as InputSource);
  }
  for (let n = 0; n < (more.until ?? 400000) && !world.game.over; n++) {
    if (more.waitAtShow !== undefined && allInAt >= 0) {
      if (shownByHand < 0) {
        world.hands.autoplay = false;
        const p = world.game.pending;
        if (p?.actor === "You" && p.what === "show") {
          if (showStepAt < 0) showStepAt = world.tick;
          if (world.tick === showStepAt + more.waitAtShow) {
            give.push({ do: "show" });
            shownByHand = world.tick + 1;
          }
        }
      } else if (world.tick > shownByHand) world.hands.autoplay = true;
      if (more.past !== undefined && world.tick >= allInAt + more.past) break;
    }
    if (more.bluff) {
      const g = world.game, v = g.view;
      if (bluffBack && !(g.pending?.actor === "You" && g.stepNumber === bluffStep)) { world.hands.autoplay = true; bluffBack = false; }
      if (g.pending?.actor === "You" && g.stepNumber !== bluffStep && v) {
        bluffStep = g.stepNumber;
        bluffMove = null;
        const me = v.seats.You, what = g.pending.what;
        const allWeak = MEN.filter((m) => v.seats[m].inHand && !v.seats[m].folded).every((m) => v.seats[m].strength === "weak");
        if (what === "turn" || what === "draw") {
          if (allWeak && me.handKind === "pair") {
            const ranks = me.cards.map((c) => c.rank);
            bluffMove = what === "draw" ? { do: "cards_past_line", cards: [ranks.findIndex((r, k) => ranks.indexOf(r) !== k)] } : { do: "push_stacks", stacks: me.stacks };
          } else if (me.strength === "weak") {
            bluffMove = what === "draw" ? { do: "knock" } : allWeak ? { do: "push_stacks", stacks: me.stacks } : v.toCallStacks > 0 ? { do: "cards_past_line", cards: [] } : { do: "knock" };
          }
        }
        if (bluffMove) { bluffAt = world.tick + 20; world.hands.autoplay = false; }
      }
      if (bluffMove && world.tick === bluffAt) { give.push(bluffMove); bluffMove = null; bluffBack = true; }
      for (const w of bluffShows) if (!w.asked && world.tick === w.at) { give.push({ do: "show" }); w.asked = true; }
    }
    // The showdown waiting on the player's own cards, read BEFORE the step: the game's step is his own `show` and no
    // step stands booked for it (the game never moves for him; a show the game timed would stand booked, as a man's
    // does). Only then are cards of his turned up on this step his own doing.
    const pendingBefore = world.game.pending, stepBookedBefore = world.game.nextStepTick ?? null;
    const hisShow = pendingBefore?.actor === "You" && pendingBefore.what === "show" && stepBookedBefore === null;
    night.engine.step(1);
    if (allInAt < 0 && world.game.happenings.some((e) => e.kind === "player_all_in")) allInAt = world.tick;
    if (more.bluff) for (const e of world.game.happenings) if (e.kind === "pot_ended" && e.endedBy === "everyone_folded" && e.winners.length === 1 && e.winners[0] === "You" && world.game.view?.seats.You.strength === "weak" && bluffShows.length < more.bluff.length) bluffShows.push({ at: more.bluff[bluffShows.length]! < 0 ? -1 : world.tick + more.bluff[bluffShows.length]!, asked: false });
    // What each row is keyed to, as it happened: the game's happening, Sal's reach, the story's first line.
    const view = world.game.view;
    const told = { inHand: (seat: string) => Boolean(view && view.seats[seat as "You"]?.inHand && !view.seats[seat as "You"]?.folded) };
    booked.set(world.tick, { line: nextLineTick(world), step: world.game.nextStepTick ?? null, nudge: world.game.nextNudgeTick ?? null });
    for (const e of world.game.happenings) {
      const seat = (e as { seat?: string }).seat;
      if (((e.kind === "move" || e.kind === "cards_swapped") && seat === "You") || e.kind === "move_refused" || e.kind === "player_all_in" || e.kind === "player_showed_after_win") inputs.push({ tick: world.tick, what: `${e.kind}${e.kind === "move" ? ` ${(e as { move: string }).move}` : ""}` });
      if (e.kind === "hand_shown") {
        const counted = seat === "You" && hisShow;
        handShows.push({ tick: world.tick, seat: String(seat), pending: `${pendingBefore?.actor} ${pendingBefore?.what}`, stepBooked: stepBookedBefore, counted });
        if (counted) inputs.push({ tick: world.tick, what: "hand_shown at his own step show" });
      }
      for (const m of MEN) {
        const id = rowOfHappening(e, m, told as never);
        if (id) triggers.push({ id, man: m, tick: world.tick });
        if (id === "F1.45") pourWatch = world.tick + SETTLE + ticksOf(ROWS.find((r) => r.id === id)!.withinSeconds) + 2;
      }
      if (e.kind === "pot_ended" && e.endedBy === "everyone_folded" && e.winners.length === 1 && e.winners[0] === "You") wins.push({ tick: world.tick, strength: view?.seats.You.strength ?? null });
      if (e.kind === "player_showed_after_win") {
        const own = (e as { tick: number }).tick;
        shows.push({ own, read: world.tick, held: world.talk.speaking.filter((l) => l.cutTick === null && l.endTick > world.tick && l.startTick < own).map((l) => ({ id: l.lineId, endTick: l.endTick })) });
      }
    }
    if (world.men.Sal.action === "push the pot" && world.men.Sal.actionSince === world.tick && !world.men.Sal.args.includes("Sal")) triggers.push({ id: "F1.16", man: "Sal", tick: world.tick });
    for (const l of world.talk.started) if (storyStartOf(l, "Vince")) {
      story = { id: "F1.27", man: "Vince", tick: world.tick, opener: l, alone: new Set() };
      triggers.push(story);
    }
    if (story?.opener && world.tick < story.opener.endTick && world.talk.speaking.length === 1 &&
        world.talk.speaking[0] === story.opener && story.opener.cutTick === null) story.alone!.add(world.tick);
    for (const l of world.talk.started) talk.push(`${l.startTick} ${l.speaker} ${l.lineId} ${l.endTick} ${l.momentId} ${l.what} ${l.cutTick}`);
    for (const l of [...world.talk.started, ...world.talk.speaking, ...world.talk.coming]) if (ids.has(l.lineId)) inTalk.push(`${world.tick} ${l.lineId}`);
    if (world.talk.speaking.some((l) => l.cutTick === null && l.endTick > world.tick)) liveAt.push(world.tick);
    for (const e of world.game.happenings) happenings.push(`${world.tick} ${e.kind}`);
    if (world.tick <= pourWatch) {
      const d = world.men.Donnie;
      donnie.set(world.tick, { action: d.action, variant: d.variant, until: d.actionUntil, next: d.nextBusinessAt, happenings: world.game.happenings.length });
    }
    for (const m of MEN) {
      const s = world.men[m];
      if (s.actionSince === world.tick) actions.push(`${world.tick} ${m} ${s.action}#${s.variant} ${s.actionUntil}`);
      if (s.faceLineId && ids.has(s.faceLineId)) faces.set(`${m} ${s.faceLineId} ${s.faceLineSince}`, (faces.get(`${m} ${s.faceLineId} ${s.faceLineSince}`) ?? 0) + 1);
    }
  }
  return { said, tick: world.tick, talk, happenings, actions, world, ctx: night.engine.ctx, faces, inTalk, liveAt, triggers, wins, shows, donnie, booked, inputs, handShows, allInAt, showStepAt, shownByHand };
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
    expect(made.some((m) => m.id !== "F1.27"), "at least one real gap, not just the story").toBe(true);
    expect(night.inTalk).toEqual([]);
    const live = new Set(night.liveAt);
    const plays = night.world.sound.events.filter((e) => String(e.key).startsWith("wordless:") && e.action === "play");
    expect(plays.length).toBe(made.length);
    const lastOf = new Map<string, number>();
    const count = new Map<string, number>();
    for (const m of made) {
      const row = ROWS.find((r) => r.id === m.id)!;
      expect(row.man).toBe(m.man);
      // The game steps before the men. Sal's own push and the talk step after hisRow,
      // so only those two triggers reach him one tick after the walk records them.
      const wait = m.id === "F1.27" ? 1 + ticksOf(UNDER_SECONDS) : m.id === "F1.16" ? 1 + SETTLE : SETTLE;
      const trigger = night.triggers.filter((t) => t.man === m.man && t.id === m.id &&
        m.tick >= t.tick + wait && m.tick <= t.tick + wait + ticksOf(row.withinSeconds)).at(-1);
      expect(trigger, `${m.id} at ${m.tick} needs its own trigger in the window`).toBeDefined();
      console.log(`${m.id}: trigger ${trigger!.tick}, sound [${m.tick}, ${m.endTick})`, trigger!.opener ?? "");
      if (m.id === "F1.27") {
        expect(row.under).toBe(true);
        const opener = trigger!.opener!;
        expect(opener).toMatchObject({ speaker: "Donnie", what: "line", cutTick: null });
        expect(opener.startTick).toBe(trigger!.tick - 1);
        expect(opener.endTick).toBeGreaterThanOrEqual(m.endTick);
        expect(m.endTick - m.tick).toBe(ticksOf(row.seconds));
        for (let t = m.tick; t < m.endTick; t++) expect(trigger!.alone!.has(t), `expected only the opening line at ${t}`).toBe(true);
      } else {
        expect(row.under).toBeUndefined();
        // No line of the talk was live on any of the SETTLE ticks before it began (the talk's state after tick t-1 is what his step reads at t).
        for (let t = m.tick - SETTLE + 1; t < m.tick; t++) expect(live.has(t), `a line live at ${t}, ${m.id} at ${m.tick}`).toBe(false);
      }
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

  // THE BARS OF A REAL NIGHT (the lead's B8331 and B8341, Dec 16, 2026: "distinguish scheduled future lines vs surprise
  // input; cut short on speech as necessary ... Retain exact duration on uncut lines, no booked conflicts"). For every
  // sound made in a gap:
  //   NO BOOKED CONFLICT  on the step it began and on the step before, nothing was booked before the end its whole file
  //                       would have: the next line of the talk, the game's next step and the next nudge, each READ by
  //                       this test after every step (`booked`), not taken from the file under test;
  //   UNCUT, EXACT        with no line of the talk started inside it, it lasts its file's whole length to the tick;
  //   A SURPRISE, CUT     a line started inside it (any man's: his own too, where he is the one who calls the player's move) follows something the PLAYER did between the sound's start
  //                       and that line (`inputs`: his move, his draw, a refusal, his show; booked nowhere), and the
  //                       sound was stopped for it: its stop row's fade ends on or before the line's first tick, and
  //                       its row in the log ends there. A line started inside with no input of the player's before
  //                       it is a fault.
  // A sound under a story (F1.27) lasts its whole length under the line it is made under.
  const bars = (night: Walked, seed: number, table: string[], heard: Set<string>): { cut: number } => {
    let cut = 0;
    const stops = night.world.sound.events.filter((e) => String(e.key).startsWith("wordless:") && e.action === "stop");
    for (const m of wordlessOf(night.world)) {
      const row = ROWS.find((r) => r.id === m.id)!;
      const name = `${m.id} at ${m.tick} of seed ${seed}`;
      // The latest tick the row's own trigger may lie before the sound: the settle (or the wait under a story) and the window, and the 2 ticks between a step of the game and his own.
      const within = (row.under ? ticksOf(UNDER_SECONDS) : SETTLE) + ticksOf(row.withinSeconds) + 2;
      const from = night.triggers.filter((t) => t.id === m.id && t.man === m.man && t.tick < m.tick && m.tick - t.tick <= within).at(-1);
      expect(from, `${name} has no trigger of its own inside ${within} ticks before it`).toBeDefined();
      heard.add(m.id);
      const full = ticksOf(row.seconds);
      if (row.under) {
        expect(m.endTick - m.tick, `${name} (under a line) was stopped`).toBe(full);
        table.push(`seed ${seed} ${m.man} ${m.id} "${row.on}": trigger ${from!.tick}, sound ${m.tick} to ${m.endTick}, under its line`);
        continue;
      }
      // Read after the tick before it, nothing stands booked before its end, overdue or to come. Read a tick sooner,
      // nothing to come does: a step that stood due on that very tick is taken on the next and is past by the sound's
      // start (MEASURED seed 3: Vince's check, due 76,625, taken 76,626, is the trigger of his F1.18 on 76,627).
      for (const at of [m.tick - 2, m.tick - 1]) {
        const b = night.booked.get(at)!;
        for (const [what, due] of Object.entries(b)) expect(due === null || due >= m.tick + full || (at === m.tick - 2 && due <= at), `${name}: a ${what} was booked for ${due}, before its end ${m.tick + full}, as read on ${at}`).toBe(true);
      }
      const inside = night.talk.filter((t) => startOf(t) >= m.tick - 1 && startOf(t) < m.tick + full);
      if (inside.length === 0) {
        expect(m.endTick - m.tick, `${name} was stopped with no line started inside it`).toBe(full);
        table.push(`seed ${seed} ${m.man} ${m.id} "${row.on}": trigger ${from!.tick}, sound ${m.tick} to ${m.endTick}, whole`);
        continue;
      }
      cut++;
      const L = startOf(inside[0]!);
      const [, speaker, lineId, , moment] = inside[0]!.split(" ");
      const did = night.inputs.filter((i) => i.tick >= m.tick - 1 && i.tick <= L);
      expect(did.length, `${name}: ${speaker}'s ${lineId} started inside on ${L} and the player had done nothing since the sound began`).toBeGreaterThan(0);
      expect(m.endTick, `${name}: its row ends by the line's first tick ${L}`).toBeLessThanOrEqual(L);
      expect(m.endTick - m.tick, `${name}: cut short`).toBeLessThan(full);
      const stop = stops.filter((e) => e.id === m.id && e.key === `wordless:${m.man}` && e.tick >= m.tick && e.tick <= L);
      expect(stop.length, `${name}: one stop row`).toBe(1);
      expect(stop[0]!.tick + stop[0]!.fadeTicks, `${name}: the fade is over by the line's first tick`).toBeLessThanOrEqual(L);
      expect(stop[0]!.fadeTicks).toBeGreaterThanOrEqual(1);
      expect(stop[0]!.fadeTicks).toBeLessThanOrEqual(ticksOf(CUT_FADE_SECONDS));
      expect(wordlessCutOf(night.world).filter((c) => c.id === m.id && c.man === m.man && c.tick === m.endTick), `${name}: counted as cut for an unbooked line`).toEqual([{ id: m.id, man: m.man, tick: m.endTick, lineTick: L }]);
      table.push(`seed ${seed} ${m.man} ${m.id} "${row.on}": trigger ${from!.tick}, sound ${m.tick} to ${m.endTick} of ${m.tick + full}: CUT for ${speaker}'s ${lineId} (${moment}) on ${L}, after the player's ${did.map((i) => `${i.what} on ${i.tick}`).join(", ")}; stop row ${stop[0]!.tick}, fade ${stop[0]!.fadeTicks}`);
    }
    // Every cut the file counts is one of the above: none for a line that did not start.
    expect(wordlessCutOf(night.world).length, `seed ${seed}: cuts for an unbooked line`).toBe(cut);
    const held = wordlessHeldOf(night.world);
    table.push(`seed ${seed}: wants held (once a want and a cause): by a line due ${held.filter((h) => h.by === "line").length}, by a step due ${held.filter((h) => h.by === "step").length}, by a nudge due ${held.filter((h) => h.by === "nudge").length}, on a step with a happening ${held.filter((h) => h.by === "happening").length}`);
    // The rows keyed and not heard on this night, with how often each was keyed.
    const not = ROWS.filter((r) => !wordlessOf(night.world).some((m) => m.id === r.id)).map((r) => `${r.id} ${night.triggers.filter((t) => t.id === r.id).length}`);
    table.push(`seed ${seed}: keyed and not heard (row, times keyed): ${not.join(", ")}`);
    return { cut };
  };

  // DONNIE'S SIGH AT A DRINK, POUR BY POUR (F1.45; the lead's B11891, Dec 18, 2026: "distinguish whether owed answer
  // or optional ... actual triggered case plus adverse control with the rules"). The row is owed by nothing: its want
  // is dropped when its window passes (the header of src/faces/wordless.ts). So a pour with no sigh is a fault only
  // where a tick of the window was free. For every tick T the sigh may start on (the settle after the pour to the
  // window's end), this test names by its own reading of the walk, as his step read it (the state after T - 1), the
  // FIRST rule that keeps the sigh off T:
  //   a line        a line of the talk live on one of the settle's ticks before T;
  //   a sound       a sound of this file being made by any man;
  //   booked        a happening of the game on T's own step, or a line, a step or a nudge booked before the sigh's end;
  //   most, spacing the row made its most times, or his last sound begun less than the spacing before;
  //   his mouth     a sip, a puff or a peanut with a hand at his mouth, not over;
  //   his business  his next idle business due before the sigh's end and one step of his body.
  // A tick none of them holds is FREE. The sigh starts on the first free tick and on no other; with no free tick
  // there is none. No tick is written here: every number is read from the walk.
  const F145 = ROWS.find((r) => r.id === "F1.45")!;
  type Pour = { pour: number; firstFree: number; made: number[]; lasted: number[]; why: Record<string, number>; due: number };
  const pours = (night: Walked, seed: number, table: string[]): Pour[] => {
    const full = ticksOf(F145.seconds), step = Math.ceil(config.clock.tickHz / config.clock.puppetStepHz);
    const live = new Set(night.liveAt);
    const all = wordlessOf(night.world);
    const out: Pour[] = [];
    for (const p of night.triggers.filter((t) => t.id === "F1.45")) {
      expect(p.man).toBe("Donnie");
      const last = p.tick + SETTLE + ticksOf(F145.withinSeconds);
      const why: Record<string, number> = {};
      let firstFree = -1, due = -1;
      for (let T = p.tick + SETTLE; T <= last && firstFree < 0; T++) {
        const d = night.donnie.get(T - 1), onStep = night.donnie.get(T), b = night.booked.get(T - 1);
        expect(d && onStep && b, `seed ${seed}: the walk read tick ${T}`).toBeTruthy();
        let voiced = false;
        for (let k = T - SETTLE + 1; k < T && !voiced; k++) voiced = live.has(k);
        const his = all.filter((m) => m.man === "Donnie" && m.tick < T);
        const rule = voiced ? "a line"
          : all.some((m) => m.tick <= T - 1 && m.endTick > T - 1) ? "a sound"
          : onStep!.happenings > 0 || Object.values(b!).some((due) => due !== null && due < T + full) ? "booked"
          : his.filter((m) => m.id === "F1.45").length >= F145.most ? "most"
          : his.length > 0 && T - his.at(-1)!.tick < SPACING ? "spacing"
          : d!.action !== "idle" && T < d!.until && cutByHisOwnLine(d!.action, d!.variant) ? "his mouth"
          : Math.max(d!.next, d!.action === "idle" ? T : d!.until) < T + full + step ? "his business"
          : "FREE";
        why[rule] = (why[rule] ?? 0) + 1;
        if (rule === "FREE") firstFree = T;
        if (rule === "his business") due = Math.max(d!.next, d!.action === "idle" ? T : d!.until);
      }
      const sighs = all.filter((m) => m.id === "F1.45" && m.tick >= p.tick + SETTLE && m.tick <= last);
      const made = sighs.map((m) => m.tick);
      expect(made, `seed ${seed}, the pour on ${p.tick}: ${firstFree < 0 ? "no tick of its window is free, so no sigh" : `the sigh starts on the first free tick ${firstFree}`}`).toEqual(firstFree < 0 ? [] : [firstFree]);
      table.push(`seed ${seed}: a drink poured for Donnie on ${p.tick}, window ${p.tick + SETTLE} to ${last}: ${firstFree < 0 ? "no free tick, no sigh" : `first free tick ${firstFree}, the sigh on ${made.join(", ")}`}; ticks kept off by rule: ${Object.entries(why).filter(([k]) => k !== "FREE").map(([k, n]) => `${k} ${n}`).join(", ")}`);
      out.push({ pour: p.tick, firstFree, made, lasted: sighs.map((m) => m.endTick - m.tick), why, due });
    }
    return out;
  };

  it("seeds 5, 6, 3 and 1, the made-up player: twelve rows are heard, each after its own physical trigger and inside its window; nothing booked inside any; whole where no line starts inside, cut short only for a line the player's own move brings (seed 1 his raise); Donnie's sigh at a drink is heard whole on seed 20, on the first tick the rules leave free, and on seeds 6 and 3 no tick of its window is free", async () => {
    const heard = new Set<string>();
    const table: string[] = [];
    const cuts: Record<number, number> = {};
    const poured: Record<number, Pour[]> = {};
    let acts6: string[] = [];
    for (const seed of [5, 6, 3, 1, 20]) {
      // Seeds 6, 3 and 1 are walked with and without (the tests below): one walk of each.
      const night = seed === 6 || seed === 3 || seed === 1 ? (await nights(seed))[0] : await walk(false, seed);
      expect(night.said).toBe("the list read");
      cuts[seed] = bars(night, seed, table, heard).cut;
      poured[seed] = pours(night, seed, table);
      if (seed === 6) acts6 = night.actions;
    }
    console.log(`THE ROWS ON A REAL PATH (night.first, capture, the made-up player, the list read)\n${table.join("\n")}`);
    // MEASURED on the lead's play tree (c6cb36aeb with his patch 547), Dec 16, 2026: F1.19 is heard on seed 1 and F1.27 on
    // seed 3 (the Velvet Hammer); F1.24 and F1.26 are keyed and never find their gap (the header of src/faces/wordless.ts).
    expect([...heard].sort()).toEqual(["F1.06", "F1.08", "F1.16", "F1.18", "F1.19", "F1.20", "F1.22", "F1.23", "F1.25", "F1.27", "F1.29", "F1.45"]);
    // The surprise of these five nights: Sal's F1.08 on seed 1 (his own call of the player's raise).
    expect(cuts).toEqual({ 5: 0, 6: 0, 3: 0, 1: 1, 20: 0 });
    // DONNIE'S SIGH (F1.45), MEASURED Dec 18, 2026, 2:35 PM MT on 644929cbe96e.
    // HEARD, seed 20: one pour's window has a free tick; the sigh starts on it and lasts its whole file (`bars`).
    const heard20 = poured[20]!.filter((p) => p.firstFree >= 0);
    expect(heard20.length, "seed 20: a pour with a free tick").toBe(1);
    expect(heard20[0]!.lasted, "seed 20: the sigh lasts its whole file").toEqual([ticksOf(F145.seconds)]);
    // ADVERSE, seed 20's other pour: kept off by what is booked and by the glass at his mouth, with lines between.
    const not20 = poured[20]!.filter((p) => p.firstFree < 0);
    expect(not20.length, "seed 20: a pour with no free tick").toBe(1);
    expect(not20[0]!.why.booked ?? 0, "seed 20: ticks kept off by what is booked").toBeGreaterThan(0);
    expect(not20[0]!.why["his mouth"] ?? 0, "seed 20: ticks kept off by the glass at his mouth").toBeGreaterThan(0);
    // ADVERSE, seed 6: the table is quiet for the settle only at the window's end, and on every one of those ticks
    // his next idle business is due before the sigh would end. Not starved: nothing but that rule and the lines.
    expect(poured[6]!.length, "seed 6: one drink poured for Donnie").toBe(1);
    expect(poured[6]![0]!.firstFree).toBe(-1);
    expect(Object.keys(poured[6]![0]!.why).sort()).toEqual(["a line", "his business"]);
    // THE BOUNDARY, seed 6: the business that kept those quiet ticks is real. It was due after the window closed, and
    // he begins it within one step of his body of the tick it was due. Read from the walk; no tick is written here.
    const due6 = poured[6]![0]!.due, step6 = Math.ceil(config.clock.tickHz / config.clock.puppetStepHz);
    expect(due6, "seed 6: his business is due after the window has closed").toBeGreaterThan(poured[6]![0]!.pour + SETTLE + ticksOf(F145.withinSeconds));
    const began6 = acts6.map((a) => /^(\d+) Donnie (.+)#(\d+) (\d+)$/.exec(a)).filter((m) => m && m[2] !== "idle" && Number(m[1]) >= due6)[0];
    expect(began6, "seed 6: Donnie begins a business after the window").toBeTruthy();
    expect(Number(began6![1]) - due6, `seed 6: "${began6![2]}" begins within one step of the tick it was due`).toBeLessThanOrEqual(step6);
    console.log(`seed 6, the boundary: his next business was due on ${due6}; Donnie begins "${began6![2]}" (variant ${began6![3]}) on ${began6![1]}, until ${began6![4]}`);
    // ADVERSE, seed 3: a line is live, or inside the settle, on every tick of the window: the want is dropped.
    expect(poured[3]!.map((p) => [p.firstFree, Object.keys(p.why)])).toEqual([[-1, ["a line"]]]);
    expect([...poured[5]!, ...poured[1]!], "seeds 5 and 1: no drink poured for Donnie").toEqual([]);
  }, 900000);

  it("seeds 6 and 1, where a sound is cut short for a line the player's move brings (seed 1, his raise): the same lines, happenings and actions on the same ticks with the sounds and without", async () => {
   const cutOn: Record<number, number> = {};
   for (const seed of [6, 1]) {
    const [withThem, without] = await nights(seed);
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);
    expect(withThem.inTalk).toEqual([]);
    const rest = (w: World) => w.sound.events.filter((e) => !String(e.key).startsWith("wordless:")).map((e) => `${e.tick} ${e.action} ${e.id} ${e.key}`);
    expect(rest(withThem.world)).toEqual(rest(without.world));
    // His face lets the row go where it was cut: it wore the row for the ticks the sound lasted and no longer.
    const cut = wordlessCutOf(withThem.world);
    cutOn[seed] = cut.length;
    if (cut.length === 0) continue;
    expect(cut.length).toBe(1);
    const m = wordlessOf(withThem.world).find((x) => x.id === cut[0]!.id && x.endTick === cut[0]!.tick)!;
    const worn = withThem.faces.get(`${m.man} ${m.id} ${m.tick}`) ?? 0;
    // His face lets a row go on his next puppet step (src/scenes/sal/puppet/system.ts), so on less than one puppet step after the cut.
    expect(worn).toBeGreaterThanOrEqual(m.endTick - m.tick - 4);
    expect(worn).toBeLessThanOrEqual(m.endTick - m.tick + Math.ceil(config.clock.tickHz / config.clock.puppetStepHz) - 1);
    console.log(`night.first seed ${seed}, ${withThem.tick} ticks, ${withThem.talk.length} lines the same with and without; ${m.man}'s ${m.id} ${m.tick} to ${m.endTick} (cut for the line on ${cut[0]!.lineTick}); his face wore the row on ${worn} ticks`);
   }
   // A cut sound's face is read on one of the two nights at the least.
   expect(cutOn[1], "seed 1: Sal's sigh cut for his own call of the player's raise").toBe(1);
  }, 900000);

  // THE PLAYER'S SHOW AT A SHOWDOWN IS HIS OWN MOVE TOO. MEASURED Dec 18, 2026, 3:33 PM MT, night.first seed 19, the same
  // on 644929cbe96e and on 60f96dceac: the showdown waits on the player's cards (the game's step is his own `show`: no
  // step is booked, only his nudge); Vince's huh (F1.24) starts in that wait; the made-up player's hands turn his cards
  // up and Sal's call of them is booked from that tick on: the huh is cut short for it, as for any line his move brings.
  // The walk counted his moves, draws and refusals as his doing and not this show, so this night read as a cut nobody
  // caused. No tick is written here: every one is read from the walk.
  it("seed 19: Vince's huh in the showdown's wait on the player's cards is cut short for Sal's call of them, the line the player's own show brings", async () => {
    const heard = new Set<string>(), table: string[] = [];
    const night = await walk(false, 19, { until: 46000 });
    expect(night.said).toBe("the list read");
    expect(bars(night, 19, table, heard).cut, "seed 19: one sound cut short").toBe(1);
    const cuts = wordlessCutOf(night.world);
    expect(cuts.map((c) => [c.id, c.man])).toEqual([["F1.24", "Vince"]]);
    const lineTick = cuts[0]!.lineTick;
    if (lineTick === null) throw new Error("seed 19: Vince's cut has no following line for Sal");
    const m = wordlessOf(night.world).find((x) => x.id === "F1.24" && x.endTick === cuts[0]!.tick)!;
    expect(m, "seed 19: the cut row is in the log").toBeDefined();
    // What the player did between the sound's start and the line: his own show, and nothing else.
    expect(night.inputs.filter((i) => i.tick >= m.tick - 1 && i.tick <= lineTick).map((i) => i.what)).toEqual(["hand_shown at his own step show"]);
    // That show: the one show of the walk that falls between the sound's start and the line; seat You, read with the
    // game waiting on his own `show` and no step booked for it; inside the sound.
    const his = night.handShows.filter((h) => h.tick >= m.tick - 1 && h.tick <= lineTick);
    expect(his.map((h) => h.counted), "seed 19: one show between the sound's start and the line, counted").toEqual([true]);
    expect(his.map((h) => [h.seat, h.pending, h.stepBooked]), "seed 19: the one show counted as the player's own").toEqual([["You", "You show", null]]);
    const showAt = his[0]!.tick;
    expect(showAt > m.tick && showAt < cuts[0]!.tick, `seed 19: his show on ${showAt} falls inside the sound ${m.tick} to ${cuts[0]!.tick}`).toBe(true);
    // The line that cut it: Sal's call of the player's cards (A8.07), the first line to start inside the sound, and
    // booked only from the show's own step on.
    const full = ticksOf(ROWS.find((r) => r.id === "F1.24")!.seconds);
    const inside = night.talk.filter((t) => startOf(t) >= m.tick - 1 && startOf(t) < m.tick + full);
    expect(inside[0]!.split(" ").slice(0, 3), "seed 19: the line the sound was cut for").toEqual([String(lineTick), "Sal", "A8.07"]);
    expect(night.booked.get(showAt)!.line, "seed 19: that line is booked on the show's own step").toBe(lineTick);
    // NO OTHER BOOKED EVENT: from the tick before the sound began to the tick before his show, on every tick, no line
    // and no step stood booked: the game's step was the player's own, with his nudge alone due, after the sound's end.
    for (let t = m.tick - 1; t < showAt; t++) {
      const b = night.booked.get(t)!;
      expect([b.line, b.step], `seed 19: nothing booked on ${t}, inside the huh and before his show`).toEqual([null, null]);
      expect(b.nudge, `seed 19: on ${t} the player's own nudge was due, later than the sound's end`).toBeGreaterThanOrEqual(m.tick + full);
    }
    // NO OTHER SHOW COUNTS. The same walk holds shows of other seats, each timed by the game (a step stood booked for
    // it): none is counted as the player's doing, and with his own show left out nothing he did stands before the line.
    const others = night.handShows.filter((h) => h.seat !== "You");
    expect(others.length, "seed 19: shows of other seats in this walk").toBeGreaterThan(0);
    expect(others.filter((h) => h.counted || h.stepBooked === null), "seed 19: every other seat's show was booked and is not counted").toEqual([]);
    expect(night.handShows.filter((h) => h.seat === "You" && !h.counted), "seed 19: no show of the player's that the game timed").toEqual([]);
    expect(night.inputs.filter((i) => i.tick >= m.tick - 1 && i.tick <= lineTick && i.tick !== showAt), "seed 19: nothing else he did between the sound's start and the line").toEqual([]);
    console.log(`THE PLAYER'S SHOW AT A SHOWDOWN (night.first seed 19)\n${table.filter((t) => t.includes("F1.24") || t.includes("wants held")).join("\n")}`);
  }, 600000);

  // F1.24 ON A REAL PATH (the lead's B8351, Dec 16, 2026: "Find real reachable player sequences and use only justified
  // windows of silence on the same incident"). MEASURED, night.first seed 5: the made-up player calls for all he has on
  // 31,695, after the draw, his first all in of the night. Sal calls the move (B1.07), Donnie says B5.07, Vince calls,
  // Sal folds and says so, the award and Donnie's A9.11 follow: a line is live to 588 ticks after the all in, and the
  // showdown then waits on the player's cards. The made-up player shows about 45 ticks into that step (0 heard: 47
  // quiet ticks, 97 asked: the settle and the sound). A PERSON who takes 5 s to turn his cards up (`waitAtShow` 300
  // ticks) leaves the table quiet with nothing booked, and Vince's low "huh" is made there, whole, while the all in
  // still stands. THE BARS: the sound is F1.24's alone, once, after its own trigger, inside the hand's window and before
  // that hand's pot ends; no line is live from the settle before it to its end, nothing is booked before its end as
  // read the tick before, and it is not cut; one play row from his mouth; his face holds the row its length; and the
  // lines, happenings and actions of the same sequence are the same without the sounds.
  it("F1.24 on a real path (seed 5): the player's first all in, the men answer, the showdown waits on his cards, and Vince's huh is heard whole in that quiet; the same talk with and without", async () => {
    const LEN = ticksOf(0.77);
    const withThem = await walk(false, 5, { waitAtShow: 300, past: 1300 });
    const without = await walk(true, 5, { waitAtShow: 300, past: 1300 });
    const t0 = withThem.allInAt;
    expect(t0).toBeGreaterThan(0);
    expect(withThem.happenings.filter((h) => h.endsWith(" player_all_in"))).toEqual([`${t0} player_all_in`]);
    expect(withThem.triggers.filter((t) => t.id === "F1.24")).toEqual([{ id: "F1.24", man: "Vince", tick: t0 }]);
    // The person's show was taken by the game: the pot ended after it, at a showdown.
    expect(withThem.shownByHand).toBe(withThem.showStepAt + 301);
    const potEnd = withThem.happenings.map((h) => h.split(" ")).find((h) => h[1] === "pot_ended" && Number(h[0]) > t0);
    expect(potEnd, "the hand's pot ended inside the walk").toBeDefined();
    expect(Number(potEnd![0])).toBeGreaterThan(withThem.shownByHand);
    expect(withThem.happenings.filter((h) => h.endsWith(" move_refused") && Number(h.split(" ")[0]) >= t0)).toEqual([]);
    // The sound: once, Vince's, whole.
    const made = wordlessOf(withThem.world).filter((m) => m.tick >= t0);
    expect(made.map((m) => `${m.man} ${m.id}`)).toEqual(["Vince F1.24"]);
    const m = made[0]!;
    expect(m.endTick - m.tick, "whole").toBe(LEN);
    expect(wordlessCutOf(withThem.world).filter((c) => c.tick >= t0)).toEqual([]);
    expect(m.tick - t0, "inside the hand's window").toBeLessThanOrEqual(SETTLE + ticksOf(15));
    expect(m.endTick, "before the hand's pot ends").toBeLessThan(Number(potEnd![0]));
    expect(m.endTick, "over before he turns his cards up").toBeLessThan(withThem.shownByHand);
    // Speech first: no line live from the settle before it to its end; nothing booked before its end, read the tick before.
    const live = new Set(withThem.liveAt);
    for (let t = m.tick - SETTLE + 1; t < m.endTick; t++) expect(live.has(t), `a line live at ${t}`).toBe(false);
    expect(withThem.talk.filter((t) => startOf(t) >= m.tick - SETTLE && startOf(t) < m.endTick)).toEqual([]);
    for (const [what, due] of Object.entries(withThem.booked.get(m.tick - 1)!)) expect(due === null || due >= m.endTick, `a ${what} booked for ${due}`).toBe(true);
    // One play row, from his mouth (his step at T writes the row of tick T - 1); no stop row.
    expect(withThem.world.sound.events.filter((e) => e.key === "wordless:Vince" && e.tick >= t0).map((e) => [e.tick, e.action, e.id, e.source])).toEqual([[m.tick - 1, "play", "F1.24", "Vince.mouth"]]);
    // His face holds the row its length (taken up on the tick, let go on his next puppet step).
    const worn = withThem.faces.get(`Vince F1.24 ${m.tick}`) ?? 0;
    expect(worn).toBeGreaterThanOrEqual(LEN - 4);
    expect(worn).toBeLessThanOrEqual(LEN + Math.ceil(config.clock.tickHz / config.clock.puppetStepHz) - 1);
    // The same sequence without the sounds: the same lines, happenings and actions on the same ticks.
    expect(without.allInAt).toBe(t0);
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);
    expect(withThem.inTalk).toEqual([]);
    const lastLine = withThem.talk.map((t) => t.split(" ")).filter((t) => Number(t[0]) < m.tick).at(-1)!;
    console.log(`F1.24, night.first seed 5, ${withThem.said}: the first all in on ${t0}; the last line before the quiet ${lastLine[1]} ${lastLine[2]} to ${lastLine[3]}; his show step from ${withThem.showStepAt}, shown on ${withThem.shownByHand}; Vince's huh ${m.tick} to ${m.endTick} (${m.tick - t0} ticks, ${((m.tick - t0) / 60).toFixed(1)} s, after the all in); on his face ${worn} ticks; the pot ended ${potEnd![0]}; ${withThem.talk.filter((t) => startOf(t) >= t0).length} lines from the all in on, the same with and without`);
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

  // F1.26 HEARD (the lead's B8351 and B8379: "seek an actual second shown bluff ... and confirm that exact trigger in
  // captured play. Do not stretch a timing slot"). FOUND Dec 16, 2026, 2:40 AM MT by a search of night.first seeds 1 to
  // 36 with the player who bluffs (`bluff`, above; seeds 1 to 12 without the broken pair): he wins one pot so on 10 of
  // the 36 nights, two on seed 20 (the second under a story: no quiet) and three on seed 34. The first shown bluff of
  // a night is met by the men's own answer (B13.m01: Sal, then Donnie), said once a night; the scoff is for a later one.
  //   PATH ONE, the second shown bluff: he keeps the first of the three face down and shows the second (Vince's story
  //   line is live; the men's answer follows it) and the third, 421 ticks after the pot, once Sal's award line is
  //   over. The table is quiet and Vince scoffs, in the window as it stands (1.5 s).
  //   PATH TWO, all three shown: the men answer the first; the second falls under a story Vince began as the pot was
  //   pushed (D2.m04), its next line inside the settle: no quiet, no scoff; the third is heard as in path one.
  //   AS IT STANDS Dec 18, 2026 (MEASURED on 644929cbe96e): that story is no longer begun there. Path two now shows
  //   the second 200 ticks after its pot, under the dealer's award line (a line covers it: no scoff); path three
  //   keeps the first timing and reads which it is: covered as above, or quiet and the scoff heard twice.
  it("F1.26 heard on a real path (seed 34): the second shown bluff of the night, the men's answer said at the first, and Vince's scoff is heard whole; all three shown, a line covers the second and the scoff comes after the third; the same talk with and without", async () => {
    const LEN = ticksOf(0.59);
    const saidOf = (w: Walked, from: number, to: number) => w.talk.map((t) => t.split(" ")).filter((t) => Number(t[0]) >= from && Number(t[0]) < to);
    const answer = (w: Walked, from: number, to: number) => saidOf(w, from, to).map((t) => t[2]!).filter((id) => id.startsWith("B13."));
    // The men's answer to the FIRST shown bluff of a night, read from the show's OWN tick (a line's start is its own
    // tick too; the men read the show one tick later, and an answer begun on the show's step starts one tick before
    // that read). Two ways, told apart by what the walk held and by no number written here:
    //   SAME STEP: no line that began before the show is live: Sal's B13.01 starts on the show's own tick.
    //   WAIT: a line that began before the show holds the turn: B13.01 starts no sooner than that line's end.
    // The answer's own line is live on the read tick in both and is not counted as a line that held the turn.
    const firstShown = (w: Walked, at: number): "same step" | "wait" => {
      const s = w.shows[0]!;
      expect(s.read, "the first show, as the men read it").toBe(at);
      expect(s.own, "the show's own tick").toBe(at - 1);
      const said = saidOf(w, s.own, s.own + 700).filter((t) => t[2]!.startsWith("B13."));
      expect(said.map((t) => t[2])).toEqual(["B13.01", "B13.02"]);
      expect(answer(w, 0, s.own), "no answer before a show").toEqual([]);
      const start = Number(said[0]![0]);
      if (s.held.length === 0) {
        expect(start, "same step: the answer starts on the show's own tick").toBe(s.own);
        return "same step";
      }
      expect(start, "wait: the answer starts after the line that held the turn").toBeGreaterThanOrEqual(Math.max(...s.held.map((l) => l.endTick)));
      return "wait";
    };
    // The pots won with less than a pair, everyone folded; the ones shown, each `after[i]` ticks later (the move of
    // tick T is the game's happening of T + 1); the exact trigger: the game's own happening, keyed to Vince's row.
    const shown = (w: Walked, after: number[]) => {
      const weak = w.wins.filter((x) => x.strength === "weak").map((x) => x.tick);
      expect(weak.length, "three pots won with less than a pair, everyone folded").toBe(3);
      const shows = weak.flatMap((t, i) => (after[i]! < 0 ? [] : [t + after[i]! + 1]));
      expect(w.happenings.filter((h) => h.endsWith(" player_showed_after_win"))).toEqual(shows.map((t) => `${t} player_showed_after_win`));
      expect(w.triggers.filter((t) => t.id === "F1.26")).toEqual(shows.map((tick) => ({ id: "F1.26", man: "Vince", tick })));
      return { weak, shows };
    };
    // The sound: `of` times in the night (once, where not said), the one numbered `nth` after the show `at`, whole,
    // speech first, from his mouth, on his face.
    const heard = (w: Walked, at: number, of = 1, nth = 0) => {
      const made = wordlessOf(w.world).filter((m) => m.id === "F1.26");
      expect(made.map((m) => m.man)).toEqual(Array.from({ length: of }, () => "Vince"));
      const m = made[nth]!;
      expect(m.tick, "after the show, the settle after it").toBeGreaterThanOrEqual(at + SETTLE);
      expect(m.tick, "inside its 1.5 s").toBeLessThanOrEqual(at + SETTLE + ticksOf(1.5));
      expect(m.endTick - m.tick, "whole").toBe(LEN);
      expect(wordlessCutOf(w.world).filter((c) => c.tick >= at)).toEqual([]);
      const nextHand = w.happenings.map((h) => h.split(" ")).find((h) => h[1] === "hand_started" && Number(h[0]) > at);
      expect(nextHand, "the next hand starts inside the walk").toBeDefined();
      expect(m.endTick, "over before the next hand starts").toBeLessThanOrEqual(Number(nextHand![0]));
      // Speech first: no line live from the settle before it to its end; nothing booked before its end, read the tick before.
      const live = new Set(w.liveAt);
      for (let t = m.tick - SETTLE + 1; t < m.endTick; t++) expect(live.has(t), `a line live at ${t}`).toBe(false);
      expect(w.talk.filter((t) => startOf(t) >= m.tick - SETTLE && startOf(t) < m.endTick)).toEqual([]);
      for (const [what, due] of Object.entries(w.booked.get(m.tick - 1)!)) expect(due === null || due >= m.endTick, `a ${what} booked for ${due}`).toBe(true);
      // One play row, from his mouth (his step at T writes the row of tick T - 1); no stop row; its own id, no cue's.
      expect(w.world.sound.events.filter((e) => e.key === "wordless:Vince" && e.tick >= at && e.tick <= m.endTick).map((e) => [e.tick, e.action, e.id, e.source])).toEqual([[m.tick - 1, "play", "F1.26", "Vince.mouth"]]);
      expect(w.talk.filter((t) => t.includes(" C8.r01 "))).toEqual([]);
      const worn = w.faces.get(`Vince F1.26 ${m.tick}`) ?? 0;
      expect(worn).toBeGreaterThanOrEqual(LEN - 4);
      expect(worn).toBeLessThanOrEqual(LEN + Math.ceil(config.clock.tickHz / config.clock.puppetStepHz) - 1);
      expect(w.inTalk).toEqual([]);
      return { m, worn, nextHand: Number(nextHand![0]) };
    };

    // PATH ONE: the second shown bluff.
    const one = { bluff: [-1, 420, 420], until: 80000 };
    const withThem = await walk(false, 34, one);
    const without = await walk(true, 34, one);
    const a = shown(withThem, one.bluff);
    expect(a.shows.length, "two shown").toBe(2);
    // The first shown: the men's answer follows (same step or wait, above), a line is live on the tick the men read
    // it, and no scoff is made before the second (`heard`, below: one scoff in the night, after the second show).
    const way1 = firstShown(withThem, a.shows[0]!);
    expect(new Set(withThem.liveAt).has(a.shows[0]!), "the first shown: a line live on its tick").toBe(true);
    expect(answer(withThem, a.shows[1]!, withThem.tick), "the answer is not said again").toEqual([]);
    const h1 = heard(withThem, a.shows[1]!);
    // The same night without the sounds: the same lines, happenings and actions on the same ticks.
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);

    // PATH TWO: all three shown, the second 200 ticks after its pot, while the dealer's award line is live (A LINE
    // COVERS IT; the lead's word of Dec 18, 2026, 2:37 PM MT: "preserve evidence of both live and quiet covers").
    const two = { bluff: [30, 200, 420], until: 80000 };
    const three = await walk(false, 34, two);
    const b = shown(three, two.bluff);
    const way2 = firstShown(three, b.shows[0]!);
    expect(answer(three, b.shows[1]!, three.tick), "the answer is not said again").toEqual([]);
    // The second: a line is live on the tick he shows, and the story's next line follows inside the settle: on no
    // tick of the window has the table been quiet for the settle. No scoff: the one of the night is after the third.
    const live = new Set(three.liveAt);
    expect(live.has(b.shows[1]!), "the second show: a line live on its tick").toBe(true);
    for (let t = b.shows[1]! + SETTLE; t <= b.shows[1]! + SETTLE + ticksOf(1.5); t++) {
      let voiced = false;
      for (let k = t - SETTLE + 1; k <= t && !voiced; k++) voiced = live.has(k);
      expect(voiced, `the second show: quiet for the settle at ${t}`).toBe(true);
    }
    const h2 = heard(three, b.shows[2]!);
    const at2 = saidOf(three, b.shows[1]! - 200, b.shows[1]! + 1).at(-1)!;

    // PATH THREE: all three shown, the second 420 ticks after its pot, as path two was first written. Which of the
    // two it is on this night is read, not written: A LINE COVERS the second show (a line live on its tick, no tick
    // of the window quiet for the settle: no scoff there, the one of the night after the third), or THE TABLE IS
    // QUIET there (the scoff is heard after the second show and again after the third: twice, the row's most, each
    // whole, the second the spacing or more after the first).
    const old = { bluff: [30, 420, 420], until: 80000 };
    const four = await walk(false, 34, old);
    const c = shown(four, old.bluff);
    const way3 = firstShown(four, c.shows[0]!);
    expect(answer(four, c.shows[1]!, four.tick), "the answer is not said again").toEqual([]);
    const live4 = new Set(four.liveAt);
    let quiet4 = -1;
    for (let t = c.shows[1]! + SETTLE; t <= c.shows[1]! + SETTLE + ticksOf(1.5) && quiet4 < 0; t++) {
      let voiced = false;
      for (let k = t - SETTLE + 1; k <= t && !voiced; k++) voiced = live4.has(k);
      if (!voiced) quiet4 = t;
    }
    let path3: string;
    if (quiet4 < 0) {
      expect(live4.has(c.shows[1]!), "path three, covered: a line live on the second show's tick").toBe(true);
      const h = heard(four, c.shows[2]!);
      path3 = `a line covers the second show; the scoff ${h.m.tick} to ${h.m.endTick} after the third`;
    } else {
      expect(live4.has(c.shows[1]!), "path three, quiet: no line live on the second show's tick").toBe(false);
      const first = heard(four, c.shows[1]!, 2, 0), second = heard(four, c.shows[2]!, 2, 1);
      expect(second.m.tick - first.m.tick, "the spacing between his two scoffs").toBeGreaterThanOrEqual(SPACING);
      expect(ROWS.find((r) => r.id === "F1.26")!.most, "the row's most").toBeGreaterThanOrEqual(2);
      path3 = `the table is quiet from ${quiet4} after the second show; the scoff ${first.m.tick} to ${first.m.endTick} and again ${second.m.tick} to ${second.m.endTick} after the third (${second.m.tick - first.m.tick} ticks apart)`;
    }
    console.log(`F1.26, night.first seed 34: the men's answer to the first shown, PATH ONE ${way1} (show ${withThem.shows[0]!.own}, held by ${withThem.shows[0]!.held.map((l) => `${l.id} to ${l.endTick}`).join(", ") || "nothing"}), PATH TWO ${way2} (show ${three.shows[0]!.own}, held by ${three.shows[0]!.held.map((l) => `${l.id} to ${l.endTick}`).join(", ") || "nothing"}), PATH THREE ${way3}: won on ${c.weak.join(", ")}; shown on ${c.shows.join(", ")}; ${path3}`);
    console.log(`F1.26, night.first seed 34, ${withThem.said}. PATH ONE: pots won with less than a pair, everyone folded, on ${a.weak.join(", ")}; the first kept face down; shown on ${a.shows.join(", ")}; after the first shown ${saidOf(withThem, a.shows[0]!, a.shows[0]! + 700).map((t) => `${t[1]} ${t[2]}`).join(", ")}; after the second shown Vince's scoff ${h1.m.tick} to ${h1.m.endTick} (${h1.m.tick - a.shows[1]!} ticks after the show), on his face ${h1.worn} ticks; the next hand ${h1.nextHand}; ${withThem.talk.length} lines, the same with and without. PATH TWO: won on ${b.weak.join(", ")}; shown on ${b.shows.join(", ")}; at the second ${at2[1]} ${at2[2]} is live (${at2[0]} to ${at2[3]}); after the third Vince's scoff ${h2.m.tick} to ${h2.m.endTick}, on his face ${h2.worn} ticks; the next hand ${h2.nextHand}`);
  }, 900000);

  // AN ACTUAL STORY SEED (the lead's B8331: "D2.29 missing seed 1. Measure an actual story seed"). MEASURED on the lead's
  // play tree, Dec 16, 2026, night.first, the list read: D2.29 is started on seed 3 (87,975) and seed 4 (129,244), and
  // on none of seeds 1, 5, 6 and 7. Seed 3 is the shorter night. If the night changes and tells no story, this test says so.
  it("a night Donnie tells the Velvet Hammer in (seed 3): the same talk with and without, and Vince's F1.27 once, under the story's first line", async () => {
    const [withThem, without] = await nights(3);
    expect(withThem.said).toBe("the list read");
    expect(without.tick).toBe(withThem.tick);
    expect(withThem.talk).toEqual(without.talk);
    expect(withThem.happenings).toEqual(without.happenings);
    expect(withThem.actions).toEqual(without.actions);
    expect(wordlessOf(without.world)).toEqual([]);
    expect(withThem.inTalk).toEqual([]);
    const made = wordlessOf(withThem.world);
    console.log(`night.first seed 3, ${withThem.said}, ${withThem.tick} ticks: ${made.length} wordless sounds: ${made.map((m) => `${m.man} ${m.id} at ${m.tick}`).join(", ")}`);
    // The story's first line, as the talk started it: "tick speaker id endTick moment what cut".
    const first = withThem.talk.filter((t) => t.split(" ")[2] === "D2.29");
    expect(first.length, "night.first seed 3 tells the Velvet Hammer once (D2.29); if not, measure a story seed again").toBe(1);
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
  // End-of-game is not quiet: the joined siren and queue clocks do not advance with by-hand T.
  // Let the player wait at the ante. Stop on inputs to the rule, never on a successful sound.
  const quietWorld = async (): Promise<{ world: World; ctx: Ctx; T0: number }> => {
    expect(await readTheList()).toBeTruthy();
    const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: false });
    const world = engine.world as World;
    let quiet = 0;
    while (quiet < SETTLE && world.tick < ticksOf(120) && !world.game.over) {
      engine.step(1);
      const { pending, happenings, nextStepTick, nextNudgeTick } = world.game;
      const { speaking, started, coming } = world.talk;
      quiet = pending?.actor === "You" && pending.what === "ante" && !happenings.length &&
        nextStepTick == null && nextNudgeTick == null && !speaking.length && !started.length && !coming.length &&
        nextLineTick(world) === null && sirenStartTick(world) === null && !wordlessWantedOf(world).length ? quiet + 1 : 0;
    }
    expect(quiet, `no unscheduled quiet ante by tick ${world.tick}`).toBe(SETTLE);
    expect(wordlessOf(world)).toEqual([]);
    expect(ROWS.every((r) => hasLineFile(world, r.id))).toBe(true);
    console.log(`quiet ante through ${world.tick}: ${quiet} ticks; no step, nudge, line, siren or pending want`);
    // Nobody steps the men here: each sits idle with no idle business due (his puppet re-arms it on every step of a night).
    for (const m of MEN) Object.assign(world.men[m], { action: "idle", actionUntil: world.tick, nextBusinessAt: Number.MAX_SAFE_INTEGER });
    return { world, ctx: engine.ctx, T0: world.tick + 10 * SPACING };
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
    // No inherited want before the pour.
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
    // A new night in this world resets the counts.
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
    // A fixed offset from this fixture's own tick.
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
    // Start a new night after the two review controls.
    world.game.happenings = [ev({ kind: "night_started" })];
    expect(hisRow(world, "Donnie", T0 + 9 * SPACING, ctx, undefined)).toBeUndefined();
    world.game.happenings = [];
    expect(tryAt(T0 + 10 * SPACING)?.lineId).toBe("F1.45");
    expect(wordlessRows(world).length).toBe(rowsBefore + 1);
  }, 600000);

  it("CUT SHORT by hand: a line of any man's booked after the sound began stops it with a fade that ends on the line's tick; booked for its end or later, or nothing booked, it lasts whole; a line live with no word ahead stops it on the tick it is seen", async () => {
    const { world, ctx } = await quietWorld();
    const FADE = ticksOf(CUT_FADE_SECONDS), LEN = ticksOf(1.11);
    const pour = ev({ kind: "drink_poured_for", man: "Donnie", plainForHands: 2 });
    /** A new night at `T0`, a drink for Donnie, his sound begun on T0 + SETTLE; then `then(S)` on each tick from the sound's second on. Gives back the tick it began on and the ticks he was on the row. */
    const sigh = (T0: number, then: (T: number, S: number) => void): { S: number; on: number[] } => {
      world.talk.coming = [];
      world.talk.started = [];
      world.talk.speaking = [];
      world.game.happenings = [ev({ kind: "night_started" })];
      expect(hisRow(world, "Donnie", T0 - 5, ctx, undefined)).toBeUndefined();
      world.game.happenings = [pour];
      expect(hisRow(world, "Donnie", T0, ctx, undefined)).toBeUndefined();
      world.game.happenings = [];
      for (let T = T0 + 1; T < T0 + SETTLE; T++) expect(hisRow(world, "Donnie", T, ctx, undefined)).toBeUndefined();
      const S = T0 + SETTLE;
      const on: number[] = [];
      for (let T = S; T < S + LEN + 20; T++) {
        if (T > S) then(T, S);
        if (hisRow(world, "Donnie", T, ctx, undefined)?.lineId === "F1.45") on.push(T);
      }
      world.talk.coming = [];
      world.talk.started = [];
      world.talk.speaking = [];
      return { S, on };
    };
    const sals = (start: number): SpokenLine => ({ lineId: "B1.13", speaker: "Sal", what: "line", startTick: start, endTick: start + 64, cutTick: null, momentId: "B1.m05" });
    const base = world.tick + 120 * SPACING;
    const rows = () => wordlessRows(world);

    // (1) Nothing booked: the whole file, no stop row.
    let n = rows().length, cuts = wordlessCutOf(world).length;
    let got = sigh(base, () => {});
    expect(got.on).toEqual(Array.from({ length: LEN }, (_, i) => got.S + i));
    expect(rows().slice(n).map((e) => e.action)).toEqual(["play"]);
    expect(wordlessOf(world).at(-1)).toMatchObject({ id: "F1.45", tick: got.S, endTick: got.S + LEN });
    expect(wordlessCutOf(world).length).toBe(cuts);

    // (2) The player folds 44 ticks in and Sal's call of it is booked 11 ticks on (seed 6's numbers): the sound stops FADE ticks before the line, the fade ending on the line's tick.
    n = rows().length;
    let L = 0;
    got = sigh(base + 2 * SPACING, (T, S) => {
      L = S + 55;
      world.talk.coming = T >= S + 44 && T <= L ? [sals(L)] : [];
    });
    // His step at T writes the row of tick T - 1: the first step with T - 1 >= L - FADE is the stop.
    expect(got.on.at(-1), "the last tick he is on the row").toBe(L - FADE);
    expect(got.on.length).toBe(L - FADE - got.S + 1);
    expect(rows().slice(n).map((e) => [e.action, e.id, e.key])).toEqual([["play", "F1.45", "wordless:Donnie"], ["stop", "F1.45", "wordless:Donnie"]]);
    expect(rows().at(-1)).toMatchObject({ gain: 0, fadeTicks: FADE });
    expect(wordlessOf(world).at(-1)).toMatchObject({ id: "F1.45", tick: got.S, endTick: L - FADE + 1 });
    expect(wordlessCutOf(world).at(-1)).toEqual({ id: "F1.45", man: "Donnie", tick: L - FADE + 1, lineTick: L });

    // (3) Booked 2 ticks ahead only: the fade is what is left to the line's tick, never under one tick.
    n = rows().length;
    got = sigh(base + 4 * SPACING, (T, S) => {
      L = S + 30;
      world.talk.coming = T >= L - 1 && T <= L ? [sals(L)] : [];
    });
    expect(rows().slice(n).map((e) => e.action)).toEqual(["play", "stop"]);
    expect(rows().at(-1)!.fadeTicks).toBe(2); // read on T = L - 1, the row of tick L - 2: two ticks to the line
    expect(wordlessOf(world).at(-1)).toMatchObject({ tick: got.S, endTick: L - 1 });

    // (4) A line booked for the sound's own end tick, or later: not cut, the whole file.
    n = rows().length;
    cuts = wordlessCutOf(world).length;
    got = sigh(base + 6 * SPACING, (T, S) => {
      world.talk.coming = T >= S + 10 && T < S + LEN ? [sals(S + LEN)] : [];
    });
    expect(got.on.length).toBe(LEN);
    expect(rows().slice(n).map((e) => e.action)).toEqual(["play"]);
    expect(wordlessCutOf(world).length).toBe(cuts);

    // (5) A line live with no word ahead of it (Sal's, started the step before): stopped on the tick it is seen, over the whole fade.
    n = rows().length;
    got = sigh(base + 8 * SPACING, (T, S) => {
      const l = sals(S + 20);
      world.talk.started = T === S + 21 ? [l] : [];
      world.talk.speaking = T >= S + 21 ? [l] : [];
    });
    expect(got.on.at(-1)).toBe(got.S + 20);
    expect(rows().slice(n).map((e) => e.action)).toEqual(["play", "stop"]);
    expect(rows().at(-1)).toMatchObject({ gain: 0, fadeTicks: FADE });
    expect(wordlessCutOf(world).at(-1)).toEqual({ id: "F1.45", man: "Donnie", tick: got.S + 21, lineTick: null });

    // (6) A line of HIS OWN booked after the sound began (seed 1: Sal's tired sigh, the player's raise 16 ticks in, Sal's own call of it 11 ticks on): the same cut, one stop row, the fade over on his line's tick.
    n = rows().length;
    got = sigh(base + 10 * SPACING, (T, S) => {
      L = S + 27;
      world.talk.coming = T >= S + 16 && T <= L ? [{ ...sals(L), lineId: "A1.01", speaker: "Donnie", momentId: "A1.m01" }] : [];
    });
    expect(got.on.at(-1)).toBe(L - FADE);
    expect(rows().slice(n).map((e) => e.action)).toEqual(["play", "stop"]);
    expect(rows().at(-1)).toMatchObject({ gain: 0, fadeTicks: FADE });
    expect(wordlessCutOf(world).at(-1)).toEqual({ id: "F1.45", man: "Donnie", tick: L - FADE + 1, lineTick: L });
  }, 600000);

  // F1.24 BY HAND (the lead's B8351, Dec 16, 2026: "use only justified windows of silence on the same incident"). The
  // first all in of the night is answered at once by the dealer's call of the move and by Donnie's B5.07 (4.05 s,
  // once a night): MEASURED night.first seed 5, lines live from 12 to 327 ticks after it and no 97 quiet ticks (the
  // settle and the sound) before the pot ended 893 ticks after. So the want is about the hand: kept 15 s past the
  // settle and dropped with that hand's pot, and the sound is made in the first quiet the same holds allow.
  it("F1.24 by hand: the first all in keeps its want for the hand (15 s, gone with the hand's pot); it is made whole in the first quiet after the incident's own lines; behind the story's breath it comes back", async () => {
    const { world, ctx } = await quietWorld();
    const LEN = ticksOf(0.77), WITHIN = ticksOf(15);
    expect(ROWS.find((r) => r.id === "F1.24")).toMatchObject({ withinSeconds: 15, most: 1, hand: true });
    const allIn = ev({ kind: "player_all_in", by: "call", firstTonight: true });
    const spoken = (speaker: ManName, lineId: string, momentId: string, start: number, end: number): SpokenLine => ({ lineId, speaker, what: "line", startTick: start, endTick: end, cutTick: null, momentId });
    /** A new night at T0 and the first all in on it; the lines given are live on their own ticks; `then(T)` before each step. Gives back the ticks Vince was on a row of this file, with the row. */
    const night = (T0: number, lines: SpokenLine[], ticks: number, then: (T: number) => void = () => {}): Map<number, string> => {
      world.talk.coming = [];
      world.talk.started = [];
      world.talk.speaking = [];
      world.game.happenings = [ev({ kind: "night_started" })];
      expect(hisRow(world, "Vince", T0 - 5, ctx, undefined)).toBeUndefined();
      const on = new Map<number, string>();
      for (let T = T0; T < T0 + ticks; T++) {
        world.game.happenings = T === T0 ? [allIn] : [];
        // His step at T sees the talk of the step before: a line started on T - 1.
        world.talk.started = lines.filter((l) => l.startTick === T - 1);
        world.talk.speaking = lines.filter((l) => l.startTick < T && l.endTick > T);
        then(T);
        const got = hisRow(world, "Vince", T, ctx, undefined);
        if (got) on.set(T, got.lineId);
      }
      world.game.happenings = [];
      world.talk.started = [];
      world.talk.speaking = [];
      return on;
    };
    const base = world.tick + 140 * SPACING;
    const rows = () => wordlessRows(world);

    // (1) Seed 5's numbers: Sal's call 12 to 84, Donnie's B5.07 84 to 327. The last tick a line is live is 326: the huh begins SETTLE after it, whole, one play row.
    let n = rows().length;
    let T0 = base;
    let on = night(T0, [spoken("Sal", "B1.07", "B1.m03", T0 + 12, T0 + 84), spoken("Donnie", "B5.07", "B5.m03", T0 + 84, T0 + 327)], 700);
    expect([...on.keys()]).toEqual(Array.from({ length: LEN }, (_, i) => T0 + 326 + SETTLE + i));
    expect(new Set(on.values())).toEqual(new Set(["F1.24"]));
    expect(rows().slice(n).map((e) => [e.action, e.id, e.key, e.source])).toEqual([["play", "F1.24", "wordless:Vince", "Vince.mouth"]]);
    expect(wordlessOf(world).at(-1)).toEqual({ id: "F1.24", man: "Vince", tick: T0 + 326 + SETTLE, endTick: T0 + 326 + SETTLE + LEN });

    // (2) The window's last tick: quiet for the settle first on SETTLE + 15 s after the all in, it starts; one tick later it does not.
    T0 = base + 2 * SPACING;
    on = night(T0, [spoken("Donnie", "B5.07", "B5.m03", T0, T0 + WITHIN + 1)], WITHIN + 400);
    expect([...on.keys()][0]).toBe(T0 + SETTLE + WITHIN);
    expect(on.size).toBe(LEN);
    T0 = base + 4 * SPACING;
    n = rows().length;
    on = night(T0, [spoken("Donnie", "B5.07", "B5.m03", T0, T0 + WITHIN + 2)], WITHIN + 400);
    expect(on.size).toBe(0);
    expect(rows().length).toBe(n);

    // (3) The hand's pot ends while the lines are live: the want goes with it, and the quiet after makes nothing.
    T0 = base + 6 * SPACING;
    on = night(T0, [spoken("Donnie", "B5.07", "B5.m03", T0 + 12, T0 + 327)], 700, (T) => {
      if (T === T0 + 200) world.game.happenings = [ev({ kind: "pot_ended", endedBy: "showdown", winners: ["You"], lostAtTheEnd: ["Vince"] })];
    });
    expect(on.size).toBe(0);
    expect(rows().length).toBe(n);

    // (4) Something booked before its end holds it past the quiet (a step due 40 ticks into it), and it starts when that has passed.
    T0 = base + 8 * SPACING;
    const S = T0 + 326 + SETTLE;
    on = night(T0, [spoken("Donnie", "B5.07", "B5.m03", T0 + 12, T0 + 327)], 900, (T) => {
      world.game.nextStepTick = T < S + 40 ? S + 40 : null;
      if (T === S + 40) world.game.happenings = [ev({ kind: "move", seat: "Sal", move: "call" })];
    });
    world.game.nextStepTick = null;
    // Held to the step's tick, held on the step itself (its happening), free on the tick after.
    expect([...on.keys()][0]).toBe(S + 41);
    expect(on.size).toBe(LEN);

    // (5) Sal calls the move, and Donnie starts the Velvet Hammer 100 ticks after the all in. A first line too short for the breath: no F1.27, and the huh comes back in the quiet after it.
    T0 = base + 10 * SPACING;
    on = night(T0, [spoken("Sal", "B1.07", "B1.m03", T0 + 1, T0 + 100), spoken("Donnie", "D2.29", "D2.m02", T0 + 100, T0 + 200)], 700);
    expect(new Set(on.values())).toEqual(new Set(["F1.24"]));
    // The breath's own want (seen on 101, from 90 ticks on, 1 s long) has passed on 252; the table has been quiet for the settle since 250.
    expect([...on.keys()][0]).toBe(T0 + 101 + ticksOf(UNDER_SECONDS) + ticksOf(1) + 1);
    expect(on.size).toBe(LEN);
    // The story as the script has it (276 ticks): the breath under it, and the huh not inside the spacing after (30 s, past its 15 s): the breath alone.
    T0 = base + 12 * SPACING;
    on = night(T0, [spoken("Sal", "B1.07", "B1.m03", T0 + 1, T0 + 100), spoken("Donnie", "D2.29", "D2.m02", T0 + 100, T0 + 376)], WITHIN + 600);
    expect(new Set(on.values())).toEqual(new Set(["F1.27"]));
    expect([...on.keys()][0]).toBe(T0 + 101 + ticksOf(UNDER_SECONDS));

    // (6) A later all in of the night names no row.
    expect(rowOfHappening(ev({ kind: "player_all_in", by: "call", firstTonight: false }), "Vince", inHand as never)).toBeNull();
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
