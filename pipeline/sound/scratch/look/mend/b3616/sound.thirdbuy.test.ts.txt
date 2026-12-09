// The third buy of a row of kind `one` on the lead's word (the lead's B3601 (2) and B3616 (3), Dec 8, 2026):
// "my word of B3601 (2) is the third buy under M48. One take, 3 s, up to 150 credits, on these terms: the call
// differs from takes 1 and 2 in a way you name before it (both takes and both remakes left holes of 1.27 to
// 2.07 s, so the same call a third time is not bought); the hole is measured before anything ships; a take with a
// hole does not ship, the row stays NOT MET by name, and there is no fourth buy."
//
// The pure rules run on the live ledger as it stood before that buy, and on rows made here. The command runs with
// `--dry` in a folder of this test's own (`--dry-dir`), on answers made here, so nothing is bought, no credential
// is read and no file of the repo is written. Nobody in the build can hear: nothing here says how a take sounds.
import { describe, expect, it, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain JavaScript module of the pipeline
import { THIRD_ON_THE_LEADS_WORD, thirdBuyGuard, isThirdNote } from "../pipeline/sound/lib/thirdword.mjs";
// @ts-expect-error plain JavaScript module of the pipeline
import { readLedger, toCsv } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error plain JavaScript module of the pipeline
import { unitState } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error plain JavaScript module of the pipeline
import { keptTake } from "../pipeline/sound/lib/ship.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
type Row = Record<string, string>;
const ID = "rocket.launch";
const list = JSON.parse(readFileSync(join(root, "sound/sounds.json"), "utf8"));
const soundRow = (id: string) => (list.sounds ?? list.rows ?? list).find((s: { id: string }) => s.id === id);
/** The live ledger as it stood before the row's third buy: every row ahead of the first third row of the id. */
const before = (): Row[] => {
  const all: Row[] = readLedger(join(root, "audio/LEDGER.csv"));
  const at = all.findIndex((r) => r.row_id === ID && isThirdNote(r.note));
  return at < 0 ? all : all.slice(0, at);
};
/** One closed row of a third buy, made here. */
const third = (rows: Row[], tail: string, charged = "33"): Row[] => [...rows, { time_mt: "Dec 8, 2026, 6:00:00 AM MT", row_id: ID, kind: "sound", model: "eleven_text_to_sound_v3", seconds_or_characters: "3", planned_credits: "34", credits_charged: charged, running_total: "0", account_remaining: "0", note: `third take of the row: made here; ${tail}` }];
const REMAKE_ADDED = "Every sound named here is heard, each closely after the one before, with no long silence between them.";

const scratch = mkdtempSync(join(tmpdir(), "vr-poker-thirdbuy-"));
afterAll(() => {
  rmSync(scratch, { recursive: true, force: true });
});

describe("the third buy of rocket.launch on the lead's word: what it may send (B3601 (2), B3616 (3))", () => {
  const entry = THIRD_ON_THE_LEADS_WORD[ID];
  const row = soundRow(ID);

  it("one row is named, and no other: one take of 3 s of a row of kind one, at 150 credits at the most", () => {
    expect(Object.keys(THIRD_ON_THE_LEADS_WORD)).toEqual([ID]);
    expect(row.kind).toBe("one");
    expect(row.seconds).toBe(3);
    expect(entry.take).toBe(1);
    expect(entry.maxCredits).toBe(150);
  });

  it("the call differs from the takes and from their remakes in its words; the list's own row is not edited", () => {
    expect(entry.prompt).not.toBe(row.prompt);
    expect(entry.prompt).not.toBe(`${row.prompt} ${REMAKE_ADDED}`);
    expect(entry.prompt).not.toContain(REMAKE_ADDED);
    expect(entry.prompt.length).toBe(entry.characters);
    // the first buys list three sounds apart; the third names one lasting sound from the start to the pop
    expect(row.prompt).toContain("fuse hiss, a thin rising whistle, then one sharp pop");
    expect(entry.prompt).not.toContain("fuse hiss, a thin rising whistle, then one sharp pop");
    expect(entry.prompt).toContain("without a break");
    // the row's tail sentence stands as the list has it
    const tail = row.prompt.slice(row.prompt.indexOf("Close-up Foley recording"));
    expect(tail.length).toBeGreaterThan(40);
    expect(entry.prompt.endsWith(tail)).toBe(true);
    // every sound of the row's `sounds_like` is named; nothing of its `must_not` is
    expect(row.sounds_like).toBe("a bottle rocket: fuse, a thin rising whistle, a sharp pop");
    for (const word of ["bottle rocket", "fuse", "thin whistle", "rises in pitch", "sharp small pop"]) expect(entry.prompt).toContain(word);
    for (const word of ["missile", "boom"]) expect(entry.prompt.toLowerCase()).not.toContain(word);
  });
});

describe("the guard of the third buy, from the ledger alone", () => {
  const row = soundRow(ID);

  it("before the buy the row's two takes and their two remakes all failed, and the guard is open once", () => {
    const rows = before();
    for (const take of [1, 2]) expect(unitState(rows, ID, "sound", take, 1).state).toBe("failed");
    const g = thirdBuyGuard(rows, row, 34, "one lasting sound from the start to the pop");
    expect(g.ok).toBe(true);
    expect(g.take).toBe(1);
    expect(isThirdNote(g.note)).toBe(true);
    expect(g.note).toContain("B3616 (3)");
    // the note names no take by its number: the plan reads "take N of" as a row of that take
    expect(g.note).not.toMatch(/\b(take|piece) \d+ of\b/);
    expect(g.note).not.toMatch(/^remake of/);
  });

  it("closed: a row the lead did not name; a call over 150 credits; a reason that reads as another call's note", () => {
    const rows = before();
    const other = thirdBuyGuard(rows, soundRow("tape.load"), 34, "why");
    expect(other.ok).toBe(false);
    expect(other.why).toContain("is not a row the lead gave a third buy");
    const dear = thirdBuyGuard(rows, row, 151, "why");
    expect(dear.ok).toBe(false);
    expect(dear.why).toContain("150");
    for (const why of ["take 1 of 2 again", "remake of the row", "failed call: x", "checks passed"]) expect(thirdBuyGuard(rows, row, 34, why).ok).toBe(false);
    expect(thirdBuyGuard(rows, row, 34, "").ok).toBe(false);
  });

  it("closed for good once a third take is in the ledger, passed or not: there is no fourth buy", () => {
    for (const tail of ["kept rocket.launch.take1.third.wav; checks passed", "kept rocket.launch.take1.third.wav; check not passed: one sound, no hole"]) {
      const g = thirdBuyGuard(third(before(), tail), row, 34, "why");
      expect(g.ok).toBe(false);
      expect(g.why).toContain("no fourth buy");
    }
    // a row opened and never closed (a call cut off) closes it too
    expect(thirdBuyGuard(third(before(), "format pcm_48000", ""), row, 34, "why").ok).toBe(false);
  });

  it("the plan reads the third take with the row's first take: a pass makes the take bought, a miss leaves it failed", () => {
    const passed = third(before(), "kept rocket.launch.take1.third.wav; checks passed");
    expect(unitState(passed, ID, "sound", 1, 1).state).toBe("bought");
    expect(unitState(passed, ID, "sound", 2, 1).state).toBe("failed");
    const missed = third(before(), "kept rocket.launch.take1.third.wav; check not passed: one sound, no hole");
    const s = unitState(missed, ID, "sound", 1, 1);
    expect(s.state).toBe("failed");
    expect(s.why).toBe("the take, its one remake and its one third take all failed a check");
  });

  it("the ship step takes the third take's file ahead of the remake's and the first take's", () => {
    const dir = join(scratch, "kept");
    mkdirSync(dir, { recursive: true });
    for (const n of ["x.take1.wav", "x.take1.remake.wav"]) writeFileSync(join(dir, n), "");
    expect(keptTake(dir, "x", 1)).toBe(join(dir, "x.take1.remake.wav"));
    writeFileSync(join(dir, "x.take1.third.wav"), "");
    expect(keptTake(dir, "x", 1)).toBe(join(dir, "x.take1.third.wav"));
    expect(keptTake(dir, "x", 2)).toBe(null);
  });
});

describe("the command, as a dry run that makes no call", () => {
  const rate = 48000;
  const entry = THIRD_ON_THE_LEADS_WORD[ID];
  /** Raw 16-bit sound in two channels, as the service sends it: a made-up signal of 3 s. */
  const pcm = (file: string, at: (t: number, i: number) => number) => {
    const n = 3 * rate;
    const b = Buffer.alloc(n * 4);
    for (let i = 0; i < n; i++) {
      const v = Math.round(Math.max(-1, Math.min(1, at(i / rate, i))) * 32767);
      b.writeInt16LE(v, i * 4);
      b.writeInt16LE(v, i * 4 + 2);
    }
    writeFileSync(file, b);
    return file;
  };
  let seed = 11;
  const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32) * 2 - 1;
  /** A hiss with a rising tone from 0.05 s to 2.6 s, then one short pop: one sound with no hole. */
  const wholeAt = (t: number) => (t > 0.05 && t < 2.6 ? 0.1 * noise() + 0.15 * Math.sin(2 * Math.PI * (900 + 300 * t) * t) : t >= 2.6 && t < 2.7 ? 0.7 * noise() * Math.exp(-(t - 2.6) / 0.02) : 0);
  /** A short hiss, a quiet of 1.6 s, then one short pop: a hole. */
  const holedAt = (t: number) => (t > 0.05 && t < 0.5 ? 0.1 * noise() : t >= 2.1 && t < 2.2 ? 0.7 * noise() * Math.exp(-(t - 2.1) / 0.02) : 0);
  const folder = (name: string) => {
    const dry = join(scratch, name);
    mkdirSync(join(dry, "audio"), { recursive: true });
    writeFileSync(join(dry, "audio/LEDGER.csv"), toCsv(before()));
    copyFileSync(join(root, "audio/FORMAT.json"), join(dry, "audio/FORMAT.json"));
    return dry;
  };
  const buy = (dry: string, args: string[], answer: string) => {
    const r = spawnSync("node", ["pipeline/sound/sound.mjs", "buy", ...args, "--dry", answer, "--dry-dir", dry], { cwd: root, encoding: "utf8", timeout: 120000 });
    return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
  };
  const repoFiles = ["audio/LEDGER.csv", "audio/records/rocket.launch.md", "public/audio/manifest.json", "sound/sounds.json"];
  const repoNow = () => repoFiles.map((f) => sha(join(root, f))).join(" ");

  it("a take with a hole: exit 3; the ledger's row and the record say so; a fourth buy is refused; the repo's own files are not written", () => {
    const repoBefore = repoNow();
    const dry = folder("holed");
    const rowsBefore = readLedger(join(dry, "audio/LEDGER.csv")).length;
    const r = buy(dry, ["--id", ID, "--third", "one lasting sound from the start to the pop"], pcm(join(dry, "holed.pcm"), holedAt));
    expect(r.err).toBe("");
    expect(r.code).toBe(3);
    expect(r.out).toContain("FAIL: one sound, no hole");
    expect(r.out).toContain("nothing ships");
    const rows: Row[] = readLedger(join(dry, "audio/LEDGER.csv"));
    expect(rows.length).toBe(rowsBefore + 1);
    const last = rows[rows.length - 1];
    expect(last.row_id).toBe(ID);
    expect(last.seconds_or_characters).toBe("3");
    expect(isThirdNote(last.note)).toBe(true);
    expect(last.note).toContain("kept rocket.launch.take1.third.wav");
    expect(last.note).toContain("check not passed: one sound, no hole");
    expect(Number(last.planned_credits)).toBeLessThanOrEqual(150);
    expect(existsSync(join(dry, "audio/sfx/source/rocket.launch.take1.third.wav"))).toBe(true);
    expect(unitState(rows, ID, "sound", 1, 1).state).toBe("failed");
    const record = readFileSync(join(dry, "audio/records/rocket.launch.md"), "utf8");
    expect(record).toContain("## Take 1, the third take (");
    expect(record).toContain(`- Prompt as sent: "${entry.prompt}"`);
    expect(record).toContain("- Settings: duration_seconds 3, prompt_influence 0.6, loop false");
    expect(record).toContain("FAIL: one sound, no hole");
    // never a fourth
    const again = buy(dry, ["--id", ID, "--third", "once more"], join(dry, "holed.pcm"));
    expect(again.code).toBe(7);
    expect(again.err).toContain("no fourth buy");
    expect(again.err).toContain("Nothing was bought");
    expect(readLedger(join(dry, "audio/LEDGER.csv")).length).toBe(rowsBefore + 1);
    expect(repoNow()).toBe(repoBefore);
  });

  it("a take with no hole: exit 0, the ledger's row says the checks passed, and the plan reads the first take as bought", () => {
    const dry = folder("whole");
    const r = buy(dry, ["--id", ID, "--third", "one lasting sound from the start to the pop"], pcm(join(dry, "whole.pcm"), wholeAt));
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("PASS: one sound, no hole");
    const rows: Row[] = readLedger(join(dry, "audio/LEDGER.csv"));
    const last = rows[rows.length - 1];
    expect(isThirdNote(last.note)).toBe(true);
    expect(last.note).toContain("checks passed");
    expect(unitState(rows, ID, "sound", 1, 1).state).toBe("bought");
    expect(unitState(rows, ID, "sound", 2, 1).state).toBe("failed");
  });

  it("refused with nothing written: a row the lead did not name; no reason; the third buy beside another kind of call", () => {
    const dry = folder("refused");
    const rowsBefore = readLedger(join(dry, "audio/LEDGER.csv")).length;
    const answer = pcm(join(dry, "whole.pcm"), wholeAt);
    for (const args of [["--id", "tape.load", "--third", "why"], ["--id", ID, "--third"], ["--id", ID, "--third", "why", "--remake", "x"], ["--id", ID, "--third", "why", "--take", "2"], ["--id", ID, "--third", "why", "--prompt", "other words"]]) {
      const r = buy(dry, args, answer);
      expect(r.code, args.join(" ")).toBe(7);
      expect(r.err).toContain("Nothing was bought");
    }
    expect(readLedger(join(dry, "audio/LEDGER.csv")).length).toBe(rowsBefore);
    expect(existsSync(join(dry, "audio/sfx/source"))).toBe(false);
  });
});
