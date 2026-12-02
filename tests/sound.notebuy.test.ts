// A new take of a named piece on a note from Brandon (kit/addenda/012, section 3.2, M56): the buying path, with no call.
// The pure rules run on ledgers made here. The command runs with `--dry` in a folder of this test's own
// (`--dry-dir`) on a ledger of its own (tests/sound.buypath.ledger.csv, as tests/sound.buypath.test.ts does), so the
// repo's ledger, records and takes are never written and no credential is read.
import { describe, expect, it, beforeAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript module of the pipeline
import { NOTE, NOTE_PIECES, NOTE_VOICE, notePiece, noteWhy, noteGuard, noteMayBuy, noteCharged, noteState, notePlan, unitOf, VOICE_UNIT, isNoteRow } from "../pipeline/sound/lib/note.mjs";
// @ts-expect-error plain JavaScript module of the pipeline
import { planRow, closeRow, readLedger, measuredPrice } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error plain JavaScript module of the pipeline
import { makePlan, keptFileId } from "../pipeline/sound/lib/plan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
type Row = Record<string, string>;
/** One call in a made-up ledger. `charged` null leaves the row open. */
const call = (rows: Row[], id: string, note: string, planned: number, charged: number | null, tail = "kept x.wav; checks passed", kind = "sound"): Row[] => {
  const p = planRow(rows, { time_mt: "Dec 2, 2026, 1:00:00 PM MT", row_id: id, kind, model: "m", seconds_or_characters: "1", planned_credits: String(planned), note });
  return charged === null ? p.rows : closeRow(p.rows, p.index, { charged, accountRemaining: 90000, note: tail });
};
const P1 = unitOf(1);

describe("what may be bought on the note", () => {
  it("names the seven pieces of the addendum, in its order, and nothing else", () => {
    expect(NOTE_PIECES.flatMap((p: { id: string; pieces: number[] }) => p.pieces.map((n) => `${p.id}.${n}`))).toEqual(["cigar.ash.1", "cigar.ash.2", "cigar.ash.3", "watch.button.1", "watch.button.2", "watch.button.3", "peanut.ashtray.1"]);
    expect(notePiece("peanut.ashtray", 2)).toBeNull(); // "Piece 2 stays, byte for byte"
    expect(notePiece("lamp.chain", 1)).toBeNull();
    expect(notePiece("tape.load", 1)).toBeNull();
    expect(notePiece("watch.button", 2)).toEqual({ id: "watch.button", piece: 2, seconds: 0.5, characters: 223 });
  });
  it("the rows' prompts in sound/sounds.json are the addendum's lengths: 265, 223 and 222 characters", () => {
    const sounds = JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; prompt: string }[];
    for (const p of NOTE_PIECES) expect(sounds.find((s) => s.id === p.id)!.prompt.length).toBe(p.characters);
  });
  it("the laugh's string is the script's, and the two rows are in the scene's order", () => {
    const lines = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; v4: string }[];
    // The string is read from the script and held against the buying code's own copy, so a change of the row's
    // direction in script/lines.json that the buying code has not followed fails here. By value it is the string of
    // kit/addenda/013, section 3.5 (M65): a laugh with no word in it, 49 characters as the string before it.
    const script = lines.find((l) => l.id === "C6.21")!.v4;
    expect(NOTE_VOICE.v4).toBe(script);
    expect(script).toBe("[a real laugh, caught off guard, three beats] ...");
    expect(script.length).toBe(49);
    expect(NOTE_VOICE.rows).toEqual(["C6.20", "C6.21"]);
    expect(NOTE_VOICE.keep).toBe("C6.21");
    expect(NOTE_VOICE.model).toBe("eleven_v4");
  });
  it("every ledger note of the road carries the reason word for word, and reads as none of the kit's own takes", () => {
    for (const n of [noteWhy(P1), noteWhy(P1, { remake: "ash: no spike" }), noteWhy(P1, { retry: "HTTP 500" }), noteWhy(VOICE_UNIT)]) {
      expect(n).toContain("Brandon's note, Dec 2, 2026, about 12:30 PM MT");
      expect(n).not.toMatch(/\b(take|piece) \d+ of\b/);
      expect(n).not.toMatch(/^remake of (take|piece)/);
    }
    expect(NOTE.reason).toBe("Brandon's note, Dec 2, 2026, about 12:30 PM MT");
    expect(keptFileId("cigar.ash.piece1.note.wav")).toBe("cigar.ash");
    expect(keptFileId("cigar.ash.piece1.note.remake.wav")).toBe("cigar.ash");
    expect(keptFileId("peanut.note.take1.remake.json")).toBe("peanut.note");
  });
});

describe("one new take, one remake after a failed check, one retry after a failed call, never a third call", () => {
  const ask = (rows: Row[], more = {}) => noteGuard(rows, { id: "cigar.ash", unit: P1, ...more });
  it("an empty ledger: the new take may be bought, and its note is the new take's", () => {
    const g = ask([]);
    expect(g.ok).toBe(true);
    expect(g.note).toBe("on a note, new take for piece 1: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)");
  });
  it("the old take of the piece in the ledger (`piece 1 of 3`) does not stand in the note's way", () => {
    const old = call([], "cigar.ash", "piece 1 of 3; format pcm_48000", 12, 11);
    expect(ask(old).ok).toBe(true);
  });
  it("a take that passed: no second take and no remake", () => {
    const rows = call([], "cigar.ash", noteWhy(P1), 12, 11);
    expect(ask(rows).ok).toBe(false);
    expect(ask(rows).why).toContain("has its one take on the note in the ledger");
    expect(ask(rows, { remake: "to be sure" }).ok).toBe(false);
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("bought");
    // another piece of the row is its own unit
    expect(noteGuard(rows, { id: "cigar.ash", unit: unitOf(2) }).ok).toBe(true);
  });
  it("a take that missed a mark: the one remake with its reason, then nothing more", () => {
    let rows = call([], "cigar.ash", noteWhy(P1), 12, 11, "kept x.wav; check not passed: ash: no spike");
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("remake due");
    expect(ask(rows).ok).toBe(false);
    expect(ask(rows, { remake: true }).ok).toBe(false); // a remake needs its reason
    const g = ask(rows, { remake: "ash: no spike" });
    expect(g.ok).toBe(true);
    expect(g.note).toBe("on a note, remake for piece 1: ash: no spike; Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)");
    rows = call(rows, "cigar.ash", g.note, 12, 11, "kept y.wav; check not passed: ash: no spike");
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("failed");
    expect(ask(rows, { remake: "ash: no spike" }).ok).toBe(false);
    expect(ask(rows, { remake: "ash: no spike" }).why).toContain("Never a third call");
    expect(ask(rows).ok).toBe(false);
    expect(ask(rows, { retry: "again" }).ok).toBe(false);
  });
  it("a remake that passes makes the piece bought", () => {
    let rows = call([], "cigar.ash", noteWhy(P1), 12, 11, "kept x.wav; check not passed: ash: length");
    rows = call(rows, "cigar.ash", noteWhy(P1, { remake: "ash: length" }), 12, 11);
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("bought");
  });
  it("a failed call: one retry with its reason, and no second retry", () => {
    let rows = call([], "cigar.ash", noteWhy(P1), 12, 0, "failed call: HTTP 500, server error; charged by the API's header");
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("retry due");
    expect(ask(rows).ok).toBe(false);
    expect(ask(rows).why).toContain("--retry");
    expect(ask(rows, { retry: true }).ok).toBe(false);
    const g = ask(rows, { retry: "HTTP 500, understood: the service was down" });
    expect(g.ok).toBe(true);
    rows = call(rows, "cigar.ash", g.note, 12, 0, "failed call: HTTP 500, server error; charged by the API's header");
    expect(noteState(rows, "cigar.ash", "sound", P1).state).toBe("failed");
    expect(ask(rows, { retry: "again" }).ok).toBe(false);
    expect(ask(rows).ok).toBe(false);
  });
  it("with no failed call there is nothing to retry", () => {
    expect(ask([], { retry: "why not" }).ok).toBe(false);
  });
  it("the laugh is a unit of its own kind", () => {
    const g = noteGuard([], { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT });
    expect(g.ok).toBe(true);
    expect(g.note).toBe("on a note, new take for rows C6.20 and C6.21: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)");
    const rows = call([], NOTE_VOICE.stem, g.note, 60, 59, "kept peanut.note.take1.wav; checks passed", "voice");
    expect(noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT }).ok).toBe(false);
  });
});

describe("the hard stop at the ceiling of 275 credits charged", () => {
  it("counts what the addendum's rows were charged, and nothing of any other row", () => {
    let rows = call([], "lamp.chain", "take 1 of 1", 200, 200);
    rows = call(rows, "cigar.ash", "piece 1 of 3", 12, 11);
    rows = call(rows, "cigar.ash", noteWhy(P1), 12, 11);
    rows = call(rows, "watch.button", noteWhy(unitOf(2)), 6, 6, "kept x.wav; check not passed: watch: length");
    rows = call(rows, "watch.button", noteWhy(unitOf(2), { remake: "watch: length" }), 6, 6);
    rows = call(rows, NOTE_VOICE.stem, noteWhy(VOICE_UNIT), 60, 59, "kept peanut.note.take1.wav; checks passed", "voice");
    expect(noteCharged(rows)).toBe(11 + 6 + 6 + 59);
    expect(rows.filter(isNoteRow).length).toBe(4);
  });
  it("a call that would take the sum to 275 is made; one that would pass it is refused", () => {
    const rows = call([], "cigar.ash", noteWhy(P1), 263, 263);
    expect(noteMayBuy(rows, 12)).toMatchObject({ ok: true, charged: 263, sum: 275 });
    const no = noteMayBuy(rows, 13);
    expect(no.ok).toBe(false);
    expect(no.why).toContain("263 credits charged so far");
    expect(no.why).toContain("would pass its ceiling of 275");
  });
  it("a row planned and never closed counts at its planned credits", () => {
    const rows = call([], "cigar.ash", noteWhy(P1), 270, null);
    expect(noteCharged(rows)).toBe(270);
    expect(noteMayBuy(rows, 6).ok).toBe(false);
  });
  it("the ceiling is the addendum's", () => {
    expect(NOTE.ceiling).toBe(275);
  });
});

describe("the plan on paper, on this test's own ledger", () => {
  const ledger = readLedger(join(root, "tests/sound.buypath.ledger.csv"));
  const prices = { sound: measuredPrice(ledger, "sound"), voice: measuredPrice(ledger, "voice") };
  it("eight calls in the addendum's order; the sum is under 150 and, every call made twice, under 275", () => {
    const lines = JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")) as { id: string; v4: string }[];
    const characters = NOTE_VOICE.rows.reduce((t: number, id: string) => t + lines.find((l) => l.id === id)!.v4.length, 0);
    expect(characters).toBe(135);
    const plan = notePlan(ledger, prices, characters);
    expect(plan.calls.map((c: { id: string; unit: string }) => `${c.id} ${c.unit}`)).toEqual(["cigar.ash piece 1", "cigar.ash piece 2", "cigar.ash piece 3", "watch.button piece 1", "watch.button piece 2", "watch.button piece 3", "peanut.ashtray piece 1", "peanut.note rows C6.20 and C6.21"]);
    expect(plan.calls.map((c: { amount: number }) => c.amount)).toEqual([1, 1, 1, 0.5, 0.5, 0.5, 1, 135]);
    expect(plan.calls.every((c: { state: string }) => c.state === "waiting")).toBe(true);
    expect(plan.sum).toBeLessThanOrEqual(150);
    expect(plan.sum * 2).toBeLessThanOrEqual(275);
    expect(plan.charged).toBe(0);
  });
});

describe("the command, as a dry run that makes no call", () => {
  const dry = join(root, "out/work/sound/notebuy");
  const rate = 48000;
  /** Raw 16-bit sound, as the service sends it: a made-up signal of `seconds`. */
  const pcm = (name: string, seconds: number, at: (i: number) => number) => {
    const n = Math.round(seconds * rate);
    const b = Buffer.alloc(n * 2);
    for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, at(i))) * 32767), i * 2);
    const file = join(dry, name);
    writeFileSync(file, b);
    return file;
  };
  let seed = 7;
  const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
  let before = 0;
  /** An even hiss from 0.1 s to 0.65 s of a second. */
  const hissAt = (i: number) => {
    const v = noise();
    const x = i > 0.1 * rate && i < 0.65 * rate ? 0.12 * (v - before) * 0.5 : 0;
    before = v;
    return x;
  };
  /** Two low knocks 0.3 s apart. */
  const knockAt = (i: number) => [0.1, 0.4].reduce((t, at) => (i >= at * rate ? t + 0.8 * Math.sin((2 * Math.PI * 150 * (i - at * rate)) / rate) * Math.exp(-(i - at * rate) / (0.005 * rate)) : t), 0);
  const buy = (args: string[], answer: string) => {
    const r = spawnSync("node", ["pipeline/sound/sound.mjs", "buy", ...args, "--dry", answer, "--dry-dir", dry], { cwd: root, encoding: "utf8", timeout: 120000 });
    return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
  };
  const ledgerLines = () => readFileSync(join(dry, "audio/LEDGER.csv"), "utf8").trim().split("\n");
  const repoFiles = ["audio/LEDGER.csv", "audio/records/cigar.ash.md", "audio/sfx/source/cigar.ash.piece1.wav", "public/audio/manifest.json"];
  let repoBefore = "";
  let hiss = "";
  let knock = "";
  let rowsBefore = 0;

  beforeAll(() => {
    rmSync(dry, { recursive: true, force: true });
    mkdirSync(join(dry, "audio"), { recursive: true });
    copyFileSync(join(root, "tests/sound.buypath.ledger.csv"), join(dry, "audio/LEDGER.csv"));
    copyFileSync(join(root, "audio/FORMAT.json"), join(dry, "audio/FORMAT.json"));
    hiss = pcm("hiss.pcm", 1, hissAt);
    knock = pcm("knock.pcm", 1, knockAt);
    rowsBefore = ledgerLines().length;
    repoBefore = repoFiles.map((f) => sha(join(root, f))).join(" ");
  });

  it("a piece Brandon did not name is refused, and nothing is written", () => {
    for (const args of [["--id", "lamp.chain", "--piece", "1", "--note"], ["--id", "peanut.ashtray", "--piece", "2", "--note"], ["--id", "tape.load", "--note"], ["--id", "cigar.ash", "--note"]]) {
      const r = buy(args, hiss);
      expect(r.code).toBe(7);
      expect(r.err).toContain("is not a piece Brandon named");
      expect(r.err).toContain("Nothing was bought");
    }
    expect(ledgerLines().length).toBe(rowsBefore);
  });

  it("a take that misses the marks: exit 3, the ledger says which, and only the one remake is let through", () => {
    const r = buy(["--id", "cigar.ash", "--piece", "1", "--note"], knock);
    expect(r.code).toBe(3);
    expect(r.out).toContain("MARK MISS: ash: energy under 500 Hz");
    expect(r.out).toContain("MARK MISS: ash: no spike");
    const last = ledgerLines().pop()!;
    expect(last).toContain("on a note, new take for piece 1: Brandon's note, Dec 2, 2026, about 12:30 PM MT (kit/addenda/012, M56)");
    expect(last).toContain("kept cigar.ash.piece1.note.wav");
    expect(last).toMatch(/check not passed: .*ash: no spike/);
    // the same call again is refused
    const again = buy(["--id", "cigar.ash", "--piece", "1", "--note"], hiss);
    expect(again.code).toBe(7);
    expect(again.err).toContain("has its one take on the note in the ledger");
    // the remake, with the same words
    const remake = buy(["--id", "cigar.ash", "--piece", "1", "--note", "--remake", "ash: energy under 500 Hz + ash: no spike"], hiss);
    expect(remake.code).toBe(0);
    expect(remake.out).toContain("MARK PASS: ash: no spike");
    expect(existsSync(join(dry, "audio/sfx/source/cigar.ash.piece1.note.remake.wav"))).toBe(true);
    expect(ledgerLines().pop()!).toContain("on a note, remake for piece 1: ash: energy under 500 Hz + ash: no spike; Brandon's note, Dec 2, 2026, about 12:30 PM MT");
    // never a third call
    const third = buy(["--id", "cigar.ash", "--piece", "1", "--note", "--remake", "once more"], hiss);
    expect(third.code).toBe(7);
    expect(third.err).toContain("Never a third call");
    expect(ledgerLines().length).toBe(rowsBefore + 2);
  });

  it("a take that passes: exit 0; the prompt sent is the row's own as written; planned by the ledger's price; the record holds the marks and the take's own level", () => {
    const r = buy(["--id", "cigar.ash", "--piece", "2", "--note"], hiss);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Addendum 012: \d+ credits charged so far \+ 12 planned = \d+ of its ceiling of 275/);
    const record = readFileSync(join(dry, "audio/records/cigar.ash.md"), "utf8");
    const prompt = (JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8")).sounds as { id: string; prompt: string }[]).find((s) => s.id === "cigar.ash")!.prompt;
    expect(record).toContain(`- Prompt as sent: "${prompt}"`);
    expect(record).not.toContain("One time only");
    expect(record).toContain("sent as written: 265 characters");
    expect(record).toContain("duration_seconds 1, prompt_influence 0.6");
    expect(record).toContain("The take's own level before any levelling: loudest sample");
    expect(record).toContain("PASS: ash: no spike");
    expect(record).toContain("DRY RUN: no call was made");
  });

  it("the watch's piece is asked for 0.5 s and planned at 6", () => {
    // A tick of 8 ms with a faint ring of 70 ms after it, 30 dB lower: the kit's smallest piece is 0.05 s over the
    // silence line (40 dB under the peak; kit/addenda/007, M14), and the manager's mark allows 25 ms within 20 dB of the peak.
    const tick = pcm("tick.pcm", 0.5, (i) => (i > 0.1 * rate && i < 0.108 * rate ? 0.3 : i >= 0.108 * rate && i < 0.178 * rate ? 0.0095 : 0) * Math.sin((2 * Math.PI * 6000 * i) / rate));
    const r = buy(["--id", "watch.button", "--piece", "1", "--note"], tick);
    expect(r.out).toContain("Planned 6 credits for watch.button");
    expect(r.out).toContain("MARK PASS: watch: a tick, not a click");
    expect(r.code).toBe(0);
  });

  it("the order's plan reads the same with the note's rows in the ledger, and the repo's own files were never written", () => {
    const read = (f: string) => JSON.parse(readFileSync(join(root, f), "utf8"));
    const data = { config: read("config/showcase.json"), sounds: read("sound/sounds.json").sounds, pieces: read(read("config/showcase.json").talk.reviewSet).pieces ?? [], lines: read("script/lines.json") };
    const stateOf = (ledger: Row[]) => JSON.stringify(makePlan({ ...data, ledger }).rows.flatMap((r: { units: { id: string; take: number; state: string }[] }) => r.units.map((u) => [u.id, u.take, u.state])));
    const own = readLedger(join(root, "tests/sound.buypath.ledger.csv"));
    expect(stateOf(readLedger(join(dry, "audio/LEDGER.csv")))).toBe(stateOf(own));
    expect(repoFiles.map((f) => sha(join(root, f))).join(" ")).toBe(repoBefore);
  });
});

describe("the laugh's call of two rows (scene --piece peanut --note), refusals that make no call", () => {
  const dryDir = join(root, "out/work/sound/notebuy-voice");
  const run = (...a: string[]) => {
    const r = spawnSync("node", ["pipeline/sound/sound.mjs", "scene", ...a, "--dry", join(dryDir, "no-answer.json"), "--dry-dir", dryDir], { cwd: root, encoding: "utf8", timeout: 60000 });
    return { status: r.status, err: String(r.stderr) };
  };
  it("only the piece of the laugh is open on the note, as two rows, never one line of it and never a second cut", () => {
    for (const a of [["--piece", "debt", "--note"], ["--piece", NOTE_VOICE.piece, "--note", "--line", NOTE_VOICE.keep], ["--piece", NOTE_VOICE.piece, "--note", "--recut", "x"]]) {
      const r = run(...a);
      expect(r.status, a.join(" ")).toBe(7);
      expect(r.err).toContain(`scene --piece ${NOTE_VOICE.piece} --note, the ${VOICE_UNIT}`);
      expect(r.err).toContain("Nothing was bought.");
    }
    expect(existsSync(join(dryDir, "audio/LEDGER.csv"))).toBe(false);
  });
  it("the voice unit has one new take, one remake after a missed check or mark, and never a third call", () => {
    let rows: Row[] = [];
    expect(noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT }).ok).toBe(true);
    rows = call(rows, NOTE_VOICE.stem, noteWhy(VOICE_UNIT), 60, 60, "kept peanut.note.take1.wav; check not passed: mark, laugh: one unbroken run", "voice");
    expect(noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT }).ok).toBe(false);
    const again = noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT, remake: "mark, laugh: one unbroken run" });
    expect(again.ok).toBe(true);
    rows = call(rows, NOTE_VOICE.stem, again.note, 60, 60, "kept peanut.note.take1.remake.wav; check not passed: mark, laugh: one unbroken run", "voice");
    expect(noteGuard(rows, { id: NOTE_VOICE.stem, kind: "voice", unit: VOICE_UNIT, remake: "again" }).ok).toBe(false);
    expect(noteCharged(rows)).toBe(120);
  });
});
