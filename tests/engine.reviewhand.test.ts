// The take for the ninth review file (kit/11-TALK.md, section 8): the piece "One hand at the table" a second
// time, "made from a scripted take with its seed recorded and mixed from that take's event log". The preset
// review.hand (src/capture/reviewhand.ts) plays one scripted hand in which each moment that is set off says the
// piece's row of that moment. The lead's decision B55: rows of the piece that the talk's own rules would not
// draw are said by the preset's picks alone, named in the preset and in the take, and counted here. MEASURED
// here: they are four (A6.48 at another moment; A6.27, A6.43, A6.11 past Donnie's tell), not the five first
// reported: Donnie's fold A6.79 is said by the talk's own rule, because the game ends his bluff at the fold.
//
// THE PAGE'S NIGHT (the lead's B8035 (3), Dec 15, 2026: "the page's take and Node's take of one preset must be
// one take ... make the Node test read the same sound list the page reads, so the test sees the rows the page
// sees"). This file reads the sound's list as the page does before a night in a capture (readTheList of
// src/sound/testing/listread.ts), so every line lasts its voice file's length and a man's reactive laugh, which
// is never chosen where its row has no file, is said here as on the page. The rows the test then sees beside the
// 23 are the game's own laugh (B8035 (2)): Vince's D2.r04, the script's cue for his laugh F1.17, once in hand 1
// before the take's first tick and once inside the take. They are held to the men's reactive laugh pool by the
// one rule the review tool uses (laughPoolOf and ownLaughsOf of tools/talkreview.mjs), by name, and any other row
// beside the 23 fails here as it fails there.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { gamePresets } from "../src/capture/presets";
import { REVIEW_HAND_NUMBER, REVIEW_HAND_ROWS, REVIEW_HAND_SEED, REVIEW_HAND_SEEDS_TRIED, reviewHandPicks } from "../src/capture/reviewhand";
import { makeWorldTake, startNight, worldTakeText, type WorldTake } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SoundEvent } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { DONNIE_PLAIN } from "../src/talk/triggers";
import { LINE } from "../src/talk/data";
import { REACTIVE_LAUGH_ROWS } from "../src/scenes/sal/puppet/system";
import { readTheList } from "../src/sound/testing/listread";
// @ts-expect-error plain JavaScript helper command
import { laughPoolOf, ownLaughsOf } from "../tools/talkreview.mjs";

const voiceRows = (events: readonly SoundEvent[]) => events.filter((e) => e.kind === "line" && e.action === "play");
const piece = (JSON.parse(readFileSync("script/review_set.json", "utf8")) as { pieces: { key: string; ids: string[] }[] }).pieces.find((p) => p.key === "hand")!;
const moments = (JSON.parse(readFileSync("script/moments.json", "utf8")) as { moments: { id: string; entries: { id: string; speaker: string }[] }[] }).moments;
const momentOf = (row: string) => moments.find((m) => m.entries.some((e) => e.id === row))!;
// The men's reactive laugh pool, and a log's voice rows parted into the piece's rows and the game's own laughs.
const laughPool = laughPoolOf(REACTIVE_LAUGH_ROWS, LINE) as Map<string, { man: string; row: string }>;
type Laugh = SoundEvent & { man: string; row: string };
const parted = (events: readonly SoundEvent[], startTick: number) => {
  const all = voiceRows(events);
  const inside = ownLaughsOf(piece.ids, all.filter((e) => e.tick >= startTick), laughPool) as { piece: SoundEvent[]; laughs: Laugh[] };
  return { rows: inside.piece, laughs: inside.laughs, before: all.filter((e) => e.tick < startTick) };
};
/** The game's own laugh of this take, MEASURED on the page's take of Dec 15, 2026 (sha 9198fc7c...) and here. */
const OWN_LAUGH = { id: "D2.r04", man: "Vince", row: "F1.17", source: "Vince.mouth", after: "A9.16", before: "A7.09" };

describe("the take of the review piece \"One hand at the table\" (preset review.hand)", () => {
  beforeAll(async () => {
    console.log((await readTheList()).said);
  });

  it("the preset's rows are the piece's 23 rows, in the piece's order", () => {
    expect(piece.ids.length).toBe(23);
    expect([...REVIEW_HAND_ROWS]).toEqual(piece.ids);
  });

  it("the hand: every man's move is his own by his rules, the log holds the 23 rows in order and no other voice row, and the departures are four", () => {
    const night = startNight({ preset: "review.hand" });
    expect(night.seed).toBe(REVIEW_HAND_SEED);
    expect(night.notes).toEqual([]);
    const ticks = Math.round(gamePresets["review.hand"].seconds * config.clock.tickHz);
    const moves: string[] = [];
    const refused: string[] = [];
    let handEnd = -1;
    let winner = "";
    let pot = 0;
    for (let t = 1; t <= ticks; t++) {
      night.engine.step(1);
      for (const e of night.engine.world.game.happenings as GameEvent[]) {
        if (e.hand !== REVIEW_HAND_NUMBER) continue;
        if (e.kind === "move") moves.push(`${e.seat} ${e.move}${e.seat === "You" ? "" : ` (${(e as { why?: { code: string } }).why?.code})`}`);
        if (e.kind === "cards_swapped") moves.push(`${e.seat} takes ${e.count}${e.seat === "You" ? "" : ` (${e.why?.code})`}`);
        if (e.kind === "move_refused") refused.push(e.tried);
        if (e.kind === "pot_ended") {
          winner = e.winners.join(",");
          pot = e.potDollars;
        }
        if (e.kind === "hand_ended") handEnd = t;
      }
    }
    // Each man's move with the rule of src/game/men.ts that made it. Nothing here is told to a man.
    expect(moves).toEqual([
      "Donnie bet (bluff_bets)",
      "You raise",
      "Vince call (two_pair_calls)",
      "Sal raise (bluff_raises)",
      "Donnie call (weak_calls)",
      "You call",
      "Vince call (two_pair_calls)",
      "Donnie takes 3 (two_highest)",
      "You takes 2",
      "Vince takes 1 (two_pair)",
      "Sal takes 1 (bluff_one_card)",
      "Donnie check (weak_checks)",
      "You check",
      "Vince bet (strong_bets)",
      "Sal fold (weak_folds_late)",
      "Donnie fold (weak_folds_late)",
      "You call",
    ]);
    expect(refused).toEqual([]);
    expect(winner).toBe("Vince");
    expect(pot).toBe(200);
    expect(handEnd).toBeGreaterThan(0);

    // The log: the 23 rows, in the piece's order, each once, all inside the take; beside them no voice row but
    // the game's own laugh (B8035 (2)), by name: Vince's D2.r04 once in hand 1 and once between A9.16 and A7.09.
    const { rows: said, laughs, before } = parted(night.engine.world.sound.events, night.startTick);
    expect(said.map((e) => e.id)).toEqual(piece.ids);
    expect(said.every((e) => e.tick >= night.startTick)).toBe(true);
    for (let i = 1; i < said.length; i++) expect(said[i].tick).toBeGreaterThan(said[i - 1].tick);
    expect(laughs.map((l) => [l.id, l.man, l.row, l.source])).toEqual([[OWN_LAUGH.id, OWN_LAUGH.man, OWN_LAUGH.row, OWN_LAUGH.source]]);
    expect(laughs[0].tick).toBeGreaterThan(said[piece.ids.indexOf(OWN_LAUGH.after)].tick);
    expect(laughs[0].tick).toBeLessThan(said[piece.ids.indexOf(OWN_LAUGH.before)].tick);
    expect(before.map((e) => [e.id, e.source])).toEqual([[OWN_LAUGH.id, OWN_LAUGH.source]]);
    expect(voiceRows(night.engine.world.sound.events).length).toBe(piece.ids.length + 2);

    // The departures, counted from the talk's own notes: one row said at another moment, four past a tell.
    const notes = night.set.talk.talk()!.takeNotes();
    const moved = notes.filter((n) => n.note.includes("is said here and not at its own moment"));
    const past = notes.filter((n) => n.note.includes("is said past a tell"));
    expect(moved.map((n) => `${n.note.split(" ")[0]} at ${n.moment}`)).toEqual(["A6.48 at A6.m05"]);
    expect(past.map((n) => n.note.split(" ")[0])).toEqual(["A6.27", "A6.43", "A6.11"]);
    expect(Object.keys(reviewHandPicks.moved ?? {})).toEqual(["A6.48"]);
    expect([...(reviewHandPicks.pastTell ?? [])]).toEqual(["A6.27", "A6.43", "A6.11"]);
    // The three are Donnie's, none is one of his plain rows, and each is a row of the moment of the move he made.
    for (const row of reviewHandPicks.pastTell ?? []) {
      expect(momentOf(row).entries.find((e) => e.id === row)!.speaker).toBe("Donnie");
      expect(DONNIE_PLAIN).not.toContain(row);
    }
    expect(["A6.27", "A6.43", "A6.11"].map((r) => momentOf(r).id)).toEqual(["A6.m02", "A6.m03", "A6.m01"]);
    // The other 19 rows are said by their own moment with nothing waived, and three chances are answered by the piece.
    expect(piece.ids.length - moved.length - past.length).toBe(19);
    expect(reviewHandPicks.chances).toEqual({ shuffleLine: true, vinceSilent: false, sometimes: true });
    console.log(`review.hand, seed ${night.seed} (seeds tried: ${REVIEW_HAND_SEEDS_TRIED}): the game's own laugh ${laughs[0].id} (${laughs[0].man}, for ${laughs[0].row}) at tick ${laughs[0].tick} of the night, ${laughs[0].tick - night.startTick} ticks in, and once before the take at tick ${before[0].tick}.`);
    console.log(`review.hand, seed ${night.seed} (seeds tried: ${REVIEW_HAND_SEEDS_TRIED}): starts at tick ${night.startTick} of the night; ${said.length} voice rows, the first ${said[0].tick - night.startTick} and the last ${said[said.length - 1].tick - night.startTick} ticks in; hand_ended ${handEnd} ticks in; ${moved.length} row at another moment, ${past.length} past a tell.`);
  }, 120_000);

  it("the take is the same bytes twice, holds the 23 rows and beside them only the game's own laugh, and carries its record", () => {
    const hashOf = (take: WorldTake) => createHash("sha256").update(worldTakeText(take)).digest("hex");
    let take: WorldTake | null = makeWorldTake({ preset: "review.hand" });
    expect(take.preset).toBe("review.hand");
    expect(take.seed).toBe(REVIEW_HAND_SEED);
    const inTake = parted(take.sound, take.startTick);
    expect(inTake.rows.map((e) => e.id)).toEqual(piece.ids);
    expect(inTake.rows.every((e) => e.tick >= take!.startTick && e.tick < take!.startTick + take!.ticks)).toBe(true);
    // Beside the 23: the game's own laugh inside the stretch, and the same cue once in the night before it.
    expect(inTake.laughs.map((l) => [l.id, l.man, l.row])).toEqual([[OWN_LAUGH.id, OWN_LAUGH.man, OWN_LAUGH.row]]);
    expect(inTake.laughs.every((l) => l.tick >= take!.startTick && l.tick < take!.startTick + take!.ticks)).toBe(true);
    expect(inTake.before.map((e) => e.id)).toEqual([OWN_LAUGH.id]);
    expect(voiceRows(take.sound).length).toBe(piece.ids.length + 2);
    const review = take.review as { head: string[]; rows: string[]; seed: number; seedsTried: number; saidAtAnotherMoment: Record<string, string>; saidPastATell: string[]; chancesAnsweredByThePiece: Record<string, boolean> };
    expect(review.head.length).toBe(3);
    for (const row of ["A6.48", "A6.27", "A6.43", "A6.11"]) expect(review.head[0]).toContain(row);
    expect(review.rows).toEqual(piece.ids);
    expect(review.seed).toBe(take.seed);
    expect(review.seedsTried).toBe(REVIEW_HAND_SEEDS_TRIED);
    expect(review.saidAtAnotherMoment).toEqual({ "A6.48": "A6.m05" });
    expect(review.saidPastATell).toEqual(["A6.27", "A6.43", "A6.11"]);
    expect(Object.keys(review.chancesAnsweredByThePiece)).toEqual(["shuffleLine", "vinceSilent", "sometimes"]);
    const first = hashOf(take);
    const worldTakeTextLength = worldTakeText(take).length;
    // A named seed does not move the take: the seed is part of the piece.
    take = makeWorldTake({ preset: "review.hand", seed: 1987 });
    expect(take.seed).toBe(REVIEW_HAND_SEED);
    const second = hashOf(take);
    take = null;
    expect(second).toBe(first);
    console.log(`review.hand: the take twice, sha256 ${first} both times (Node, the list read as the page reads it; ${first.length ? worldTakeTextLength : 0} characters).`);
  }, 240_000);

  it("the picked rows reach the talk through this preset alone, and in a take alone", () => {
    // No other preset has picks, stacked decks, scripted moves or a record; the options of a night have no way to give them.
    for (const [name, preset] of Object.entries(gamePresets)) {
      if (name === "review.hand") continue;
      expect([name, preset.picks, preset.decks, preset.moves, preset.record, preset.ownSeed]).toEqual([name, undefined, undefined, undefined, undefined, undefined]);
    }
    expect(gamePresets["review.hand"].picks).toBe(reviewHandPicks);
    // Another take has no record of a piece.
    expect("review" in makeWorldTake({ preset: "hand.ante", ticks: 60 })).toBe(false);
    // A live night of the same preset and seed is not the piece: the talk draws its lines as always, so
    // hand 1 (where the talk is silent in the take) is spoken, and the deck is the seed's own, not the stacked one.
    // The men's reactive laugh is not the talk's: it is the game's own in both (B8035 (2)), so it is counted apart.
    const talkRows = (events: readonly SoundEvent[]) => voiceRows(events).filter((e) => !laughPool.has(e.id));
    const live = startNight({ preset: "review.hand", mode: "live" });
    const spokenInHandOne = talkRows(live.engine.world.sound.events);
    expect(spokenInHandOne.length).toBeGreaterThan(0);
    const take = startNight({ preset: "review.hand" });
    expect(talkRows(take.engine.world.sound.events).length).toBe(0);
    expect(voiceRows(take.engine.world.sound.events).map((e) => e.id)).toEqual([OWN_LAUGH.id]);
    console.log(`review.hand as a live night: ${spokenInHandOne.length} rows of the talk in hand 1; as a take: 0, and the game's own laugh ${OWN_LAUGH.id} once.`);
  }, 120_000);
});
