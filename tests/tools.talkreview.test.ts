// The test talking (kit/11-TALK.md, section 8): which rows are in each piece, in which order, how far apart,
// under which name, and that a piece with a row that does not ship is not made. Nothing here sleeps, reads the
// time or asks the network; no video is made.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript helper command
import { OWN, piecesOf, nameOf, scheduleOf, stretchesOf, cardsOf, soundOf, levelWords, shippedPath, voiceRowsOf, takeFault } from "../tools/talkreview.mjs";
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
    expect(s.rows[1].startTick).toBe(s.rows[0].startTick + Math.round(4 * hz * TUNING.underLineAt));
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

  it("the piece the take is held against is the review set's hand, 23 rows", () => {
    expect(OWN.inRoomKey).toBe("hand");
    expect(reviewSet.pieces.find((p: any) => p.key === OWN.inRoomKey).ids.length).toBe(23);
  });
});
