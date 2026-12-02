// The command line of `recheck` (pipeline/sound/sound.mjs): every kept take measured again with no call, as the
// checks stand now. Run here as a command, on a ledger and takes of its own under out/work/sound/dry/ (the folder
// `--dry` points every path at), so that the repo's own ledger, records and takes are never written.
import { describe, expect, it, beforeAll } from "vitest";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { readLedger, writeLedger } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { checksSay } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { DESCRIBED_MARK, failedByDescription } from "../pipeline/sound/lib/described.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dry = join(root, "out/work/sound/dry");
const ledgerFile = join(dry, "audio/LEDGER.csv");
const sourceDir = join(dry, "audio/sfx/source");
const recordsDir = join(dry, "audio/records");
const realLedger = join(root, "audio/LEDGER.csv");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const WHY = "a test of the command line: the takes are measured again as the checks stand";

/** The command, as the buyer types it. `--dry` takes a file's name; `recheck` never opens it. */
const run = (...args: string[]) => {
  const r = spawnSync("node", ["pipeline/sound/sound.mjs", ...args], { cwd: root, encoding: "utf8", timeout: 120000 });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
};

/** A WAV of nothing: 48 kHz, 16 bit, one channel. */
const silence = (file: string, seconds: number) => {
  const n = Math.round(seconds * 48000);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + n * 2, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(48000, 24);
  h.writeUInt32LE(96000, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(n * 2, 40);
  writeFileSync(file, Buffer.concat([h, Buffer.alloc(n * 2)]));
};

const row = (id: string, note: string, total: number) => ({ time_mt: "Dec 2, 2026, 1:00:00 AM MT", row_id: id, kind: "sound", model: "eleven_text_to_sound_v3", seconds_or_characters: "2", planned_credits: "20", credits_charged: "20", running_total: String(total), account_remaining: "90000", note });

// Three kept takes. The first is a real take that passes as the checks stand and whose row here says it did not.
// The second is silence whose row says it passed. The third passes the measured checks and failed two of three
// blind descriptions: measuring it again must never lift that.
const PASSES = "dice.floor.take1.wav";
const SILENT = "dice.floor.take2.wav";
const DESCRIBED = "pour.stream.take1.wav";
const describedNote = `take 1 of 1; kept ${DESCRIBED}; checks passed; ${DESCRIBED_MARK} (Dec 2, 2026, 2:31 AM MT): check not passed: the blind description (two of three fail, a test)`;

const setUp = () => {
  rmSync(join(dry, "audio"), { recursive: true, force: true });
  mkdirSync(sourceDir, { recursive: true });
  copyFileSync(join(root, "audio/sfx/source", PASSES), join(sourceDir, PASSES));
  copyFileSync(join(root, "audio/sfx/source/pour.stream.take1.remake.wav"), join(sourceDir, DESCRIBED));
  silence(join(sourceDir, SILENT), 2.5);
  writeLedger(ledgerFile, [
    row("dice.floor", `take 1 of 2; kept ${PASSES}; check not passed: one sound, no hole`, 20),
    row("dice.floor", `take 2 of 2; kept ${SILENT}; checks passed`, 40),
    row("pour.stream", describedNote, 60),
  ]);
};

describe("the command line of recheck", () => {
  let realBefore = "";
  beforeAll(() => {
    realBefore = sha(realLedger);
    setUp();
  });

  it("with no reason: says what it needs, exit 1, and writes nothing", () => {
    const before = sha(ledgerFile);
    for (const args of [["recheck"], ["recheck", "--dry", "none.pcm"]]) {
      const r = run(...args);
      expect(r.code).toBe(1);
      expect(r.err).toContain("recheck needs its reason");
      expect(r.out).toBe("");
    }
    expect(sha(ledgerFile)).toBe(before);
    expect(existsSync(join(recordsDir, "dice.floor.md"))).toBe(false);
    expect(sha(realLedger)).toBe(realBefore);
  });

  it("with a reason: the verdicts that changed are written in the ledger and the records, with no call, exit 0", () => {
    const r = run("recheck", WHY, "--dry", "none.pcm");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("Checked again, no call: 3 kept sound takes; 2 verdicts changed.");
    expect(r.out).toContain(`${PASSES}: was not passed, now passed`);
    expect(r.out).toMatch(new RegExp(`${SILENT.replaceAll(".", "\\.")}: was passed, now not passed \\(.+\\)`));
    expect(r.out).toContain("Checked again, no call: 0 kept voice takes; 0 verdicts changed.");
    expect(r.out).not.toContain(DESCRIBED);

    const rows = readLedger(ledgerFile);
    expect(rows).toHaveLength(3);
    // The reason is in the row, after what the row said before; the last word on the checks is the new one.
    expect(rows[0].note).toMatch(/^take 1 of 2; kept dice\.floor\.take1\.wav; check not passed: one sound, no hole; checked again with no call \(.+ MT: a test of the command line: .+\): checks passed$/);
    expect(checksSay(rows[0].note)).toBe("passed");
    expect(rows[1].note).toMatch(/; checked again with no call \(.+ MT: a test of the command line: .+\): check not passed: .+$/);
    expect(checksSay(rows[1].note)).toBe("not passed");
    // A failed blind description is never lifted by measuring again.
    expect(rows[2].note).toBe(describedNote);
    expect(failedByDescription(rows[2].note)).toBe(true);
    // Money is never touched.
    expect(rows.map((x: { credits_charged: string; running_total: string }) => [x.credits_charged, x.running_total])).toEqual([["20", "20"], ["20", "40"], ["20", "60"]]);

    const record = readFileSync(join(recordsDir, "dice.floor.md"), "utf8");
    expect(record).toContain(`## \`${PASSES}\` checked again with no call`);
    expect(record).toContain(`## \`${SILENT}\` checked again with no call`);
    expect(record).toContain(`- Why: ${WHY}`);
    expect(record).toContain("No call was made and no credits were spent");
    expect(record).toMatch(/ {2}- FAIL: /);
    expect(existsSync(join(recordsDir, "pour.stream.md"))).toBe(false);
  });

  it("run a second time: nothing changes, and the repo's own ledger was never written", () => {
    const before = sha(ledgerFile);
    const record = sha(join(recordsDir, "dice.floor.md"));
    const r = run("recheck", WHY, "--dry", "none.pcm");
    expect(r.code).toBe(0);
    expect(r.out).toContain("Checked again, no call: 3 kept sound takes; 0 verdicts changed.");
    expect(sha(ledgerFile)).toBe(before);
    expect(sha(join(recordsDir, "dice.floor.md"))).toBe(record);
    expect(sha(realLedger)).toBe(realBefore);
  });
});
