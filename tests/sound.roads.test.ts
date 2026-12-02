// The roads at no cost of a kept `one` take, as a command (`sound.mjs roads`): kit/addenda/008, section 3.2; the
// manager's calls M16, M44 and M47; the lead's Decision B141. Two gaps are closed and each has its test here:
// a held `one` take whose roads fail now comes to its one remake; and a take of a row whose words name a late
// sound, passed only because that sound was trimmed away, no longer stays "checks passed" with no remake due.
// No call is made: the takes are made here from tones, the ledgers are made here, and every run of the command
// writes under a folder of this file's own (`--dry <name> --dry-dir <folder>`). The repo's ledger is never written.
import { describe, expect, it, beforeAll } from "vitest";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { readLedger, writeLedger } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { makePlan, guard, nextCall, checksSay, SHOP_NOT_BEFORE } from "../pipeline/sound/lib/plan.mjs";
// @ts-expect-error a plain module with no types
import { oneRoads, mayRuleOut, waitsOnNoCostRoads, NO_CUT_PASSES, ROADS_TRIED } from "../pipeline/sound/lib/shape.mjs";
// @ts-expect-error a plain module with no types
import { NAMED_APART, eventKind } from "../pipeline/sound/lib/pieces.mjs";
// @ts-expect-error a plain module of the tools
import { checkSound, checkOne, soundingParts } from "../tools/lib/audiochecks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => JSON.parse(readFileSync(join(root, p), "utf8"));
const config = read("config/showcase.json");
const checks = config.elevenlabs.checks;
const sounds = read("sound/sounds.json").sounds as { id: string; kind: string; seconds: number; takes: number; group: string; loop?: boolean }[];
const pieces = read(config.talk.reviewSet).pieces;
const lines = read("script/lines.json");
const moments = read("script/moments.json").moments;
const realLedger = join(root, "audio/LEDGER.csv");
const sha = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
const RATE = 48000;
/** After the shop's hour (the manager's call M7), so the order's guard is asked about the remake and not the clock. */
const AFTER_TEN = new Date(Date.parse(SHOP_NOT_BEFORE.utc) + 60000);

type Span = [from: number, to: number];
/** A take of `seconds`: a 1 kHz tone at -6 dB in each span, silence elsewhere. One channel. */
const tone = (seconds: number, spans: Span[]) => {
  const out = new Float32Array(Math.round(seconds * RATE));
  for (const [a, b] of spans) for (let i = Math.round(a * RATE); i < Math.round(b * RATE); i++) out[i] = 0.5 * Math.sin((2 * Math.PI * 1000 * i) / RATE);
  return out;
};
const wav = (file: string, samples: Float32Array) => {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + samples.length * 2, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(samples.length * 2, 40);
  const pcm = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) pcm.writeInt16LE(Math.round(samples[i] * 32767), i * 2);
  writeFileSync(file, Buffer.concat([h, pcm]));
};

// The shapes. A "late tick" is a stretch of 0.03 s: under 0.05 s, so the trim of addendum 008 reads it as a stray tick.
const HELD_FAR: Span[] = [[0.1, 0.9], [2.7, 2.9]]; // a second sound of 0.2 s after a hole of 1.8 s: held, and over 1.5 s
const TICK_FAR: Span[] = [[0.1, 1.6], [3.4, 3.43]]; // a late tick after a hole of 1.8 s: over 1.5 s
const TICK_NEAR: Span[] = [[0.1, 1.6], [2.76, 2.79]]; // a late tick after a hole of 1.16 s: no longer than 1.5 s
const TICK_HAIR: Span[] = [[0.1, 1.6], [2.8, 2.83]]; // a hole that reads 1.2000000000000002 s: a hair over the number it rounds to
const WHOLE: Span[] = [[0.1, 2.5]];

type Row = Record<string, string>;
const ledgerRow = (id: string, seconds: number, note: string, total: number): Row => ({ time_mt: "Dec 2, 2026, 10:05:00 AM MT", row_id: id, kind: "sound", model: "eleven_text_to_sound_v3", seconds_or_characters: String(seconds), planned_credits: "34", credits_charged: "34", running_total: String(total), account_remaining: "90000", note });
const bought = (file: string, word: string) => `take ${/take(\d)/.exec(file)![1]} of ${file.startsWith("crackers") ? 2 : 1}; format pcm_48000; account before 90000; charged by the API's header; the account dropped 34; kept ${file}; ${word}`;
const FAILED = "check not passed: one sound, no hole";

/** A folder of this file's own, with its takes and its ledger. */
const place = (name: string, takes: Record<string, { seconds: number; spans: Span[] }>, rows: Row[]) => {
  const dir = join(root, "out/work/sound", name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(join(dir, "audio/sfx/source"), { recursive: true });
  for (const [file, t] of Object.entries(takes)) wav(join(dir, "audio/sfx/source", file), tone(t.seconds, t.spans));
  writeLedger(join(dir, "audio/LEDGER.csv"), rows);
  return { dir, ledger: join(dir, "audio/LEDGER.csv"), record: (id: string) => join(dir, "audio/records", `${id}.md`) };
};
/** The command, as the buyer types it, pointed at a folder of this file's own. `roads` never opens the file `--dry` names. */
const run = (dir: string, ...args: string[]) => {
  const r = spawnSync("node", ["pipeline/sound/sound.mjs", "roads", ...args, "--dry", "none.pcm", "--dry-dir", dir], { cwd: root, encoding: "utf8", timeout: 60000 });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
};
type Unit = { id: string; take: number; state: string; was?: string; decision?: string; why?: string };
const planOf = (file: string) => makePlan({ config, sounds, pieces, lines, ledger: readLedger(file), moments });
const unitOf = (file: string, id: string, take = 1): Unit => planOf(file).rows.flatMap((r: { units: Unit[] }) => r.units).find((u: Unit) => u.id === id && u.take === take);
const money = (file: string) => readLedger(file).map((r: Row) => [r.planned_credits, r.credits_charged, r.running_total]);

let realBefore = "";
beforeAll(() => {
  realBefore = sha(realLedger);
});

describe("the measure of a `one` take's roads (no call, no check changed)", () => {
  const named = (id: string) => ({ checks, named: Boolean(NAMED_APART[id]), several: eventKind(sounds.find((s) => s.id === id)).kind === "several sounds" });
  it("the test's own takes are what it says they are, by the buyer's own check", () => {
    const one = { id: "x", kind: "one", seconds: 4 };
    const far = checkSound(tone(4, TICK_FAR), RATE, one, checks).find((l: { name: string }) => l.name === "one sound, no hole");
    expect(far.pass).toBe(true);
    expect(far.detail).toContain("trimmed away with the tail");
    const held = checkSound(tone(3, HELD_FAR), RATE, { ...one, seconds: 3 }, checks).find((l: { name: string }) => l.name === "one sound, no hole");
    expect(held.pass).toBe(false);
    expect(held.detail).not.toContain("trimmed away");
  });
  it("names the state: whole, trimmed, trimmed on a row whose words name a late sound, held, and passed by the row's own number", () => {
    expect(oneRoads(tone(3, WHOLE), RATE, named("rocket.launch")).state).toBe("whole");
    expect(oneRoads(tone(4, TICK_FAR), RATE, named("coins.break")).state).toBe("trimmed");
    expect(oneRoads(tone(4, TICK_FAR), RATE, named("crackers.string")).state).toBe("trimmed, named");
    expect(oneRoads(tone(3, HELD_FAR), RATE, named("tape.load")).state).toBe("held");
    // The number the command offers is the hole rounded up (never down): with it the same take passes, with no part cut.
    const offered = oneRoads(tone(4, TICK_NEAR), RATE, named("crackers.string")).ownSeconds;
    expect(offered).toBe(1.2); // a hole of 1.16 s, rounded up to the next 0.05 s (Decision B22)
    const own = oneRoads(tone(4, TICK_NEAR), RATE, { ...named("crackers.string"), own: { ...checks, oneSilenceMaxSeconds: offered } });
    expect(own.state).toBe("own number");
  });
  it("the first road is open by the measure only for one hole of at most 1.5 s on a row of more than one sound", () => {
    const near = oneRoads(tone(4, TICK_NEAR), RATE, named("crackers.string"));
    expect(near.mayOwn).toBe(true);
    expect(near.over).toHaveLength(1);
    expect(near.over[0]).toBeCloseTo(1.16, 2);
    expect(near.ownSeconds).toBe(1.2);
    // A hole that reads a hair over a round number (from 1.6 s to 2.8 s, read as 1.2000000000000002 s) is no hole over that number
    // (the lead's ruling B160): the first road is open, and the number offered is the round one.
    const hair = oneRoads(tone(4, TICK_HAIR), RATE, named("crackers.string"));
    expect(hair.over[0]).toBeGreaterThan(1.2);
    expect(hair.over[0] - 1.2).toBeLessThan(1e-12);
    expect(hair.ownSeconds).toBe(1.2);
    expect(hair.hair).toBe(false);
    expect(hair.mayOwn).toBe(true);
    expect(near.hair).toBe(false);
  });
  it("B160: a hole from 1.6 s to 2.8 s passes at its own number 1.2, and a hole a millionth of a second over the number fails", () => {
    const take = tone(4, TICK_HAIR);
    const parts = soundingParts(take, RATE, checks);
    const hole = parts[1].start - parts[0].end;
    // The sound stops at 1.6 s and starts again at 2.8 s; the measure reads the hole as 1.2000000000000002 s.
    expect(hole).toBeGreaterThan(1.2);
    expect(hole - 1.2).toBeLessThan(1e-12);
    const at = (seconds: number, t = take) => checkOne(t, RATE, { ...checks, oneSilenceMaxSeconds: seconds })[0];
    expect(at(1.2).pass).toBe(true);
    // The margin is a billionth of a second and no more. The hole a millionth over the number fails,
    expect(at(hole - 1e-6).pass).toBe(false);
    expect(at(1.2 - 1e-6).pass).toBe(false);
    // and so does the next hole a file can hold, one slice of 0.01 s longer, at the same number.
    expect(at(1.2, tone(4, [[0.1, 1.6], [2.81, 2.84]])).pass).toBe(false);
    // The config's own number is as it was: a hole of 0.75 s passes, the next one a file can hold (0.76 s) fails.
    expect(checks.oneSilenceMaxSeconds).toBe(0.75);
    expect(checkOne(tone(3, [[0.1, 1.0], [1.75, 2.2]]), RATE, checks)[0].pass).toBe(true);
    expect(checkOne(tone(3, [[0.1, 1.0], [1.76, 2.2]]), RATE, checks)[0].pass).toBe(false);
    expect(oneRoads(tone(4, TICK_FAR), RATE, named("crackers.string")).mayOwn).toBe(false);
    expect(oneRoads(tone(4, [[0.1, 0.5], [1.5, 1.7], [2.7, 2.9]]), RATE, named("crackers.string")).mayOwn).toBe(false);
    expect(oneRoads(tone(3, TICK_NEAR), RATE, named("coins.break")).mayOwn).toBe(false);
  });
  it("no road is ruled out on a word alone where a road still stands by the measure", () => {
    expect(mayRuleOut(oneRoads(tone(3, WHOLE), RATE, named("rocket.launch"))).ok).toBe(false);
    expect(mayRuleOut(oneRoads(tone(4, TICK_FAR), RATE, named("coins.break"))).ok).toBe(false);
    const near = oneRoads(tone(4, TICK_NEAR), RATE, named("crackers.string"));
    expect(mayRuleOut(near).ok).toBe(false);
    expect(mayRuleOut(near, { described: "  " }).ok).toBe(false);
    expect(mayRuleOut(near, { described: "A door slams." }).ok).toBe(true);
    expect(mayRuleOut(oneRoads(tone(4, TICK_FAR), RATE, named("crackers.string"))).ok).toBe(true);
    expect(mayRuleOut(oneRoads(tone(3, HELD_FAR), RATE, named("tape.load"))).ok).toBe(true);
  });
});

describe("gap 1 (B141): a held `one` take whose roads fail comes to its one remake", () => {
  const FILE = "tape.load.take1.wav";
  const p = place("dry-roads-held", { [FILE]: { seconds: 3, spans: HELD_FAR } }, [ledgerRow("tape.load", 3, bought(FILE, FAILED), 34)]);
  it("before: the take is held, no remake is due, and a remake by hand is refused", () => {
    const u = unitOf(p.ledger, "tape.load");
    expect(u.state).toBe("held");
    expect(u.decision).toBe("M16");
    const plan = planOf(p.ledger);
    expect(plan.remakeDue).toHaveLength(0);
    const g = guard(plan, { kind: "sound", id: "tape.load", take: 1, remake: true }, AFTER_TEN);
    expect(g.ok).toBe(false);
    expect(g.why).toContain("is held");
  });
  it("read alone it writes nothing and says what the buyer types", () => {
    const before = sha(p.ledger);
    const r = run(p.dir, "--id", "tape.load", "--take", "1");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("ROADS HELD: tape.load.take1.wav");
    expect(r.out).toContain("one silence over 0.75 s, of 1.80 s");
    expect(r.out).toContain("THE FIRST ROAD IS CLOSED BY THE MEASURE");
    expect(r.out).toContain('node pipeline/sound/sound.mjs roads --id tape.load --take 1 --none "<why>"');
    expect(sha(p.ledger)).toBe(before);
    expect(existsSync(p.record("tape.load"))).toBe(false);
  });
  it("--none with no reason is refused and writes nothing", () => {
    const before = sha(p.ledger);
    const r = run(p.dir, "--id", "tape.load", "--take", "1", "--none");
    expect(r.code).toBe(1);
    expect(r.err).toContain("needs its reason");
    expect(sha(p.ledger)).toBe(before);
  });
  it("--none with its reason: the ledger says no cut passes, the remake is due first in the order, and the guard lets it through; no money moves", () => {
    const paid = money(p.ledger);
    const r = run(p.dir, "--id", "tape.load", "--take", "1", "--none", "the hole is 1.80 s, over 1.5 s; the lead's word of 10:20 AM MT");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("WRITTEN on the ledger row of tape.load.take1.wav");
    expect(r.out).toContain("is now due its one remake");
    expect(r.out).toContain('buy --id tape.load --take 1 --remake "failed check, one sound, no hole"');
    const rows = readLedger(p.ledger);
    expect(rows).toHaveLength(1);
    expect(rows[0].note.startsWith(bought(FILE, FAILED))).toBe(true);
    expect(rows[0].note).toContain(ROADS_TRIED);
    expect(rows[0].note).toContain(NO_CUT_PASSES);
    expect(rows[0].note).toContain("one silence over 0.75 s, of 1.80 s");
    // The reason's own semicolon does not split the note's parts.
    expect(rows[0].note).toContain("over 1.5 s, the lead's word of 10:20 AM MT");
    expect(checksSay(rows[0].note)).toBe("not passed");
    expect(waitsOnNoCostRoads(rows[0].note)).toBe(false);
    expect(money(p.ledger)).toEqual(paid);
    const u = unitOf(p.ledger, "tape.load");
    expect(u.state).toBe("remake due");
    const plan = planOf(p.ledger);
    expect(plan.remakeDue.map((x: Unit) => x.id)).toEqual(["tape.load"]);
    const next = nextCall(plan, AFTER_TEN);
    expect(next.remake).toBe(true);
    expect(next.unit.id).toBe("tape.load");
    expect(guard(plan, { kind: "sound", id: "tape.load", take: 1, remake: true }, AFTER_TEN).ok).toBe(true);
    // Before the shop's hour the same remake is still refused: the clock's lock is not opened by this.
    expect(guard(plan, { kind: "sound", id: "tape.load", take: 1, remake: true }, new Date(Date.parse(SHOP_NOT_BEFORE.utc) - 60000)).ok).toBe(false);
    const record = readFileSync(p.record("tape.load"), "utf8");
    expect(record).toContain("the roads at no cost, tried with no call");
    expect(record).toContain("No call was made and no credits were spent");
    expect(record).toContain("Listening: UNKNOWN");
  });
  it("run again: nothing more is written", () => {
    const before = sha(p.ledger);
    const record = sha(p.record("tape.load"));
    const r = run(p.dir, "--id", "tape.load", "--take", "1", "--none", "once more");
    expect(r.code).toBe(0);
    expect(r.out).toContain("The ledger says already that no cut of the take passes");
    expect(sha(p.ledger)).toBe(before);
    expect(sha(p.record("tape.load"))).toBe(record);
  });
});

describe("gap 2 (B141; M44, M47): a take that passed only with a named late sound trimmed away comes to its one remake where the own-number road fails", () => {
  const FAR = "crackers.string.take1.wav";
  const NEAR = "crackers.string.take2.wav";
  const p = place("dry-roads-trimmed", { [FAR]: { seconds: 4, spans: TICK_FAR }, [NEAR]: { seconds: 4, spans: TICK_NEAR } }, [ledgerRow("crackers.string", 4, bought(FAR, "checks passed"), 34), ledgerRow("crackers.string", 4, bought(NEAR, "checks passed"), 68)]);
  it("before: the ledger says both takes passed, so both are bought and no remake is due", () => {
    expect(unitOf(p.ledger, "crackers.string", 1).state).toBe("bought");
    expect(unitOf(p.ledger, "crackers.string", 2).state).toBe("bought");
    expect(planOf(p.ledger).remakeDue).toHaveLength(0);
  });
  it("read alone it names the trimmed sound and the road, and writes nothing", () => {
    const before = sha(p.ledger);
    const far = run(p.dir, "--id", "crackers.string", "--take", "1");
    expect(far.code).toBe(0);
    expect(far.out).toContain("ROADS TRIMMED, NAMED: crackers.string.take1.wav");
    expect(far.out).toContain("the take does not ship trimmed (M44, M47)");
    expect(far.out).toContain("THE FIRST ROAD IS CLOSED BY THE MEASURE (the hole of 1.80 s is longer than 1.5 s)");
    const near = run(p.dir, "--id", "crackers.string", "--take", "2");
    expect(near.out).toContain("THE FIRST ROAD IS OPEN BY THE MEASURE (one hole of 1.16 s, no longer than 1.5 s)");
    expect(near.out).toContain('"crackers.string": { "seconds": 1.2, "files": { "crackers.string.take2.wav": { "hole": 1.16,');
    expect(sha(p.ledger)).toBe(before);
  });
  it("where the first road is open by the measure, --none is refused without the blind descriptions", () => {
    const before = sha(p.ledger);
    const r = run(p.dir, "--id", "crackers.string", "--take", "2", "--none", "I think the straggler is missing");
    expect(r.code).toBe(1);
    expect(r.err).toContain("only a blind description");
    expect(r.err).toContain("no remake comes due");
    expect(sha(p.ledger)).toBe(before);
    expect(unitOf(p.ledger, "crackers.string", 2).state).toBe("bought");
  });
  it("the hole is over 1.5 s: --none makes the remake due, though the ledger said the checks passed", () => {
    const paid = money(p.ledger);
    const r = run(p.dir, "--id", "crackers.string", "--take", "1", "--none", "the hole before the last crack is 1.80 s, over 1.5 s (M44)");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const rows = readLedger(p.ledger);
    expect(rows[0].note.startsWith(bought(FAR, "checks passed"))).toBe(true);
    expect(rows[0].note).toContain(`${ROADS_TRIED} (`);
    expect(rows[0].note).toContain(`check not passed: one sound, no hole; ${NO_CUT_PASSES}`);
    expect(rows[0].note).toContain("it passed only with a late sound trimmed away");
    expect(rows[0].note).toContain("the last sound stands at 3.40 s for 0.030 s");
    expect(checksSay(rows[0].note)).toBe("not passed");
    expect(rows[1].note).toBe(bought(NEAR, "checks passed"));
    expect(money(p.ledger)).toEqual(paid);
    expect(unitOf(p.ledger, "crackers.string", 1).state).toBe("remake due");
    const plan = planOf(p.ledger);
    const next = nextCall(plan, AFTER_TEN);
    expect(next.remake).toBe(true);
    expect([next.unit.id, next.unit.take]).toEqual(["crackers.string", 1]);
    expect(guard(plan, { kind: "sound", id: "crackers.string", take: 1, remake: true }, AFTER_TEN).ok).toBe(true);
  });
  it("the hole is 1.2 s and the description fails: --none with the descriptions makes the remake due and keeps their words", () => {
    const r = run(p.dir, "--id", "crackers.string", "--take", "2", "--none", "the blind descriptions miss the last straggler", "--described", '"A burst of static."; "Rain on a roof."; "Static."');
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    const rows = readLedger(p.ledger);
    expect(rows[1].note).toContain('the blind descriptions (STATED by a tool, not a hearing): "A burst of static.", "Rain on a roof.", "Static."');
    expect(unitOf(p.ledger, "crackers.string", 2).state).toBe("remake due");
    const record = readFileSync(p.record("crackers.string"), "utf8");
    expect(record).toContain("crackers.string.take1.wav");
    expect(record).toContain("crackers.string.take2.wav");
    expect(record).toContain("open by the measure; closed by the blind description");
  });
});

describe("what `roads --none` refuses, and a remake", () => {
  it("a late tick on a row whose words name no late sound (coins.break, M47): the trim stands and no remake comes due", () => {
    const FILE = "coins.break.take1.wav";
    const p = place("dry-roads-plain", { [FILE]: { seconds: 3, spans: [[0.1, 1.2], [2.6, 2.63]] } }, [ledgerRow("coins.break", 3, bought(FILE, "checks passed"), 34)]);
    const before = sha(p.ledger);
    expect(run(p.dir, "--id", "coins.break").out).toContain("ROADS TRIMMED: coins.break.take1.wav");
    const r = run(p.dir, "--id", "coins.break", "--none", "the late coin was cut");
    expect(r.code).toBe(1);
    expect(r.err).toContain("the trim stands");
    expect(sha(p.ledger)).toBe(before);
    expect(unitOf(p.ledger, "coins.break").state).toBe("bought");
  });
  it("a take that passes whole, a loop, a row that is not there and a take that is not there are refused", () => {
    const FILE = "rocket.launch.take1.wav";
    const p = place("dry-roads-whole", { [FILE]: { seconds: 3, spans: WHOLE } }, [ledgerRow("rocket.launch", 3, bought(FILE, "checks passed"), 34)]);
    const before = sha(p.ledger);
    expect(run(p.dir, "--id", "rocket.launch").out).toContain("ROADS WHOLE: rocket.launch.take1.wav");
    const whole = run(p.dir, "--id", "rocket.launch", "--none", "a test");
    expect(whole.code).toBe(1);
    expect(whole.err).toContain("there is no road to rule out");
    for (const args of [["--id", "clip.cut", "--none", "a test"], ["--id", "no.such.row", "--none", "a test"], ["--id", "rocket.launch", "--take", "2", "--none", "a test"], ["--id", "rocket.launch", "--remake", "--none", "a test"]]) {
      const r = run(p.dir, ...args);
      expect(r.code, args.join(" ")).toBe(1);
      expect(r.err, args.join(" ")).toContain("Nothing was written");
    }
    expect(sha(p.ledger)).toBe(before);
  });
  it("a remake that passed only with a named late sound trimmed away: marked so, the take is failed and no second remake is due", () => {
    const FIRST = "tape.load.take1.wav";
    const AGAIN = "tape.load.take1.remake.wav";
    const first = `${bought(FIRST, FAILED)}; ${ROADS_TRIED} (a test): ${FAILED}; ${NO_CUT_PASSES}`;
    const again = `remake of take 1 of 1: failed check, one sound, no hole; format pcm_48000; account before 90000; charged by the API's header; the account dropped 34; kept ${AGAIN}; checks passed`;
    const p = place("dry-roads-remake", { [FIRST]: { seconds: 3, spans: HELD_FAR }, [AGAIN]: { seconds: 3, spans: [[0.1, 1.0], [2.8, 2.83]] } }, [ledgerRow("tape.load", 3, first, 34), ledgerRow("tape.load", 3, again, 68)]);
    expect(unitOf(p.ledger, "tape.load").state).toBe("bought");
    const r = run(p.dir, "--id", "tape.load", "--take", "1", "--remake", "--none", "the door's click stands 1.80 s after the rest, over 1.5 s");
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(r.out).toContain("is now failed");
    const rows = readLedger(p.ledger);
    expect(rows[0].note).toBe(first);
    expect(checksSay(rows[1].note)).toBe("not passed");
    const u = unitOf(p.ledger, "tape.load");
    expect(u.state).toBe("failed");
    expect(u.why).toContain("the take and its one remake both failed");
    expect(planOf(p.ledger).remakeDue).toHaveLength(0);
  });
  it("the repo's own ledger was never written", () => {
    expect(sha(realLedger)).toBe(realBefore);
  });
});
