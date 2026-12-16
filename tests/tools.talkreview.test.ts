// The test talking (kit/11-TALK.md, section 8): which rows are in each piece, in which order, how far apart,
// under which name, and that a piece with a row that does not ship is not made. Nothing here sleeps, reads the
// time or asks the network; no video is made.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { numbersWritten, numberFault, laughGivenOf, OWN, piecesOf, nameOf, scheduleOf, stretchesOf, cardsOf, soundOf, levelWords, shippedPath, voiceRowsOf, takeFault, laughPoolOf, ownLaughsOf, ownLaughWords, sharedGainOf, oneGainWords, duckWords, heldByPeakWords, inRoomLevelWords, run, AGAIN, againFault, followsOf, givenGainOf, noSentenceFault, LAUGH, LAUGH_SAYS, LAUGH_TITLE, laughSwapOf, withLaughOf, laughLines, laughWords, withLaughCard } from "../tools/talkreview.mjs";
// @ts-expect-error plain JavaScript helper command
import { exportName } from "../tools/keep.mjs";
// @ts-expect-error plain JavaScript helper command
import { RATE } from "../tools/lib/mixer.mjs";
import { captionParts } from "../src/talk/captions";
import { LINE, MOMENT_OF_ENTRY } from "../src/talk/data";
import { TUNING } from "../src/talk/tuning";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const json = (...p: string[]) => JSON.parse(readFileSync(join(repo, ...p), "utf8"));
const cfg = json("config", "showcase.json");
const lines = json("script", "lines.json");
const reviewSet = json("script", "review_set.json");
const manifest = json("public", "audio", "manifest.json");
const momentOf = (id: string) => MOMENT_OF_ENTRY.get(id) ?? null;
const hz = cfg.clock.tickHz;
const fps = cfg.formats.preview.fps;

// A small script of its own, so the rules are tested apart from tonight's rows.
const row = (n: number, id: string, lands: string, seconds: number, moment = "m1", play = "sequence", kind = "line", speaker = "Sal") => ({ n, id, speaker, kind, lands, moment, play, file: `voice/${id}.ogg`, seconds });

describe("the test talking, by rules of its own", () => {
  it("puts the rows of one sequence as far apart as the game does, and an action's silence between the others", () => {
    const rows = [
      row(1, "a", "starts it", 2),
      row(2, "b", "right away", 1),
      row(3, "c", "a beat", 1),
      row(4, "d", "cuts in", 1),
      row(5, "e", "long pause", 1),
      row(6, "f", "right away", 1, "m2", "pick"),
      row(7, "g", "right away", 1, "m2", "pick"),
    ];
    const s = scheduleOf(rows, cfg.talk, TUNING, hz);
    const at = (i: number) => [s.rows[i].startTick / hz, s.rows[i].endTick / hz];
    const t0 = OWN.openSeconds + OWN.leadSeconds;
    expect(at(0)).toEqual([t0, t0 + 2]);
    expect(at(1)[0]).toBeCloseTo(t0 + 2 + cfg.talk.gapSeconds["right away"], 6);
    expect(at(2)[0]).toBeCloseTo(at(1)[1] + cfg.talk.gapSeconds["a beat"], 6);
    // A row that cuts in starts before the row before it has ended.
    expect(at(3)[0]).toBeCloseTo(at(2)[1] + cfg.talk.gapSeconds["cuts in"], 6);
    expect(at(3)[0]).toBeLessThan(at(2)[1]);
    expect(at(4)[0]).toBeCloseTo(at(3)[1] + cfg.talk.gapSeconds["long pause"], 6);
    // Another moment: the game would wait for an action. And a moment that is not a sequence, called twice: again.
    expect(at(5)[0]).toBeCloseTo(at(4)[1] + cfg.talk.reviewBetweenCallsSeconds, 6);
    expect(at(6)[0]).toBeCloseTo(at(5)[1] + cfg.talk.reviewBetweenCallsSeconds, 6);
    expect(s.ticks / hz).toBeCloseTo(at(6)[1] + OWN.endSeconds, 6);
    expect(s.rows.map((r: any) => r.id)).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
  });

  it("starts a sound under the line part of the way through the line before it, and the next row follows the line", () => {
    const rows = [row(1, "a", "starts it", 4), row(2, "r", "under the line", 3, "m1", "sequence", "cue", "Vince"), row(3, "b", "right away", 1)];
    const s = scheduleOf(rows, cfg.talk, TUNING, hz);
    // The engine's rule (src/talk/engine.ts, underAt(); the lead's B4741 and B4759 (2), Dec 9, 2026): the earlier
    // of the line's share and the tick that lets the sound end with the line, never before the floor's share.
    // A sound of 3 s under a line of 4 would run 1 s past it from the share: it starts 1 s in and ends with it.
    expect(Math.round(4 * hz * TUNING.underLineAt)).toBeGreaterThan((4 - 3) * hz);
    expect(s.rows[1].startTick).toBe(s.rows[0].startTick + (4 - 3) * hz);
    expect(s.rows[1].endTick).toBe(s.rows[0].endTick);
    // A sound that fits behind the share stays on it, as before.
    const short = scheduleOf([row(1, "a", "starts it", 4), row(2, "r", "under the line", 1, "m1", "sequence", "cue", "Vince")], cfg.talk, TUNING, hz);
    expect(short.rows[1].startTick).toBe(short.rows[0].startTick + Math.round(4 * hz * TUNING.underLineAt));
    // A sound too long even for the floor stands on the floor and runs past the line.
    const long = scheduleOf([row(1, "a", "starts it", 4), row(2, "r", "under the line", 3.5, "m1", "sequence", "cue", "Vince")], cfg.talk, TUNING, hz);
    expect(long.rows[1].startTick).toBe(long.rows[0].startTick + Math.ceil(4 * hz * TUNING.underLineNotBefore));
    expect(long.rows[1].endTick).toBeGreaterThan(long.rows[0].endTick);
    // The line is not stopped, and the row after follows the line's end, not the sound's.
    expect(s.rows[0].endTick - s.rows[0].startTick).toBe(4 * hz);
    expect(s.rows[2].startTick).toBe(s.rows[0].endTick + Math.round(cfg.talk.gapSeconds["right away"] * hz));
    // The file does not end before the sound under the line has.
    expect(s.ticks).toBeGreaterThanOrEqual(s.rows[1].endTick + OWN.endSeconds * hz);
  });

  it("makes no piece of a row that does not ship, and says which", () => {
    const set = { pieces: [{ key: "one", name: "One piece", ids: ["D1.11", "D1.12", "D1.r03"] }, { key: "two", name: "Two", ids: ["D1.13"] }] };
    const without = { ...manifest, items: Object.fromEntries(Object.entries(manifest.items).filter(([id]) => id !== "D1.12")) };
    const [one, two] = piecesOf(set, lines, without, momentOf);
    expect(one.missing.map((m: any) => m.id)).toEqual(["D1.12"]);
    expect(one.missing[0].why).toContain("not in the list of what ships");
    expect(two.missing).toEqual([]);
    // A file the list names that is not on disk is missing too.
    const gone = piecesOf(set, lines, manifest, momentOf, (file: string) => !file.endsWith("D1.r03.ogg"))[0];
    expect(gone.missing.map((m: any) => m.id)).toEqual(["D1.r03"]);
    // A sound of the game that is no voice line is never taken for one.
    const sfx = Object.keys(manifest.items).find((id) => manifest.items[id].kind !== "line")!;
    expect(piecesOf({ pieces: [{ key: "x", name: "X", ids: [sfx] }] }, lines, manifest, momentOf)[0].missing.length).toBe(1);
  });

  it("brings each voice to the level the game's mix sets a voice, then the whole file to the program level", () => {
    const tone = (db: number, seconds: number) => {
      const a = new Float32Array(Math.round(seconds * RATE));
      const amp = Math.pow(10, db / 20);
      for (let i = 0; i < a.length; i++) a[i] = amp * Math.sin((2 * Math.PI * 440 * i) / RATE);
      return a;
    };
    const rows = [row(1, "a", "starts it", 2), row(2, "b", "right away", 2)];
    const s = scheduleOf(rows, cfg.talk, TUNING, hz);
    const mixed = soundOf(s, cfg, (file: string) => tone(file.includes("a.ogg") ? -30 : -12, 2));
    // Two files 18 dB apart come out at one level: the gains differ by those 18 dB.
    expect(mixed.rows[0].classGainDb - mixed.rows[1].classGainDb).toBeCloseTo(18, 1);
    expect(Math.abs(mixed.rows[0].inFile.lufs - mixed.rows[1].inFile.lufs)).toBeLessThan(0.2);
    expect(mixed.stats.truePeakDb).toBeLessThanOrEqual(cfg.mix.truePeakMaxDb);
    expect(mixed.stats.heldByPeak || Math.abs(mixed.stats.lufs - cfg.mix.programLufs) <= 0.5).toBe(true);
    expect(levelWords(mixed.stats, cfg.mix)).toContain("MEASURED");
    expect(mixed.left.length).toBe((s.ticks / hz) * RATE);
  });
});

describe("the eight pieces of script/review_set.json as they ship today", () => {
  const pieces = piecesOf(reviewSet, lines, manifest, momentOf, (file: string) => existsSync(join(repo, file)));

  it("names them by export.files.reviewTalk, 01 to 08 in the set's order", () => {
    expect(pieces.length).toBe(8);
    expect(pieces.map((p: any) => p.nn)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(nameOf(cfg, pieces[0])).toBe("VR Poker - Test Talk 01 - One Hand At The Table - 1280x720");
    expect(nameOf(cfg, pieces[4])).toBe("VR Poker - Test Talk 05 - Sal's Pride - 1280x720");
    expect(new Set(pieces.map((p: any) => nameOf(cfg, p))).size).toBe(8);
    // The room's file has the same words for the first piece: the two names differ only by "In The Room".
    expect(cfg.export.files.reviewTalkInRoom.replace("<NN>", "01").replace("<Resolution>", "1280x720").replace(" In The Room", "")).toBe(nameOf(cfg, pieces[0]));
  });

  it("holds every row of a piece once, in the set's order, and nothing that is not a row of it", () => {
    for (const [i, p] of pieces.entries()) {
      expect(p.rows.map((r: any) => r.id)).toEqual(reviewSet.pieces[i].ids);
      expect(new Set(p.rows.map((r: any) => r.id)).size).toBe(p.rows.length);
    }
  });

  it("plays only voice files that ship: each row's file is the one the list names, and a piece with a missing row is not planned", () => {
    for (const p of pieces) {
      for (const r of p.rows) {
        const item = manifest.items[r.id];
        if (!item) {
          expect(p.missing.some((m: any) => m.id === r.id)).toBe(true);
          continue;
        }
        expect(item.kind).toBe("line");
        expect(r.file).toBe(shippedPath(manifest, item.pieces[0]));
        expect(r.file.startsWith(`public/audio/${manifest.sets.first.dir}/voice/`)).toBe(true);
        expect(r.seconds).toBe(item.pieces[0].seconds);
      }
      const shipped = p.rows.every((r: any) => manifest.items[r.id] && existsSync(join(repo, r.file)));
      expect(p.missing.length === 0).toBe(shipped);
    }
  });

  it("waits for an action between every two rows of the hand, and by the game's own gaps inside a story", () => {
    const hand = scheduleOf(pieces[0].rows, cfg.talk, TUNING, hz);
    for (const r of hand.rows.slice(1)) expect(r.wait.seconds).toBe(cfg.talk.reviewBetweenCallsSeconds);
    for (const p of pieces.slice(1)) {
      const s = scheduleOf(p.rows, cfg.talk, TUNING, hz);
      for (const r of s.rows.slice(1)) {
        expect(r.wait.rule).not.toContain("reviewBetweenCallsSeconds");
        if (r.lands !== "under the line") expect(r.wait.seconds).toBe(cfg.talk.gapSeconds[r.lands] ?? 0);
      }
      // Rows start in the set's order; only a sound under a line starts before the row before it has ended, or a row that cuts in.
      for (let i = 1; i < s.rows.length; i++) expect(s.rows[i].startTick).toBeGreaterThan(s.rows[i - 1].startTick);
    }
  });

  it("shows every spoken row's caption in the engine's own parts and times, and no caption for a sound without words", () => {
    for (const p of pieces) {
      if (p.missing.length) continue;
      const s = scheduleOf(p.rows, cfg.talk, TUNING, hz);
      const shown = stretchesOf(s, hz, fps, (id: string, a: number, b: number) => captionParts(id, a, b));
      // The stretches lie end to end and fill the file.
      let f = 0;
      for (const st of shown.stretches) {
        expect(st.fromFrame).toBe(f);
        f += st.frames;
      }
      expect(f).toBe(shown.frames);
      expect(shown.frames).toBe(Math.ceil(s.ticks / (hz / fps)));
      expect(shown.stretches[0].open).toBe(true);
      expect(shown.stretches[0].frames).toBe(OWN.openSeconds * fps);
      for (const r of s.rows) {
        const mine = shown.stretches.filter((st: any) => st.line?.id === r.id);
        if (r.kind !== "line") {
          expect(mine.length).toBe(0);
          expect(shown.stretches.some((st: any) => st.sounds.some((x: any) => x.id === r.id))).toBe(true);
          continue;
        }
        const parts = captionParts(r.id, r.startTick, r.endTick);
        // Every part of the engine's is on a card, in order, with the engine's own positions.
        expect([...new Set(mine.map((st: any) => st.line.part))]).toEqual(parts.map((_, i) => i + 1));
        for (const st of mine) {
          expect([st.line.from, st.line.to]).toEqual([parts[st.line.part - 1].from, parts[st.line.part - 1].to]);
          expect(st.line.rows).toEqual(parts[st.line.part - 1].rows);
          for (const [a, b] of st.line.rows) expect(b - a).toBeLessThanOrEqual(Math.max(cfg.captions.charactersPerLine, LINE.get(r.id)!.spoken.slice(a, b).length));
          expect(st.line.rows.length).toBeLessThanOrEqual(cfg.captions.maxLines + 1);
        }
        // A part's first card starts on the frame of the part's own tick (a card is a whole frame).
        const first = mine.find((st: any) => st.line.part === 1)!;
        expect(first.fromFrame).toBe(Math.ceil(r.startTick / (hz / fps)));
      }
      const cards = cardsOf({ ...p, schedule: s, betweenCalls: cfg.talk.reviewBetweenCallsSeconds }, shown, "/tmp/x", { spoken: (id: string) => LINE.get(id)!.spoken, tickHz: hz, fps, level: "" });
      expect(cards.length).toBe(shown.stretches.length);
      // The words on a caption card are the row's own words, nothing added.
      for (const [i, st] of shown.stretches.entries()) if (st.line) expect(cards[i].blocks[1].text.replace(/\n/g, " ")).toBe(LINE.get(st.line.id)!.spoken.slice(st.line.from, st.line.to));
    }
  });
});

describe("talkreview --take: the rows of a take against the rows of the piece", () => {
  const log = [
    { tick: -400, id: "A1.02", kind: "line", take: 0 }, // of the night before the stretch
    { tick: 900, id: "A2.01", kind: "line", take: 1 },
    { tick: 120, id: "A1.02", kind: "line" },
    { tick: 120, id: "chip.toss", kind: "one" },
    { tick: 900, id: "A6.27", kind: "line", action: "play" },
    { tick: 950, id: "A6.27", kind: "line", action: "stop" },
    { tick: 2000, id: "A3.07", kind: "line" }, // at the take's own length: outside it
  ];

  it("keeps the voice rows inside the take's stretch, by tick and then by their place in the log", () => {
    expect(voiceRowsOf(log, 2000)).toEqual([
      { tick: 120, id: "A1.02", take: 0 },
      { tick: 900, id: "A2.01", take: 1 },
      { tick: 900, id: "A6.27", take: 0 },
    ]);
    expect(voiceRowsOf(log, 2001).map((r: any) => r.id)).toEqual(["A1.02", "A2.01", "A6.27", "A3.07"]);
    expect(voiceRowsOf([], 100)).toEqual([]);
  });

  it("says nothing when the take's rows are the piece's in order, and names every place that differs", () => {
    expect(takeFault(["A1.02", "A2.01"], ["A1.02", "A2.01"])).toBeNull();
    const swapped = takeFault(["A1.02", "A2.01"], ["A2.01", "A1.02"])!;
    expect(swapped).toContain("2 places differ");
    expect(swapped).toContain("row 1: the piece has A1.02, the take says A2.01");
    const short = takeFault(["A1.02", "A2.01"], ["A1.02"])!;
    expect(short).toContain("1 place differs");
    expect(short).toContain("row 2: the piece has A2.01, the take says nothing");
    const long = takeFault(["A1.02"], ["A1.02", "A9.99"])!;
    expect(long).toContain("row 2: the piece has no row, the take says A9.99");
    const many = takeFault(Array.from({ length: 12 }, (_, i) => `a${i}`), Array.from({ length: 12 }, (_, i) => `b${i}`))!;
    expect(many).toContain("12 places differ");
    expect(many).toContain("and 4 more");
  });

  // The lead's B8035 (2), Dec 15, 2026: the reactive laugh is the game working. A row of the men's reactive laugh
  // pool beside the piece's rows is admitted and named as the game's own laugh; any other extra row still fails.
  describe("a laugh of the game's own beside the piece's rows (B8035 (2))", () => {
    const reactive = { Sal: ["F1.01", "F1.02"], Vince: ["F1.17"], Donnie: ["F1.31"] };
    const cues: [string, any][] = [
      ["D2.r04", { kind: "cue", speaker: "Vince", sound_id: "F1.17" }],
      ["D1.r01", { kind: "cue", speaker: "Sal", sound_id: "F1.01" }],
      ["D9.r09", { kind: "cue", speaker: "Vince", sound_id: "F1.20" }], // a cue for a row that is not in the pool
      ["D9.r10", { kind: "cue", speaker: "Sal", sound_id: "F1.17" }], // another man's row: not his laugh
      ["A6.27", { kind: "line", speaker: "Donnie" }],
    ];
    const pool = laughPoolOf(reactive, cues);
    const said = (ids: string[]) => ids.map((id, i) => ({ tick: 100 * (i + 1), id, take: 1 }));

    it("the pool is each man's rows and the script's cues whose sound is one of his rows, and nothing else", () => {
      expect([...pool.keys()].sort()).toEqual(["D1.r01", "D2.r04", "F1.01", "F1.02", "F1.17", "F1.31"]);
      expect(pool.get("D2.r04")).toEqual({ man: "Vince", row: "F1.17" });
      expect(pool.get("F1.31")).toEqual({ man: "Donnie", row: "F1.31" });
      expect(laughPoolOf(undefined, undefined).size).toBe(0);
    });

    it("the tree's own pool holds the cue the review take says: D2.r04, Vince's, for his F1.17", async () => {
      const { REACTIVE_LAUGH_ROWS } = await import("../src/scenes/sal/puppet/system");
      const { LINE } = await import("../src/talk/data");
      const own = laughPoolOf(REACTIVE_LAUGH_ROWS, LINE);
      expect(own.get("D2.r04")).toEqual({ man: "Vince", row: "F1.17" });
      for (const [man, rows] of Object.entries(REACTIVE_LAUGH_ROWS)) for (const row of rows as string[]) expect(own.get(row)).toEqual({ man, row });
      // No row of the piece is in the pool: a laugh can never be taken for one of the 23, nor one of the 23 for a laugh.
      const hand = reviewSet.pieces.find((p: any) => p.key === OWN.inRoomKey).ids;
      expect(hand.filter((id: string) => own.has(id))).toEqual([]);
    });

    it("an extra row of the pool is admitted, named, and stands outside the piece's rows", () => {
      const want = ["A1.02", "A2.01", "A6.27"];
      const { piece, laughs } = ownLaughsOf(want, said(["A1.02", "A2.01", "D2.r04", "A6.27"]), pool);
      expect(piece.map((r: any) => r.id)).toEqual(want);
      expect(takeFault(want, piece.map((r: any) => r.id))).toBeNull();
      expect(laughs).toEqual([{ tick: 300, id: "D2.r04", take: 1, man: "Vince", row: "F1.17" }]);
      // Each piece row keeps its own tick: the laugh moves none of them.
      expect(piece.map((r: any) => r.tick)).toEqual([100, 200, 400]);
      const words = ownLaughWords([{ id: "D2.r04", speaker: "Vince", poolRow: "F1.17", startTick: 1200 }], 3, 60);
      expect(words).toContain("Vince's D2.r04 (the cue for his laugh F1.17) at 20.00 s");
      expect(words).toContain("not counted in the 3");
    });

    it("any other extra row still fails, by name; so does a missing row, with a laugh there or not", () => {
      const want = ["A1.02", "A2.01"];
      const other = ownLaughsOf(want, said(["A1.02", "A9.99", "A2.01"]), pool);
      expect(other.laughs).toEqual([]);
      expect(takeFault(want, other.piece.map((r: any) => r.id))).toContain("row 2: the piece has A2.01, the take says A9.99");
      // A cue whose sound is no pooled row, and another man's cue for a pooled row, are not the game's own laugh.
      for (const id of ["D9.r09", "D9.r10"]) {
        const got = ownLaughsOf(want, said(["A1.02", id, "A2.01"]), pool);
        expect(got.laughs).toEqual([]);
        expect(takeFault(want, got.piece.map((r: any) => r.id))).toContain(`the take says ${id}`);
      }
      // A laugh does not stand in for a row the take never says.
      const short = ownLaughsOf(want, said(["A1.02", "D2.r04"]), pool);
      expect(short.laughs.map((l: any) => l.id)).toEqual(["D2.r04"]);
      expect(takeFault(want, short.piece.map((r: any) => r.id))).toContain("row 2: the piece has A2.01, the take says nothing");
      // With no pool given (the old tool) the extra row fails as before.
      const none = ownLaughsOf(want, said(["A1.02", "D2.r04", "A2.01"]));
      expect(none.laughs).toEqual([]);
      expect(takeFault(want, none.piece.map((r: any) => r.id))).toContain("the take says D2.r04");
    });

    it("a row that is the piece's next row is the piece's, pooled or not", () => {
      const got = ownLaughsOf(["A1.02", "F1.01"], said(["A1.02", "F1.01", "F1.01"]), pool);
      expect(got.piece.map((r: any) => r.tick)).toEqual([100, 200]);
      expect(got.laughs.map((l: any) => l.tick)).toEqual([300]);
    });
  });

  it("the piece the take is held against is the review set's hand, 23 rows", () => {
    expect(OWN.inRoomKey).toBe("hand");
    expect(reviewSet.pieces.find((p: any) => p.key === OWN.inRoomKey).ids.length).toBe(23);
  });
});
// The manager's call M38: the nine files share one gain, the smallest of the nine. No limiter.
describe("the one gain of the nine files of test talking (M38)", () => {
  const nine = [1.3, 1.85, 1.58, 1.9, 1.54, 1.49, 1.65, 1.29, 0.15].map((ownGainDb, i) => ({ nn: i + 1, name: `f${i + 1}.mp4`, ownGainDb, trimDb: i === 8 ? 0.43 : 0, effectiveDb: Number((ownGainDb - (i === 8 ? 0.43 : 0)).toFixed(4)) }));

  it("is the smallest of the files' own gains, each less what the peak hold took off it", () => {
    const shared = sharedGainOf(nine);
    expect(shared.db).toBe(-0.28);
    expect(shared.smallest).toEqual({ nn: 9, name: "f9.mp4" });
    expect(shared.files).toHaveLength(9);
    expect(shared.rule).toMatch(/smallest/);
    expect(shared.rule).toMatch(/No limiter/);
    for (const f of nine) expect(shared.db).toBeLessThanOrEqual(f.effectiveDb);
    // Any file may be the smallest; no file is left out and none is needed twice.
    expect(sharedGainOf([nine[3], nine[7], nine[0]]).smallest.nn).toBe(8);
    expect(() => sharedGainOf([])).toThrow(/No file/);
  });

  it("says so in one sentence, with the number, on the dry cards and on the ninth's", () => {
    const shared = sharedGainOf(nine);
    const one = oneGainWords(shared);
    expect(one).toBe("The nine files of test talking share one gain, -0.28 dB (the smallest of them, file 09's), so a voice is as loud in every file as it is against the others in the game.");
    const stats = { lufs: -20.62, truePeakDb: -4.2, programGainDb: -0.28, heldByPeak: false };
    const dry = levelWords(stats, cfg.mix, 2, shared);
    expect(dry).toContain(one);
    expect(dry).toContain("-20.62 LUFS, true peak -4.20 dB");
    expect(dry).toContain("2 rows are held so");
    expect(dry).toContain("No limiter and no compressor.");
    // With one gain for the nine no card claims the file reaches mix.programLufs, and none says "held by the peak of its loudest row".
    expect(dry).not.toContain("It reaches");
    expect(dry).not.toContain("loudest row");
    const room = inRoomLevelWords({ ...stats, lufs: -22.24, truePeakDb: -1.02, heldByPeak: true }, cfg.mix, 0, shared);
    expect(room).toContain(one);
    expect(room).toContain("-22.24 LUFS, true peak -1.02 dB");
    expect(room).toContain(`the beds ${cfg.mix.bedsBelowVoiceDb} dB and the radio ${cfg.mix.radioBelowVoiceDb} dB under a voice`);
    for (const w of [one, dry, room]) expect(w).not.toMatch(/sacrific|Brandon|barred|sounds? (good|right|clear|natural)/i);
    // Without a shared gain the words are the old ones: the file's own gain.
    expect(levelWords(stats, cfg.mix, 0)).toContain("then one gain for the whole file: -0.28 dB");
  });

  it("makes nothing without the ninth's take, and never the nine and one piece at once", async () => {
    await expect(run([])).rejects.toThrow(/share one gain.*--take/s);
    await expect(run(["--piece", "hand"])).rejects.toThrow(/--take/);
    await expect(run(["--take", "x.take.json", "--all", "--piece", "hand"])).rejects.toThrow(/--all makes the nine/);
    await expect(run(["--take", join(repo, "out", "work", "no-such.take.json")])).rejects.toThrow(/There is no take/);
  });
});

describe("the sentences of the ninth file's levels card", () => {
  it("says by how much and how fast the table's sounds are turned down under a line (M35), with the mix's numbers", () => {
    expect(duckWords({ on: true, depthDb: cfg.mix.voiceOverRestMinDb, rampSeconds: 0.08 })).toBe(`While a line is said, the table's sounds are turned down by ${cfg.mix.voiceOverRestMinDb} dB: 0.08 s on the way down, 0.08 s on the way back up. The beds, the radio and the voices keep their level.`);
    expect(duckWords({ on: false, depthDb: 10, rampSeconds: 0.08 })).toBe("The table's sounds are not turned down under a line in this file.");
    expect(duckWords(null)).toBe("");
  });

  it("says what a file held by the peak reads and names the row at its highest sample (B75), in the file's own seconds", () => {
    const highest = { seconds: 54.4452, side: "right", sampleDb: -1.06, voicesDb: -0.99, restDb: -43.07, byAVoice: true, voices: [{ tick: 3200, id: "A6.43", itsOwnHighestIsThisSample: true }, { tick: 3100, id: "A6.38", itsOwnHighestIsThisSample: false }], others: [{ id: "bed.room" }] };
    const stats = { lufs: -22.24, truePeakDb: -1.02, heldByPeak: true, highest };
    const w = heldByPeakWords(stats, cfg.mix, 30);
    expect(w).toContain(`this file reads -22.24 LUFS, ${(cfg.mix.programLufs + 22.24).toFixed(2)} dB under the ${cfg.mix.programLufs} LUFS`);
    expect(w).toContain("at 84.45 s");
    expect(w).toContain("a voice (row A6.43)");
    expect(w).not.toContain("A6.38");
    expect(w).toContain(`the peak limit of ${cfg.mix.truePeakMaxDb} dB`);
    expect(w).toContain("no limiter is put on a file under review");
    expect(w).not.toMatch(/sacrific|Brandon|barred/i);
    const notVoice = heldByPeakWords({ ...stats, highest: { ...highest, byAVoice: false, voices: [] } }, cfg.mix);
    expect(notVoice).toContain("not a voice (bed.room)");
    expect(heldByPeakWords({ ...stats, heldByPeak: false }, cfg.mix)).toBe("");
    expect(heldByPeakWords({ ...stats, lufs: null }, cfg.mix)).toBe("");
  });

  it("leads the levels block with the mark, and adds no block for it", () => {
    const p = piecesOf(reviewSet, lines, manifest, momentOf, () => true)[0];
    const s = scheduleOf(p.rows, cfg.talk, TUNING, hz);
    const shown = stretchesOf(s, hz, fps, (id: string, a: number, b: number) => captionParts(id, a, b));
    const args = { spoken: (id: string) => LINE.get(id)!.spoken, tickHz: hz, fps, level: "LEVEL." };
    const plain = cardsOf({ ...p, schedule: s, betweenCalls: cfg.talk.reviewBetweenCallsSeconds }, shown, "/tmp/x", args)[0];
    const marked = cardsOf({ ...p, schedule: s, betweenCalls: cfg.talk.reviewBetweenCallsSeconds }, shown, "/tmp/x", { ...args, mark: "made before M36's room" })[0];
    expect(marked.blocks).toHaveLength(plain.blocks.length);
    expect(plain.blocks.at(-1).text).toBe("LEVEL.");
    expect(marked.blocks.at(-1).text).toBe("Mark: made before M36's room. LEVEL.");
  });
});


// kit/addenda/012, section 3.5 (the manager's call M59): two files of the nine are made again under new numbers.
describe("a file of test talking made again: its new number and the gain given", () => {
  const pieces = piecesOf(reviewSet, lines, manifest, momentOf);

  it("the numbers are written once: 10 the hand in the room, 11 the peanut; none is one of the nine's", () => {
    expect(AGAIN).toEqual({ inRoom: 10, dry: { peanut: 11 }, mostUnderDb: 0.5 });
    expect(againFault(pieces)).toBe("");
    // The nine keep their numbers: 1 to 8 by the review set's order, 9 the hand in the room.
    expect(pieces.map((p: any) => p.nn)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(followsOf(pieces)).toEqual({ nn: 10, follows: 9 });
    expect(followsOf(pieces, "peanut")).toEqual({ nn: 11, follows: 7 });
    // A number of the nine, a number written twice and a key that is no piece are faults.
    expect(againFault(pieces, { inRoom: 9, dry: { peanut: 11 } })).toMatch(/number 9 .* no name is used twice/);
    expect(againFault(pieces, { inRoom: 10, dry: { peanut: 7 } })).toMatch(/number 7 /);
    expect(againFault(pieces, { inRoom: 10, dry: { peanut: 10 } })).toMatch(/one number/);
    expect(againFault(pieces, { inRoom: 10, dry: { boat: 11 } })).toMatch(/no piece boat/);
  });

  it("a film keeps its kind and its words; only the number is new", () => {
    const peanut = pieces.find((p: any) => p.key === "peanut");
    expect(nameOf(cfg, peanut)).toBe("VR Poker - Test Talk 07 - The Peanut In Sal's Glass - 1280x720");
    expect(nameOf(cfg, { ...peanut, nn: AGAIN.dry.peanut })).toBe("VR Poker - Test Talk 11 - The Peanut In Sal's Glass - 1280x720");
    const res = `${cfg.formats.preview.width}x${cfg.formats.preview.height}`;
    expect(exportName(cfg, { key: "reviewTalkInRoom", nn: AGAIN.inRoom, resolution: res })).toBe("VR Poker - Test Talk 10 - One Hand At The Table In The Room - 1280x720");
    expect(exportName(cfg, { key: "reviewTalkInRoom", nn: 9, resolution: res })).toBe("VR Poker - Test Talk 09 - One Hand At The Table In The Room - 1280x720");
  });

  const own = (ownGainDb: number, trimDb = 0, nn = 10) => ({ nn, name: `f${nn}.mp4`, ownGainDb, trimDb, effectiveDb: Number((ownGainDb - trimDb).toFixed(4)), tries: [] });

  it("the one gain is the smaller of the gain given and the own gain of the hand in the room; both files are made with it", () => {
    // The trial of Dec 2: the hand's own gain -1.90 dB (the mix's -1.4172 less 0.4847 of peak hold), the peanut's +1.65.
    const room = own(-1.4172, 0.4847);
    const peanut = own(1.6474, 0, 11);
    const ten = givenGainOf(-1.78, room, room, followsOf(pieces));
    const eleven = givenGainOf(-1.78, room, peanut, followsOf(pieces, "peanut"));
    expect([ten.db, eleven.db]).toEqual([-1.9019, -1.9019]);
    expect([ten.underTheNineDb, eleven.underTheNineDb]).toEqual([0.1219, 0.1219]);
    expect([ten.fits, eleven.fits, ten.tooFarUnder, eleven.tooFarUnder]).toEqual([true, true, false, false]);
    expect([ten.givenDb, ten.roomOwnDb, ten.floorDb]).toEqual([-1.78, -1.9019, -2.28]);
    expect(ten.files).toEqual([room]);
    expect(eleven.files).toEqual([room, peanut]);
    expect(eleven.thisFile).toBe(peanut);
    expect(ten.rule).toMatch(/GIVEN/);
    expect(ten.rule).toMatch(/No limiter/);
    // That case has no sentence (the lead, Dec 2, 2026, 3:34 PM MT): neither of the manager's two (M73) is true of it,
    // so the tool stops and names the case; it prints no words of before M73 and none of its own.
    expect(noSentenceFault(eleven)).toBe("The hand in the room's own gain, -1.90 dB, is smaller than the gain given, -1.78 dB, so the one gain would be the hand's own, -1.90 dB, 0.12 dB under Test Talk 01 to 09, with nothing taken off by the peak limit at the gain given. Neither of the two sentences the manager wrote for the card (his call M73) is true of that case, and the tool writes no other: nothing was made.");
    expect(noSentenceFault(ten)).toBe(noSentenceFault(eleven));
    expect(() => oneGainWords(eleven)).toThrow(noSentenceFault(eleven));
    expect(() => oneGainWords(ten)).toThrow(/Neither of the two sentences the manager wrote/);
    // Where the hand's own gain is not smaller than the gain given, the given one holds and a voice is as loud as in the nine.
    const high = givenGainOf(-1.78, own(-1.35, 0.2), peanut, followsOf(pieces, "peanut"));
    expect([high.db, high.underTheNineDb, high.fits]).toEqual([-1.78, 0, true]);
    // The manager's call M73: where nothing was taken off, his second sentence, the number from the record.
    expect(oneGainWords(high)).toBe("Made again, after Test Talk 07. Every file made again shares the gain of Test Talk 01 to 09, -1.78 dB.");
    const stats = { lufs: -21.46, truePeakDb: -5.73, programGainDb: -1.78, heldByPeak: false };
    expect(levelWords(stats, cfg.mix, 0, high)).toContain(oneGainWords(high));
    const highTen = givenGainOf(-1.78, own(-1.35, 0.2), own(-1.35, 0.2), followsOf(pieces));
    expect(oneGainWords(highTen)).toBe("Made again, after Test Talk 09. Every file made again shares the gain of Test Talk 01 to 09, -1.78 dB.");
    expect(inRoomLevelWords(stats, cfg.mix, 0, highTen)).toContain(oneGainWords(highTen));
    expect([noSentenceFault(high), noSentenceFault(highTen)]).toEqual(["", ""]);
    for (const w of [oneGainWords(highTen), oneGainWords(high), noSentenceFault(ten), ten.rule, ten.why]) expect(w).not.toMatch(/sounds? (good|right|clear|natural)|finished/i);
    // The nine's own sentence is as it was.
    expect(oneGainWords(sharedGainOf([own(1.3), own(0.15, 0.43)]))).toContain("share one gain, -0.28 dB (the smallest of them");
  });

  it("where the gain given is the smaller, what the peak hold took off the hand at that gain comes off the one gain of both files", () => {
    // The render of Dec 2 at 8aabb4d3: the hand's own gain -1.6541 dB, yet at -1.78 dB the coder gave the peak back over the limit and 0.1335 dB came off.
    const tried = { gainDb: -1.78, trimDb: 0.1335, tries: [{ trimDb: 0, handedTruePeakDb: -1.592, readBackTruePeakDb: -0.966 }, { trimDb: 0.1335, handedTruePeakDb: -1.726, readBackTruePeakDb: -1.212 }] };
    const room = { ...own(-1.1979, 0.4562), atTheGainGiven: tried };
    const peanut = own(1.6474, 0, 11);
    const ten = givenGainOf(-1.78, room, room, followsOf(pieces));
    const eleven = givenGainOf(-1.78, room, peanut, followsOf(pieces, "peanut"));
    expect([ten.db, eleven.db]).toEqual([-1.9135, -1.9135]);
    expect([ten.underTheNineDb, eleven.underTheNineDb]).toEqual([0.1335, 0.1335]);
    expect([ten.takenOffAtTheGainGivenDb, ten.givenDb, ten.roomOwnDb, ten.floorDb]).toEqual([0.1335, -1.78, -1.6541, -2.28]);
    expect(ten.atTheGainGiven).toBe(tried);
    expect([ten.fits, eleven.fits, ten.tooFarUnder, eleven.tooFarUnder]).toEqual([true, true, false, false]);
    // The manager's call M73 (Dec 2, 2026, 3:19 PM MT): his words; the three numbers and the file's number are the record's.
    expect(oneGainWords(ten)).toBe("Made again, after Test Talk 09. Every file made again shares one gain, -1.91 dB. That is 0.13 dB under Test Talk 01 to 09 (-1.78 dB), because at -1.78 dB the peak limit took 0.13 dB off Test Talk 10.");
    expect(oneGainWords(eleven)).toBe("Made again, after Test Talk 07. Every file made again shares one gain, -1.91 dB. That is 0.13 dB under Test Talk 01 to 09 (-1.78 dB), because at -1.78 dB the peak limit took 0.13 dB off Test Talk 10.");
    // Other numbers in the record: other numbers on the card, never these by hand.
    const other = givenGainOf(-1.5, { ...own(-1.1979, 0.1, 12), atTheGainGiven: { gainDb: -1.5, trimDb: 0.2071, tries: [] } }, peanut, followsOf(pieces, "peanut"));
    expect(oneGainWords(other)).toBe("Made again, after Test Talk 07. Every file made again shares one gain, -1.71 dB. That is 0.21 dB under Test Talk 01 to 09 (-1.50 dB), because at -1.50 dB the peak limit took 0.21 dB off Test Talk 12.");
    // Nothing came off at the gain given: the gain given holds, as before.
    const clean = givenGainOf(-1.78, { ...own(-1.1979, 0.4562), atTheGainGiven: { gainDb: -1.78, trimDb: 0, tries: [] } }, peanut, followsOf(pieces, "peanut"));
    expect([clean.db, clean.underTheNineDb, clean.takenOffAtTheGainGivenDb]).toEqual([-1.78, 0, 0]);
    expect(oneGainWords(clean)).toBe("Made again, after Test Talk 07. Every file made again shares the gain of Test Talk 01 to 09, -1.78 dB.");
    expect([noSentenceFault(ten), noSentenceFault(eleven), noSentenceFault(other), noSentenceFault(clean)]).toEqual(["", "", "", ""]);
    // The nine have their own sentence and no such case.
    expect(noSentenceFault(sharedGainOf([own(1.3), own(0.15, 0.43)]))).toBe("");
    // Where the hand's own gain is the smaller, a try at the gain given plays no part.
    const low = givenGainOf(-1.78, { ...own(-1.4172, 0.4847), atTheGainGiven: tried }, peanut, followsOf(pieces, "peanut"));
    expect([low.db, low.takenOffAtTheGainGivenDb, low.atTheGainGiven]).toEqual([-1.9019, 0, null]);
    // The bound is on the gain the files are made with: more than 0.5 dB off at the gain given makes nothing.
    const far = (trimDb: number) => givenGainOf(-1.78, { ...own(-1.2), atTheGainGiven: { gainDb: -1.78, trimDb, tries: [] } }, peanut, followsOf(pieces, "peanut"));
    expect([far(0.5).tooFarUnder, far(0.5001).tooFarUnder]).toEqual([false, true]);
  });

  it("makes nothing where the hand's own gain is more than 0.5 dB under the gain given, or a dry piece's own is under the shared one", () => {
    const peanut = own(1.6474, 0, 11);
    // -2.28 is the floor: at it the file is made, under it not.
    expect(givenGainOf(-1.78, own(-2.28), peanut, followsOf(pieces, "peanut")).tooFarUnder).toBe(false);
    expect(givenGainOf(-1.78, own(-2.2801), peanut, followsOf(pieces, "peanut")).tooFarUnder).toBe(true);
    expect(givenGainOf(-1.78, own(-1.5, 0.79), own(-1.5, 0.79), followsOf(pieces)).tooFarUnder).toBe(true);
    // The hand always fits under the smaller of the two; a dry piece with a smaller gain of its own does not.
    expect(givenGainOf(-1.78, own(-1.9), own(-1.9), followsOf(pieces)).fits).toBe(true);
    expect(givenGainOf(-1.78, own(-1.9), own(-1.95, 0, 11), followsOf(pieces, "peanut")).fits).toBe(false);
    expect(givenGainOf(-1.78, own(-1.9), own(-1.9, 0, 11), followsOf(pieces, "peanut")).fits).toBe(true);
    expect(() => givenGainOf(Number.NaN, own(1), own(1), followsOf(pieces))).toThrow(/not a number/);
  });

  it("the command asks for the gain as a number and for the take, for one file, and keeps a trial under out/work/", async () => {
    await expect(run(["--again", "--take", "x.take.json"])).rejects.toThrow(/--again needs --one-gain/);
    await expect(run(["--take", "x.take.json", "--one-gain", "-1.78"])).rejects.toThrow(/--one-gain goes with --again only/);
    await expect(run(["--again", "--one-gain", "loud", "--piece", "peanut"])).rejects.toThrow(/--one-gain is a number of decibels, not loud/);
    await expect(run(["--again", "--one-gain", "-1.78", "--all", "--take", "x.take.json"])).rejects.toThrow(/--again makes one file again/);
    await expect(run(["--again", "--one-gain", "-1.78"])).rejects.toThrow(/--again needs --take/);
    await expect(run(["--again", "--one-gain", "-1.78", "--piece", "peanut"])).rejects.toThrow(/--again needs --take/);
    await expect(run(["--again", "--one-gain", "-1.78", "--piece", "pride", "--take", "x.take.json"])).rejects.toThrow(/--again --piece is one of peanut/);
    await expect(run(["--again", "--one-gain", "-1.78", "--take", join(repo, "out", "work", "no-such.take.json")])).rejects.toThrow(/There is no take/);
    await expect(run(["--again", "--one-gain", "-1.78", "--piece", "peanut", "--take", "x.take.json", "--out", "deliver"])).rejects.toThrow(/--out is a folder under out\/work\//);
    await expect(run(["--take", "x.take.json", "--out", "../elsewhere"])).rejects.toThrow(/--out is a folder under out\/work\//);
  });
});

// The manager's call M75 (Dec 2, 2026): Vince's laugh made again, two cuts for Brandon's ear, neither shipped.
describe("the laugh's two cuts for Brandon's ear (M75): Test Talk 11 and Test Talk 12", () => {
  const pieces = piecesOf(reviewSet, lines, manifest, momentOf);
  const peanut = pieces.find((p: any) => p.key === "peanut");
  const sha = (c: string) => c.repeat(64);
  // A cut's record as the sound's buyer lays it out (pipeline/sound/trialcuts.mjs): made up here, not its numbers.
  const rec = (key: "short" | "whole", over: any = {}) => ({
    row: "C6.21", take: "audio/voice/source/x.wav", takeSha256: sha("a"), start: 1, end: key === "short" ? 1.5 : 6.25, seconds: key === "short" ? 0.5 : 5.25,
    marks: [
      { name: "laugh: one unbroken run", pass: true, value: 0.4, detail: "the longest unbroken run is 0.40 s (at least 0.3 s asked); 1 run" },
      { name: "laugh: no silence inside", pass: key === "short", value: key === "short" ? 0.1 : 0.9, detail: key === "short" ? "the widest silence is 0.10 s (under 0.3 s asked); the silences: 0.10 s" : "the widest silence is 0.90 s (under 0.3 s asked); the silences: 0.90 s" },
      { name: "laugh: length", pass: key === "short", value: key === "short" ? 0.5 : 5.25, detail: key === "short" ? "the cut is 0.500 s long (no longer than 4 s asked)" : "the cut is 5.250 s long (no longer than 4 s asked)" },
    ],
    marksPass: key === "short",
    files: { opus: { file: `audio/trials/laugh/${key}/opus/voice/C6.21.ogg`, seconds: key === "short" ? 0.5 : 5.25, lufs: -18.5, peakDb: -1.5, sha256: "b".repeat(16), sha256Whole: sha("b") } },
    ...over,
  });

  it("the numbers and the folders are written once: short is 11, whole is 12, the row is C6.21 of the peanut", () => {
    expect(LAUGH).toEqual({ piece: "peanut", id: "C6.21", cardSeconds: 8, cuts: { short: { nn: 11, dir: "audio/trials/laugh/short" }, whole: { nn: 12, dir: "audio/trials/laugh/whole" } } });
    expect(peanut.rows.some((r: any) => r.id === LAUGH.id)).toBe(true);
    // Neither folder is under public/audio: a cut for his ear is not shipped.
    for (const c of Object.values(LAUGH.cuts) as any[]) expect(c.dir.startsWith("public/")).toBe(false);
    expect(AGAIN.dry[LAUGH.piece]).toBe(LAUGH.cuts.short.nn);
  });

  it("reads the file, its sha256, its seconds and its listed numbers from the cut's record, never from the list", () => {
    const swap = laughSwapOf("short", rec("short"));
    expect(swap).toMatchObject({ key: "short", nn: 11, id: "C6.21", record: "audio/trials/laugh/short/record.json", file: "audio/trials/laugh/short/opus/voice/C6.21.ogg", sha256: sha("b"), seconds: 0.5, lufs: -18.5, peakDb: -1.5, cutSeconds: 0.5, marksPass: true, missed: [] });
    expect(laughSwapOf("whole", rec("whole")).missed.map((m: any) => m.name)).toEqual(["laugh: no silence inside", "laugh: length"]);
    const made = withLaughOf(peanut, swap);
    const shipped = peanut.rows.find((r: any) => r.id === "C6.21");
    const row = made.rows.find((r: any) => r.id === "C6.21");
    expect(made.nn).toBe(11);
    expect(withLaughOf(peanut, laughSwapOf("whole", rec("whole"))).nn).toBe(12);
    expect(row).toMatchObject({ file: swap.file, seconds: 0.5, listLufs: -18.5, listPeakDb: -1.5, shipped: { file: shipped.file, seconds: shipped.seconds, listLufs: shipped.listLufs, listPeakDb: shipped.listPeakDb } });
    expect(row.file.startsWith("public/audio/")).toBe(false);
    // Every other row is the row that ships, untouched; the piece given is not changed.
    expect(made.rows.filter((r: any) => r.id !== "C6.21")).toEqual(peanut.rows.filter((r: any) => r.id !== "C6.21"));
    expect(shipped.file.startsWith("public/audio/")).toBe(true);
    expect(() => withLaughOf(pieces.find((p: any) => p.key !== "peanut" && !p.rows.some((r: any) => r.id === "C6.21")), swap)).toThrow(/has no row C6.21/);
  });

  it("makes nothing from a record that is not whole, and never from a file under public/audio", () => {
    const bad = (over: any, key: "short" | "whole" = "short") => () => laughSwapOf(key, rec(key, over));
    expect(bad({ row: "C6.20" })).toThrow(/its `row` is "C6.20", not C6.21.*Nothing was made/);
    expect(bad({ files: { opus: { ...rec("short").files.opus, file: "public/audio/opus/voice/C6.21.ogg" } } })).toThrow(/is not a file of audio\/trials\/laugh\/short\/; `files.opus.file` is under public\/audio/);
    expect(bad({ files: { opus: { ...rec("short").files.opus, file: "audio/trials/laugh/whole/opus/voice/C6.21.ogg" } } })).toThrow(/is not a file of audio\/trials\/laugh\/short\//);
    expect(bad({ files: { opus: { ...rec("short").files.opus, sha256Whole: "b".repeat(16) } } })).toThrow(/`files.opus.sha256Whole` is not a sha256/);
    expect(bad({ files: { opus: { ...rec("short").files.opus, lufs: null } } })).toThrow(/`files.opus.lufs` is not a number/);
    expect(bad({ files: {} })).toThrow(/`files.opus.seconds` is not a number; `files.opus.lufs` is not a number; `files.opus.peakDb` is not a number/);
    expect(bad({ seconds: "0.5" })).toThrow(/`seconds` is not a number/);
    expect(bad({ marks: [] })).toThrow(/`marks` is not a list of marks/);
    expect(bad({ marksPass: false })).toThrow(/`marksPass` is not what `marks` say/);
    expect(bad({ marksPass: true }, "whole")).toThrow(/`marksPass` is not what `marks` say/);
    expect(() => laughSwapOf("long", rec("short"))).toThrow(/--laugh is one of short, whole, not long/);
  });

  it("the card's words are the manager's (M75, point 7); every number in them is the cut's record's", () => {
    expect(LAUGH_TITLE).toBe("Vince's laugh made again");
    expect(LAUGH_SAYS).toEqual({ short: "the first burst of the new take", whole: "the new take whole" });
    expect(laughLines(laughSwapOf("short", rec("short")))).toEqual([
      "Row C6.21: the first burst of the new take, 0.500 s.",
      "It passes the manager's three marks.",
      "Not in the game: here for Brandon's ear.",
      "How it sounds is UNKNOWN until he has heard it.",
    ]);
    // WHOLE names the marks it misses, each by the first clause of the buyer's own detail, which holds the number.
    expect(laughLines(laughSwapOf("whole", rec("whole")))).toEqual([
      "Row C6.21: the new take whole, 5.250 s.",
      "It misses two of the manager's three marks: the widest silence is 0.90 s (under 0.3 s asked); the cut is 5.250 s long (no longer than 4 s asked).",
      "Not in the game: here for Brandon's ear.",
      "How it sounds is UNKNOWN until he has heard it.",
    ]);
    expect(laughWords(laughSwapOf("short", rec("short")))).toBe("Vince's laugh made again. Row C6.21: the first burst of the new take, 0.500 s. It passes the manager's three marks. Not in the game: here for Brandon's ear. How it sounds is UNKNOWN until he has heard it.");
    // Nothing in the words says how the laugh sounds.
    for (const k of ["short", "whole"] as const) expect(laughWords(laughSwapOf(k, rec(k)))).not.toMatch(/\b(good|clear|right|natural|finished|better|worse)\b/i);
  });

  it("the laugh has a card of its own after the opening card, in silence; the opening card is the one of every dry file", () => {
    const tickHz = 60;
    const fps = 30;
    const talk = { gapSeconds: {}, reviewBetweenCallsSeconds: 1.5 };
    const made = withLaughOf(peanut, laughSwapOf("whole", rec("whole")));
    const own = { ...OWN, openSeconds: OWN.openSeconds + LAUGH.cardSeconds };
    const schedule = scheduleOf(made.rows, talk, TUNING, tickHz, own);
    const plain = scheduleOf(peanut.rows, talk, TUNING, tickHz);
    // No row sounds before the two cards are over; the first row keeps its lead after them.
    expect(schedule.rows[0].startTick - plain.rows[0].startTick).toBe(LAUGH.cardSeconds * tickHz);
    const all = stretchesOf(schedule, tickHz, fps, (id: string, a: number, b: number) => captionParts(id, a, b), own);
    const shown = withLaughCard(all, fps);
    expect(shown.stretches.length).toBe(all.stretches.length + 1);
    expect(shown.stretches[0]).toMatchObject({ open: true, fromFrame: 0, frames: OWN.openSeconds * fps });
    expect(shown.stretches[1]).toMatchObject({ laughCard: true, fromFrame: OWN.openSeconds * fps, frames: LAUGH.cardSeconds * fps, line: null, sounds: [] });
    expect(shown.stretches.reduce((n: number, s: any) => n + s.frames, 0)).toBe(shown.frames);
    expect(shown.stretches.slice(2)).toEqual(all.stretches.slice(1));
    const cards = cardsOf({ ...made, schedule, betweenCalls: 1.5 }, shown, "/tmp/x", { spoken: (id: string) => LINE.get(id)!.spoken, tickHz, fps, level: "LEVEL", mark: "MARK" });
    const before = cardsOf({ ...peanut, schedule: plain, betweenCalls: 1.5 }, stretchesOf(plain, tickHz, fps, (id: string, a: number, b: number) => captionParts(id, a, b)), "/tmp/x", { spoken: (id: string) => LINE.get(id)!.spoken, tickHz, fps, level: "LEVEL", mark: "MARK" });
    // The opening card: the same blocks as the dry file's without the cut, but for the number in the header.
    expect(cards[0].blocks).toEqual(before[0].blocks);
    expect(cards[0].header).toBe(before[0].header.replace("Test Talk 07", "Test Talk 12"));
    const n = made.rows.find((r: any) => r.id === "C6.21").n;
    const lines4 = laughLines(made.laugh);
    expect(cards[1]).toMatchObject({ title: "Vince's laugh made again", counter: `row ${n} of ${made.rows.length}`, blocks: [{ style: "body", text: lines4[0] }, { style: "dim", text: lines4[1] }, { style: "dim", text: `${lines4[2]} ${lines4[3]}` }] });
    expect(cards[1].footer).toContain("audio/trials/laugh/whole/opus/voice/C6.21.ogg, not shipped");
    expect(cards[1].footer).toContain(`row ${n}  |  C6.21`);
    // The row's own card keeps the game's caption for the row: the cut changes the sound, not the script.
    const rowCard = cards.find((c: any) => c.footer.startsWith(`row ${n}  |  C6.21`) && c.title === undefined);
    expect(rowCard.blocks.find((b: any) => b.style === "caption").text).toBe(LINE.get("C6.21")!.spoken);
    expect(() => withLaughCard(stretchesOf(plain, tickHz, fps, (id: string, a: number, b: number) => captionParts(id, a, b)), fps)).toThrow(/not long enough/);
  });

  it("the command: --laugh goes with --again --piece peanut only, and the peanut is not made again without it", async () => {
    const take = join(repo, "package.json"); // any file on disk: these stops come before the take is read
    await expect(run(["--again", "--one-gain", "-1.78", "--take", take, "--laugh", "short"])).rejects.toThrow(/--laugh goes with --again --piece peanut only/);
    await expect(run(["--take", take, "--piece", "peanut", "--laugh", "short"])).rejects.toThrow(/--laugh goes with --again --piece peanut only/);
    await expect(run(["--again", "--one-gain", "-1.78", "--take", take, "--piece", "peanut", "--laugh", "long"])).rejects.toThrow(/--laugh is one of short, whole, not long/);
    await expect(run(["--again", "--one-gain", "-1.78", "--take", take, "--piece", "peanut"])).rejects.toThrow(/Test Talk 11: NOT MADE.*M75.*--laugh short \(Test Talk 11\) or --laugh whole \(Test Talk 12\)/);
  });
});

describe("a dry piece made again under a number given on the command line (--number, the lead's mail of Dec 5, 2026)", () => {
  const pieces = piecesOf(reviewSet, lines, manifest, momentOf);
  const sha = (c: string) => c.repeat(64);
  const rec = (over: any = {}) => ({
    row: "C6.21", says: "call 3's take whole", take: "audio/voice/source/x.wav", takeSha256: sha("a"), start: 4.54, end: 8.67, seconds: 4.13,
    marks: [
      { name: "laugh: one unbroken run", pass: true, value: 1.93, detail: "the longest unbroken run is 1.93 s (at least 0.8 s asked); 3 runs" },
      { name: "laugh: length", pass: false, value: 4.13, detail: "the cut is 4.130 s long (at least 1.2 s and no longer than 4 s asked)" },
    ],
    marksPass: false,
    files: { opus: { file: "audio/trials/laugh9/b-take3-whole/opus/voice/C6.21.ogg", seconds: 4.13, lufs: -17.4, peakDb: -1.1, sha256Whole: sha("c") } },
    ...over,
  });

  it("the numbers written in the tool are 1 to 12 today, and a number given is a whole number above them", () => {
    expect([...new Set<number>(numbersWritten(pieces))].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(numberFault("13", pieces)).toBe("");
    expect(numberFault("14", pieces)).toBe("");
    for (const bad of ["12", "11", "7", "0", "-13", "13.5", "thirteen", "", "100"]) expect(numberFault(bad, pieces), bad).toMatch(/--number is a whole number from 13 to 99, not .*no name is used twice/s);
    // A number written later moves the floor with it.
    expect(numberFault("13", pieces, { ...AGAIN, dry: { peanut: 11, mustache: 13 } })).toMatch(/from 14 to 99/);
  });

  it("with the number alone the piece keeps the rows that ship, and its name carries the number", () => {
    const peanut = pieces.find((p: any) => p.key === "peanut");
    const made = { ...peanut, nn: 13 };
    expect(nameOf(cfg, made)).toBe("VR Poker - Test Talk 13 - The Peanut In Sal's Glass - 1280x720");
    expect(made.rows).toEqual(peanut.rows);
    expect(made.rows.find((r: any) => r.id === "C6.21").file).toBe(shippedPath(manifest, manifest.items["C6.21"].pieces[0]));
  });

  it("a cut's record given by its path: under audio/trials/ only, with a few words on what the cut is", () => {
    const file = "audio/trials/laugh9/b-take3-whole/record.json";
    const laugh = laughGivenOf(file, 14, rec());
    expect(laugh.cuts).toEqual({ given: { nn: 14, dir: "audio/trials/laugh9/b-take3-whole", says: "call 3's take whole" } });
    expect(laugh.id).toBe("C6.21");
    const swap = laughSwapOf("given", rec(), laugh);
    expect(swap).toMatchObject({ key: "given", nn: 14, says: "call 3's take whole", id: "C6.21", record: file, file: "audio/trials/laugh9/b-take3-whole/opus/voice/C6.21.ogg", sha256: sha("c"), seconds: 4.13, cutSeconds: 4.13, marksPass: false });
    expect(laughLines(swap)).toEqual([
      "Row C6.21: call 3's take whole, 4.130 s.",
      "It misses one of the manager's two marks: the cut is 4.130 s long (at least 1.2 s and no longer than 4 s asked).",
      "Not in the game: here for Brandon's ear.",
      "How it sounds is UNKNOWN until he has heard it.",
    ]);
    const made = withLaughOf(pieces.find((p: any) => p.key === "peanut"), swap);
    expect(nameOf(cfg, made)).toBe("VR Poker - Test Talk 14 - The Peanut In Sal's Glass - 1280x720");
    for (const bad of ["public/audio/opus/voice/record.json", "audio/voice/cuts/record.json", "audio/trials/../voice/record.json", "audio/trials/laugh9/b-take3-whole/C6.21.json", "/tmp/x/record.json"]) expect(() => laughGivenOf(bad, 14, rec()), bad).toThrow(/--laugh-record is a record.json under audio\/trials\//);
    expect(() => laughGivenOf(file, 14, rec({ says: undefined }))).toThrow(/`says` is not a few words/);
    expect(() => laughGivenOf(file, 14, rec({ says: "  " }))).toThrow(/`says` is not a few words/);
    // The file the record names must lie in the record's own folder, and never under public/audio.
    expect(() => laughSwapOf("given", rec({ files: { opus: { ...rec().files.opus, file: "audio/trials/laugh/whole/opus/voice/C6.21.ogg" } } }), laugh)).toThrow(/is not a file of audio\/trials\/laugh9\/b-take3-whole\//);
    // The two cuts of M75 keep their words: a swap with no `says` reads LAUGH_SAYS as before.
    expect(laughSwapOf("short", { ...rec(), files: { opus: { ...rec().files.opus, file: "audio/trials/laugh/short/opus/voice/C6.21.ogg" } } }).says).toBeUndefined();
  });

  it("the command: --number goes with --again --piece only, never with --laugh short or whole, and --laugh-record needs it", async () => {
    const take = join(repo, "package.json"); // any file on disk: these stops come before the take is read
    const again = ["--again", "--one-gain", "-1.78", "--take", take];
    await expect(run(["--take", take, "--piece", "peanut", "--number", "13"])).rejects.toThrow(/--number goes with --again --piece KEY only/);
    await expect(run([...again, "--number", "13"])).rejects.toThrow(/--number goes with --again --piece KEY only/);
    await expect(run([...again, "--piece", "peanut", "--number", "13", "--laugh", "short"])).rejects.toThrow(/Give one of the two/);
    await expect(run([...again, "--piece", "peanut", "--laugh-record", "audio/trials/laugh9/b-take3-whole/record.json"])).rejects.toThrow(/--laugh-record goes with --again --piece peanut --number NN only/);
    await expect(run([...again, "--piece", "peanut", "--number", "12"])).rejects.toThrow(/--number is a whole number from 13 to 99, not 12/);
    await expect(run([...again, "--piece", "peanut", "--number", "13", "--laugh-record", "public/audio/record.json"])).rejects.toThrow(/There is no public\/audio\/record.json|--laugh-record is a record.json under audio\/trials\//);
    // Without a number the peanut is still not made again without --laugh (M75): Test Talk 11 is not used twice.
    await expect(run([...again, "--piece", "peanut"])).rejects.toThrow(/Test Talk 11: NOT MADE/);
  });
});
