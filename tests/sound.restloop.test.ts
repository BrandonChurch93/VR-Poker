// The loop of the lines without a voice, end to end, with NO CALL (pipeline/sound/restbuyer.mjs `--dry-dir`; the
// ninth owner's brief, Job 3; the lead's mail B524 (5)). The paid call is replaced by a made-up answer: the kept
// answer and sound of a unit that was bought for real (audio/voice/source/<unit>.take1.*), played again into a
// folder of this test's own, on a ledger of this test's own. Held here: the plan on paper, the guard's refusals,
// the ledger's row, the stop at the ceiling, and the stop at a charge more than 10 in 100 over the plan (B514).
// No credential is read, nothing is shipped, committed or pushed, and the repo's ledger and records are not written.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error a plain module with no types
import { REST9, isRest9Row, rest9Charged, restWalk } from "../pipeline/sound/lib/rest.mjs";
// @ts-expect-error a plain module with no types
import { readLedger, writeLedger, runningTotal, num } from "../pipeline/sound/lib/ledger.mjs";
// @ts-expect-error a plain module with no types
import { restNow } from "../pipeline/sound/restplan.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sha = (f: string) => (existsSync(f) ? createHash("sha256").update(readFileSync(f)).digest("hex") : "none");
type Row = { time_mt: string; row_id: string; kind: string; model: string; seconds_or_characters: string; planned_credits: string; credits_charged: string; running_total: string; account_remaining: string; note: string };
type Unit = { key: string; how: string; ids: string[]; keep: string[]; credits: number; characters: number };

// Three units bought for real on Dec 5, 2026, each a line alone whose take passed every check. Read here as having
// no voice, they stand at the head of the order again, as they did before they were bought.
const PLAYED = ["A6.23", "A6.29", "A6.39"];
// The ledger of this test's own: the one kept for tests/sound.buypath.test.ts (the lead's Decision B168): what the
// loop does must not hang on the hour the tests are run, and no row of Job 3 is in it.
const OWN_LEDGER = join(root, "tests/sound.buypath.ledger.csv");

const repoState = () => ["audio/LEDGER.csv", "audio/records/words-heard.json", "audio/records/WORDS-HEARD.md", "public/audio/manifest.json", ...PLAYED.flatMap((id) => [`audio/voice/cuts/${id}.wav`, `audio/voice/source/${id}.take1.json`, `audio/records/talk.${id}.md`])].map((f) => sha(join(root, f))).join(" ");

/** A dry folder: this test's own ledger (with rows of its own making, if any), and the made-up answers. */
const prepare = (name: string, { charge = {}, rows = [] as Row[] }: { charge?: Record<string, number>; rows?: Row[] } = {}) => {
  const dry = join(root, "out/work/sound", `dry-restloop-${name}`);
  rmSync(dry, { recursive: true, force: true });
  mkdirSync(join(dry, "audio"), { recursive: true });
  mkdirSync(join(dry, "answers"), { recursive: true });
  const ledgerFile = join(dry, "audio/LEDGER.csv");
  writeLedger(ledgerFile, [...readLedger(OWN_LEDGER), ...rows]);
  copyFileSync(join(root, "audio/FORMAT.json"), join(dry, "audio/FORMAT.json"));
  const answers: Record<string, string> = {};
  for (const id of PLAYED) {
    const take = JSON.parse(readFileSync(join(root, `audio/voice/source/${id}.take1.json`), "utf8"));
    const wav = readFileSync(join(root, `audio/voice/source/${id}.take1.wav`));
    const at = wav.indexOf(Buffer.from("data")) + 8;
    answers[id] = `answers/${id}.json`;
    writeFileSync(join(dry, answers[id]), JSON.stringify({ ...take.answer, audio_base64: wav.subarray(at).toString("base64") }));
  }
  writeFileSync(join(dry, "dry.json"), JSON.stringify({ unvoiced: PLAYED, answers, charge }));
  return { dry, ledgerFile };
};
const node = (args: string[]) => {
  // SOUND_CREDENTIAL is taken away: a dry loop must run without it.
  const env = { ...process.env } as Record<string, string | undefined>;
  delete env.SOUND_CREDENTIAL;
  const r = spawnSync("node", args, { cwd: root, encoding: "utf8", timeout: 240000, env });
  return { code: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};
const loop = (dry: string, ...more: string[]) => node(["pipeline/sound/restbuyer.mjs", "--dry-dir", dry, ...more]);
const scene = (dry: string, unit: string, ...more: string[]) => node(["pipeline/sound/sound.mjs", "scene", "--rest", unit, "--dry", join(dry, `answers/${PLAYED.includes(unit) ? unit : PLAYED[0]}.json`), "--dry-dir", dry, "--dry-unvoiced", PLAYED.join(","), ...more]);
/** The order as the loop reads it in a dry folder. */
const orderOf = (ledgerFile: string) => {
  const now = restNow({ ledgerFile, unvoiced: PLAYED });
  const ledger = now.ledger as Row[];
  const walk = restWalk((now.units as Unit[]).filter((u) => !ledger.some((r) => isRest9Row(r) && r.row_id === u.key)), REST9.ceiling, rest9Charged(ledger));
  return { now, walk, buy: walk.buy as Unit[] };
};
const jobRows = (ledgerFile: string) => (readLedger(ledgerFile) as Row[]).filter(isRest9Row);

describe("the loop of the lines without a voice, end to end, with no call (B524 (5))", () => {
  it("the made-up answers stand at the head of the order in a folder with no row of the job", () => {
    const { ledgerFile } = prepare("order");
    const { buy } = orderOf(ledgerFile);
    expect(jobRows(ledgerFile)).toEqual([]);
    // Their order among themselves hangs on the measured price of the ledger read; the tests below take it as it is.
    expect(buy.slice(0, 3).map((u) => u.key).sort()).toEqual([...PLAYED].sort());
    for (const u of buy.slice(0, 3)) expect(u.how).toBe("line");
  });

  it("two units down the order: each its plan, its call, its ledger row and its measuring; the loop stops at the calls asked for and at the mark of credits given", () => {
    const before = repoState();
    const { dry, ledgerFile } = prepare("two");
    const start = readLedger(ledgerFile) as Row[];
    const [first, second] = orderOf(ledgerFile).buy;
    const r = loop(dry, "--calls", "2");
    expect(r.out).toContain("STOPPED");
    expect(r.out).toContain("the 2 calls asked for are made");
    expect(r.code).toBe(0);
    const rows = readLedger(ledgerFile) as Row[];
    expect(rows.length).toBe(start.length + 2);
    const mine = jobRows(ledgerFile);
    expect(mine.map((x) => x.row_id)).toEqual([first.key, second.key]);
    let total = runningTotal(start);
    for (const [i, u] of [first, second].entries()) {
      const row = mine[i];
      // The ledger's row: the unit, the model, the characters sent, the plan and the charge, the total so far.
      expect(row.kind).toBe("voice");
      expect(row.model).toBe("eleven_v4");
      expect(num(row.seconds_or_characters)).toBe(u.characters);
      expect(num(row.planned_credits)).toBe(u.credits);
      expect(num(row.credits_charged)).toBe(u.credits);
      total += u.credits;
      expect(num(row.running_total)).toBe(total);
      expect(row.note).toContain(`${REST9.reason}: take 1 of 1`);
      expect(row.note).toContain(`kept ${u.key}.take1.wav`);
      expect(row.note).toContain("checks passed");
      expect(row.note).not.toContain("check not passed");
      // The loop's own line of the unit.
      expect(r.out).toMatch(new RegExp(`DRY, no call \\| [^|]* \\| ${u.key.replace(".", "\\.")} \\| planned ${u.credits} charged ${u.credits} \\| job ${rest9Charged(rows.slice(0, start.length + i + 1))} \\| total ${total} \\| checks passed`));
      // The take is kept and cut in the dry folder, never in the repo.
      expect(existsSync(join(dry, `audio/voice/source/${u.key}.take1.wav`))).toBe(true);
      expect(existsSync(join(dry, `audio/voice/cuts/${u.key}.wav`))).toBe(true);
      expect(existsSync(join(dry, `audio/records/talk.${u.key}.md`))).toBe(true);
    }
    // The plan on paper went before each call, and was open.
    const log = readFileSync(join(dry, "restbuyer.log"), "utf8");
    expect(log).toMatch(new RegExp(`scene --rest ${first.key.replace(".", "\\.")} [^\\n]*--plan \\(exit 0\\)`));
    expect(log.match(/No call is made by this command\./g)?.length).toBe(2);
    expect(log).toContain(`with this call ${first.credits} of the ceiling of ${REST9.ceiling}`);
    // The mark of credits given to a run: at or over it, no further call.
    const job = rest9Charged(rows);
    const again = loop(dry, "--calls", "5", "--until", String(job));
    expect(again.code).toBe(0);
    expect(again.out).toContain(`at or over the mark of ${job}`);
    expect(again.out).toContain("Calls made in this run: 0.");
    expect((readLedger(ledgerFile) as Row[]).length).toBe(rows.length);
    // The guard's refusals after it: a unit that has its take is not bought again in the first pass.
    const twice = scene(dry, first.key);
    expect(twice.code).toBe(7);
    expect(twice.out).toContain(`${first.key} has its take in the ledger: one take of every line before any second take.`);
    const secondTake = scene(dry, first.key, "--second", "a wish");
    expect(secondTake.code).toBe(7);
    expect(secondTake.out).toContain("missed no check: a second take is only for a line that misses a check");
    expect((readLedger(ledgerFile) as Row[]).length).toBe(rows.length);
    expect(repoState()).toBe(before);
  }, 300000);

  it("the guard refuses a unit that is not the order's next, on paper and at the call, and writes no row", () => {
    const before = repoState();
    const { dry, ledgerFile } = prepare("order-refused");
    const [first, second] = orderOf(ledgerFile).buy;
    const csv = readFileSync(ledgerFile, "utf8");
    const paper = scene(dry, second.key, "--plan");
    expect(paper.code).toBe(7);
    expect(paper.out).toContain(`closed: the order's next unit is ${first.key}`);
    const call = scene(dry, second.key);
    expect(call.code).toBe(7);
    expect(call.out).toContain(`the order's next unit is ${first.key}`);
    expect(call.out).toContain("Nothing was bought.");
    expect(readFileSync(ledgerFile, "utf8")).toBe(csv);
    expect(existsSync(join(dry, `audio/voice/source/${second.key}.take1.wav`))).toBe(false);
    expect(repoState()).toBe(before);
  }, 120000);

  it("a charge more than 10 in 100 over the plan stops the loop at once, and the guard then refuses every later call (B514)", () => {
    const before = repoState();
    const probe = prepare("dear-probe");
    const [first, second] = orderOf(probe.ledgerFile).buy;
    const dear = Math.floor(first.credits * (1 + REST9.chargeOverPlanStops)) + 1;
    expect(dear).toBeGreaterThan(first.credits * (1 + REST9.chargeOverPlanStops));
    const { dry, ledgerFile } = prepare("dear", { charge: { [first.key]: dear } });
    const r = loop(dry, "--calls", "3");
    expect(r.code).toBe(21);
    expect(r.out).toContain(`${first.key} was charged ${dear} against ${first.credits} planned, more than 10 in 100 over`);
    expect(r.out).toContain("Calls made in this run: 1.");
    const mine = jobRows(ledgerFile);
    expect(mine.length).toBe(1);
    expect(num(mine[0].planned_credits)).toBe(first.credits);
    expect(num(mine[0].credits_charged)).toBe(dear);
    // The next run makes no call: the plan of the next unit is closed by the guard.
    const csv = readFileSync(ledgerFile, "utf8");
    const again = loop(dry, "--calls", "3");
    expect(again.code).toBe(12);
    expect(again.out).toContain(`the plan of ${second.key} is closed`);
    expect(again.out).toContain("Calls made in this run: 0.");
    const paper = scene(dry, second.key, "--plan");
    expect(paper.code).toBe(7);
    expect(paper.out).toContain(`${first.key} was charged ${dear} credits against ${first.credits} planned, more than 10 in 100 over: the buying stops and the lead is told (B514).`);
    const call = scene(dry, second.key);
    expect(call.code).toBe(7);
    expect(readFileSync(ledgerFile, "utf8")).toBe(csv);
    expect(repoState()).toBe(before);
    // A charge at the plan's 110 in 100 or under does not stop it (rounded down to whole credits).
    const mild = Math.floor(first.credits * (1 + REST9.chargeOverPlanStops));
    const ok = prepare("dear-not", { charge: { [first.key]: mild } });
    const fine = loop(ok.dry, "--calls", "1");
    expect(fine.code).toBe(0);
    expect(num(jobRows(ok.ledgerFile)[0].credits_charged)).toBe(mild);
  }, 300000);

  it("the stop at the ceiling: with one credit of the job left no unit fits, no call is made and no row is written", () => {
    const before = repoState();
    const probe = prepare("ceiling-probe");
    const { now, buy } = orderOf(probe.ledgerFile);
    const [first, second] = buy;
    const start = readLedger(probe.ledgerFile) as Row[];
    const spent = REST9.ceiling - 1;
    // A row of this test's own making: the first unit, as if the job had spent all but one credit on it (its
    // characters are what that many credits buy at the ledger's measured price, so the price read is not moved).
    const made: Row = { time_mt: "Dec 5, 2026, 1:00:00 AM MT", row_id: first.key, kind: "voice", model: "eleven_v4", seconds_or_characters: String(Math.round(spent / now.price)), planned_credits: String(spent), credits_charged: String(spent), running_total: String(runningTotal(start) + spent), account_remaining: "", note: `${REST9.reason}: take 1 of 1; a row made up by tests/sound.restloop.test.ts; kept ${first.key}.take1.wav; checks passed` };
    const { dry, ledgerFile } = prepare("ceiling", { rows: [made] });
    expect(rest9Charged(readLedger(ledgerFile))).toBe(spent);
    const csv = readFileSync(ledgerFile, "utf8");
    const r = loop(dry, "--calls", "3");
    expect(r.code).toBe(0);
    expect(r.out).toContain("no unit of the first pass fits what is left of the ceiling (1 credits)");
    expect(r.out).toContain("Calls made in this run: 0.");
    expect(r.out).toContain(`This job: ${spent} of ${REST9.ceiling}.`);
    const paper = scene(dry, second.key, "--plan");
    expect(paper.code).toBe(7);
    expect(paper.out).toContain(`closed: ${second.key} is planned at ${second.credits} credits; the job has ${spent} of its ${REST9.ceiling} charged, and this call would make ${spent + second.credits}.`);
    const call = scene(dry, second.key);
    expect(call.code).toBe(7);
    expect(call.out).toContain("Nothing was bought.");
    expect(readFileSync(ledgerFile, "utf8")).toBe(csv);
    expect(repoState()).toBe(before);
  }, 120000);

  it("a dry loop with no made-up answer for the order's next unit stops before anything, and a real loop refuses to start without the saved credential's handle", () => {
    const { dry, ledgerFile } = prepare("no-answer");
    const [first] = orderOf(ledgerFile).buy;
    writeFileSync(join(dry, "dry.json"), JSON.stringify({ unvoiced: PLAYED, answers: {}, charge: {} }));
    const csv = readFileSync(ledgerFile, "utf8");
    const r = loop(dry, "--calls", "1");
    expect(r.code).toBe(19);
    expect(r.out).toContain(`no made-up answer for the order's next unit ${first.key}`);
    expect(readFileSync(ledgerFile, "utf8")).toBe(csv);
    const real = node(["pipeline/sound/restbuyer.mjs", "--calls", "1"]);
    expect(real.code).toBe(1);
    expect(real.out).toContain("SOUND_CREDENTIAL is not set");
  }, 60000);
});
