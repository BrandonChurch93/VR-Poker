// The head of a voice row's cut, trimmed (pipeline/sound/lib/headtrim.mjs; pipeline/sound/headtrim.mjs).
// The lead's mails B2689 (3), Dec 7, 2026, 11:23 AM MT ("a click is trimmed, a breath stays") and B2699 (1),
// 11:32 AM MT ("If the script writes a sound before the first word ... the bursts are the performance and stay;
// nothing is trimmed. If it writes none, trim as you plan: test first, its own commit after group 3's, the untrimmed
// cut kept in source, word times moved by the same length."). What the trimmed sound is, by ear: UNKNOWN.
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { HEAD_TRIM, headTrimRow, headTrimSeconds, moveCut } from "../pipeline/sound/lib/headtrim.mjs";
// @ts-expect-error a plain module with no types
import { timeCuts } from "../pipeline/sound/timing.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const samples = (wav: string) => {
  const raw = spawnSync("ffmpeg", ["-v", "error", "-i", wav, "-f", "s16le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 }).stdout;
  return new Int16Array(raw.buffer, raw.byteOffset, raw.length >> 1);
};
type Word = { w: string; start: number; end: number };
type Char = { c: string; start: number; end: number };
type Cut = { id: string; seconds: number; scene: { file: string; start: number; end: number }; wordTimes: Word[]; characters: Char[]; charactersAsCame?: Char[]; timing: { passed: boolean; cut: string; sound: { from: number; to: number }; firstWordAfterSound: number; movedBy?: { start: { timing: number; tool: number }; end: { timing: number; tool: number } }; headTrim?: { seconds: number; rule: string; untrimmed: { wav: string; json: string; sha16: string }; before: { from: number; to: number; peakDbUnderFilePeak: number }; note: string } } };

describe("the head of a voice row's cut, trimmed by the lead's word (B2689 (3), B2699 (1))", () => {
  // A tone of `level` from `from` to `to` seconds, silence elsewhere, 48 kHz.
  const rate = 48000;
  const make = (seconds: number, loud: [number, number, number][]) => {
    const s = new Int16Array(Math.round(seconds * rate));
    for (const [from, to, level] of loud) for (let i = Math.round(from * rate); i < Math.round(to * rate); i++) s[i] = Math.round(level * 32767 * Math.sin((2 * Math.PI * 440 * i) / rate));
    return s;
  };

  it("the table names C11.13 alone, by the lead's mails, and only a row whose script writes no sound before its first word", () => {
    expect(Object.keys(HEAD_TRIM.rows)).toEqual(["C11.13"]);
    expect(HEAD_TRIM.rule).toContain("B2689 (3)");
    expect(HEAD_TRIM.rule).toContain("B2699 (1)");
    expect(headTrimRow("C11.13").sha16).toBe("c8b29700755d46ad");
    expect(headTrimRow("C11.14")).toBeNull();
    const lines = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; sound_lead?: string; v4?: string }[];
    for (const id of Object.keys(HEAD_TRIM.rows)) {
      const line = lines.find((l) => l.id === id)!;
      expect(line.sound_lead, id).toBe("");
    }
  });

  it("the cut starts the cut's own lead before the first word, inside the silence: a sound, a silence, the word", () => {
    // bursts 0.05 to 0.28 s, silence, the word from 0.47 s
    const s = make(2, [[0.05, 0.28, 0.6], [0.47, 1.8, 0.8]]);
    const t = headTrimSeconds(s, rate, [{ w: "Okay,", start: 0.47, end: 0.82 }]);
    expect(t.ok).toBe(true);
    expect(t.seconds).toBeCloseTo(0.47 - HEAD_TRIM.leadSeconds, 6);
    expect(t.before.from).toBeCloseTo(0.05, 2);
    expect(t.before.to).toBeCloseTo(0.28, 2);
  });

  it("nothing is trimmed where no sound stands before the word, or where the stretch before the word is not silent", () => {
    const none = headTrimSeconds(make(2, [[0.47, 1.8, 0.8]]), rate, [{ w: "Okay,", start: 0.47, end: 0.82 }]);
    expect(none.ok).toBe(false);
    expect(none.why).toContain("no sound before");
    const loud = headTrimSeconds(make(2, [[0.05, 0.46, 0.6], [0.47, 1.8, 0.8]]), rate, [{ w: "Okay,", start: 0.47, end: 0.82 }]);
    expect(loud.ok).toBe(false);
    expect(loud.why).toContain("not silent");
    const early = headTrimSeconds(make(2, [[0.0, 1.8, 0.8]]), rate, [{ w: "Okay,", start: 0.02, end: 0.4 }]);
    expect(early.ok).toBe(false);
    expect(headTrimSeconds(make(2, [[0.05, 0.28, 0.6]]), rate, []).ok).toBe(false);
  });

  it("every time of the cut's record is moved by the trim's length, and no time is moved under 0", () => {
    const cut: Cut = {
      id: "X", seconds: 4.08, scene: { file: "take.wav", start: 0.04, end: 4.12 },
      wordTimes: [{ w: "Okay,", start: 0.47, end: 0.82 }, { w: "me!", start: 3.62, end: 3.86 }],
      characters: [{ c: " ", start: 0.47, end: 0.47 }, { c: "O", start: 0.47, end: 0.558 }],
      charactersAsCame: [{ c: " ", start: 0.2, end: 0.52 }, { c: "O", start: 0.52, end: 0.62 }],
      timing: { passed: true, cut: "aaaa", sound: { from: 0.03, to: 3.96 }, firstWordAfterSound: 0.44, movedBy: { start: { timing: 3.16, tool: 3 }, end: { timing: 1.56, tool: 1.24 } } },
    };
    const m = moveCut(cut, 0.44, { sound: { from: 0.03, to: 3.52 }, sha16: "bbbb", untrimmed: { wav: "u.wav", json: "u.json", sha16: "aaaa" }, before: { from: 0.04, to: 0.29, peakDbUnderFilePeak: 1 } }) as Cut;
    expect(m.wordTimes).toEqual([{ w: "Okay,", start: 0.03, end: 0.38 }, { w: "me!", start: 3.18, end: 3.42 }]);
    expect(m.characters).toEqual([{ c: " ", start: 0.03, end: 0.03 }, { c: "O", start: 0.03, end: 0.118 }]);
    expect(m.charactersAsCame).toEqual([{ c: " ", start: 0, end: 0.08 }, { c: "O", start: 0.08, end: 0.18 }]);
    expect(m.seconds).toBe(3.64);
    expect(m.scene).toEqual({ file: "take.wav", start: 0.48, end: 4.12 });
    expect(m.timing.sound).toEqual({ from: 0.03, to: 3.52 });
    expect(m.timing.cut).toBe("bbbb");
    expect(m.timing.firstWordAfterSound).toBe(0);
    expect(m.timing.movedBy).toEqual({ start: { timing: 2.72, tool: 2.56 }, end: { timing: 1.12, tool: 0.8 } });
    expect(m.timing.headTrim!.seconds).toBe(0.44);
    expect(m.timing.headTrim!.rule).toBe(HEAD_TRIM.rule);
    expect(m.timing.headTrim!.untrimmed).toEqual({ wav: "u.wav", json: "u.json", sha16: "aaaa" });
    // the record moved is not the record handed in
    expect(cut.wordTimes[0].start).toBe(0.47);
    // a record with a time this tool does not move is refused, not shipped half moved
    expect(() => moveCut({ ...cut, timing: { ...cut.timing, soundOutsideWords: { after: { start: 3, end: 4 } } } }, 0.44, { sound: { from: 0, to: 1 }, sha16: "b", untrimmed: { wav: "", json: "", sha16: "" }, before: { from: 0, to: 0, peakDbUnderFilePeak: 0 } })).toThrow(/soundOutsideWords/);
  });

  describe("what the repo ships now", () => {
    for (const [id, row] of Object.entries(HEAD_TRIM.rows as Record<string, { untrimmed: string; sha16: string }>)) {
      const uWav = join(root, `${row.untrimmed}.wav`);
      const uJson = join(root, `${row.untrimmed}.json`);
      const tWav = join(root, `audio/voice/cuts/${id}.wav`);
      const tJson = join(root, `audio/voice/cuts/${id}.json`);
      // The lead's B4117 (6), Dec 8, 2026: on a tree that leaves audio/**/*.wav out to save room each row here fails
      // by name, with the missing wav's path, before it reads a sample.
      const needWavs = () => {
        const gone = [uWav, tWav].filter((f) => !existsSync(f)).map((f) => relative(root, f));
        if (gone.length) throw new Error(`the row ${id}: this tree holds no ${gone.join(" and no ")} (the file is not on the disk); the row reads the untrimmed cut and the shipped cut sample for sample and cannot be read on a tree without them`);
      };

      it(`${id}: the untrimmed cut is kept in source, the bytes the table names; the shipped cut is that cut from the trim on, sample for sample after its fade`, () => {
        needWavs();
        expect(existsSync(uWav)).toBe(true);
        expect(existsSync(uJson)).toBe(true);
        expect(sha(uWav).slice(0, 16)).toBe(row.sha16);
        const cut = JSON.parse(readFileSync(tJson, "utf8")) as Cut;
        const trim = cut.timing.headTrim!;
        expect(trim).toBeDefined();
        expect(trim.untrimmed.sha16).toBe(row.sha16);
        expect(cut.timing.cut).toBe(sha(tWav).slice(0, 16));
        const u = samples(uWav);
        const t = samples(tWav);
        const off = Math.round(trim.seconds * 48000);
        expect(Math.abs(t.length - (u.length - off))).toBeLessThanOrEqual(1);
        const fade = Math.round(HEAD_TRIM.fadeSeconds * 48000);
        let differ = 0;
        for (let i = fade; i < t.length && i + off < u.length; i++) if (t[i] !== u[i + off]) differ++;
        expect(differ).toBe(0);
        // The tool's own measure names the same trim on the kept cut.
        const uCut = JSON.parse(readFileSync(uJson, "utf8")) as Cut;
        const again = headTrimSeconds(u, 48000, uCut.wordTimes);
        expect(again.ok).toBe(true);
        expect(again.seconds).toBe(trim.seconds);
      });

      it(`${id}: every word is where it stood less the trim's length; the file is silent before its first word; the game's list holds the same times`, () => {
        needWavs();
        const cut = JSON.parse(readFileSync(tJson, "utf8")) as Cut;
        const uCut = JSON.parse(readFileSync(uJson, "utf8")) as Cut;
        const s = cut.timing.headTrim!.seconds;
        const r3 = (x: number) => Math.round(x * 1000) / 1000;
        expect(cut.wordTimes).toEqual(uCut.wordTimes.map((w) => ({ w: w.w, start: r3(Math.max(0, w.start - s)), end: r3(Math.max(0, w.end - s)) })));
        expect(cut.seconds).toBe(r3(uCut.seconds - s));
        expect(cut.timing.passed).toBe(true);
        // MEASURED on the shipped cut: its first sounding slice is no earlier than the cut's lead before the first word.
        expect(cut.timing.sound.from).toBeGreaterThanOrEqual(r3(cut.wordTimes[0].start - HEAD_TRIM.leadSeconds - 0.01));
        // timeCuts gives the same record again and writes nothing new
        const [row2] = timeCuts({ ids: [id], write: false, run: false }) as { verdict: { wordTimes: Word[]; passed: boolean }; sound: { from: number; to: number } }[];
        expect(row2.verdict.passed).toBe(true);
        expect(row2.verdict.wordTimes).toEqual(cut.wordTimes);
        expect(row2.sound.from).toBe(cut.timing.sound.from);
        expect(row2.sound.to).toBe(cut.timing.sound.to);
        const item = (JSON.parse(readFileSync(join(root, "public/audio/manifest.json"), "utf8")) as { items: Record<string, { pieces: { seconds: number }[]; timing: { passed: boolean; words: Word[]; sound: { from: number; to: number } } }> }).items[id];
        expect(item.timing.passed).toBe(true);
        expect(item.timing.words).toEqual(cut.wordTimes);
        expect(item.timing.sound).toEqual(cut.timing.sound);
        expect(item.pieces.map((p) => p.seconds)).toEqual([cut.seconds]);
      });
    }
  });
  // The lead's mail B2728 (1), Dec 7, 2026, 12:08 PM MT: "The untrimmed folder and the timing rule stay where they
  // are. Add one row: nothing under audio/voice/source/untrimmed/ is in the built page's folder." The built page is
  // vite's `publicDir` copied whole beside the bundle (vite.config.ts: publicDir "public", outDir "dist").
  it("nothing under audio/voice/source/untrimmed/ is in the built page's folder (B2728 (1))", () => {
    const walk = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])) : []);
    const config = readFileSync(join(root, "vite.config.ts"), "utf8");
    expect(config).toMatch(/publicDir: "public"/);
    expect(config).toMatch(/outDir: "dist"/);
    const kept = walk(join(root, "audio/voice/source/untrimmed"));
    // B4117 (6): a kept file that is not on this disk is named, with its path, before the count is read.
    const notKept = Object.values(HEAD_TRIM.rows as Record<string, { untrimmed: string }>).flatMap((row) => [`${row.untrimmed}.wav`, `${row.untrimmed}.json`]).filter((f) => !existsSync(join(root, f)));
    expect(notKept, `kept untrimmed files that the table names and this tree does not hold (the file is not on the disk): ${notKept.join(", ") || "none"}; the row reads each kept file's bytes and cannot be read on a tree without them`).toEqual([]);
    expect(kept.length).toBe(Object.keys(HEAD_TRIM.rows).length * 2);
    const keptBy = new Map(kept.map((f) => [sha(f), f]));
    const sizes = new Set(kept.map((f) => statSync(f).size));
    for (const folder of ["public", "dist"]) {
      const files = walk(join(root, folder));
      // no file of the page is named for the folder, and none has the bytes of a kept untrimmed file
      expect(files.filter((f) => /untrimmed/i.test(f))).toEqual([]);
      expect(files.filter((f) => sizes.has(statSync(f).size) && keptBy.has(sha(f)))).toEqual([]);
    }
    // the list the page reads names no file of the folder; a trimmed row's piece is its trimmed cut
    const list = readFileSync(join(root, "public/audio/manifest.json"), "utf8");
    expect(list).not.toMatch(/untrimmed/i);
    for (const id of Object.keys(HEAD_TRIM.rows)) {
      const item = (JSON.parse(list) as { items: Record<string, { pieces: { source: string }[] }> }).items[id];
      expect(item.pieces.map((p) => p.source)).toEqual([`audio/voice/cuts/levelled/${id}.wav`]);
    }
    // and no code of the page names the folder
    const named = spawnSync("git", ["--no-pager", "grep", "-l", "-i", "untrimmed", "--", "src", "index.html"], { cwd: root, encoding: "utf8" }).stdout.trim();
    expect(named).toBe("");
  });
});
