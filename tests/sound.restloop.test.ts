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

  it("the mark read before the call: a unit whose planned charge would carry the job past the mark is not begun (B997 (3))", () => {
    // The lead's mail B997 (3), Dec 5, 2026, 12:58 PM MT: twice the mark was passed by a unit already begun (8,526
    // and 9,545). The loop reads the plan's number against the mark before the call, not the log after it.
    const before = repoState();
    const { dry, ledgerFile } = prepare("mark");
    const start = readLedger(ledgerFile) as Row[];
    const job = rest9Charged(start);
    const [first] = orderOf(ledgerFile).buy;
    const short = loop(dry, "--calls", "5", "--mark", String(job + first.credits - 1));
    expect(short.code).toBe(0);
    expect(short.out).toContain(`${first.key} is planned at ${first.credits} credits and the job has ${job} charged: with it the job would pass the mark of ${job + first.credits - 1}`);
    expect(short.out).toContain("Calls made in this run: 0.");
    expect((readLedger(ledgerFile) as Row[]).length).toBe(start.length);
    // A unit that ends exactly on the mark is bought; the next one is then stopped before its call.
    const exact = loop(dry, "--calls", "5", "--mark", String(job + first.credits));
    expect(exact.code).toBe(0);
    expect(exact.out).toContain("Calls made in this run: 1.");
    expect(exact.out).toContain(`would pass the mark of ${job + first.credits}`);
    const rows = readLedger(ledgerFile) as Row[];
    expect(rows.length).toBe(start.length + 1);
    expect(rest9Charged(rows)).toBe(job + first.credits);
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

  it("a dry loop with no answer stops before anything, and both paid queues stop before credential lookup", () => {
    const { dry, ledgerFile } = prepare("no-answer");
    const [first] = orderOf(ledgerFile).buy;
    writeFileSync(join(dry, "dry.json"), JSON.stringify({ unvoiced: PLAYED, answers: {}, charge: {} }));
    const csv = readFileSync(ledgerFile, "utf8");
    const r = loop(dry, "--calls", "1");
    expect(r.code).toBe(19);
    expect(r.out).toContain(`no made-up answer for the order's next unit ${first.key}`);
    expect(readFileSync(ledgerFile, "utf8")).toBe(csv);
    const before = repoState();
    for (const entry of ["restbuyer", "buyer"]) {
      const real = node([`pipeline/sound/${entry}.mjs`, "--calls", "1"]);
      expect(real.code).toBe(7);
      expect(real.out).toContain("Paid generation is disabled for VR Poker.");
    }
    expect(repoState()).toBe(before);
  }, 60000);

  // The lead's ruling B559 (3), Dec 5, 2026, 2:34 AM MT: a one-word take that holds its word more than once counts as
  // missed, whatever the two hearings say. The made-up answer is the real take of A6.18 (Vince, "Bet."), bought on
  // Dec 5, 2026: 0.58 s and 0.49 s of sound with 0.55 s of silence between. One hearing heard "That. That.", the
  // other "Bet. Bet.": the hearings' rule alone passed it ("the two hearings differ from the row and from each
  // other: not a failed take"), and it was in the game's list until the ruling.
  it("a one-word take that holds its word twice is a miss at its measuring, though the hearings' rule alone passes it (B559 (3))", () => {
    const id = "A6.18";
    const before = repoState();
    const dry = join(root, "out/work/sound", "dry-restloop-twice");
    rmSync(dry, { recursive: true, force: true });
    mkdirSync(join(dry, "audio"), { recursive: true });
    mkdirSync(join(dry, "answers"), { recursive: true });
    const ledgerFile = join(dry, "audio/LEDGER.csv");
    writeLedger(ledgerFile, readLedger(OWN_LEDGER));
    // The guard buys the order's next unit only. Rows of this test's own making stand for every unit that lies
    // before A6.18 in the order as it reads today (each at its planned credits and characters, so the price read
    // is not moved), so that A6.18 is the next.
    const start = readLedger(ledgerFile) as Row[];
    const ahead = (restWalk(restNow({ ledgerFile, unvoiced: [id] }).units as Unit[], REST9.ceiling, 0).buy as Unit[]);
    const at = ahead.findIndex((u) => u.key === id);
    expect(at).toBeGreaterThanOrEqual(0);
    let total = runningTotal(start);
    const made: Row[] = ahead.slice(0, at).map((u) => ({ time_mt: "Dec 5, 2026, 1:00:00 AM MT", row_id: u.key, kind: "voice", model: "eleven_v4", seconds_or_characters: String(u.characters), planned_credits: String(u.credits), credits_charged: String(u.credits), running_total: String((total += u.credits)), account_remaining: "", note: `${REST9.reason}: take 1 of 1; a row made up by tests/sound.restloop.test.ts; kept ${u.key}.take1.wav; checks passed` }));
    writeLedger(ledgerFile, [...start, ...made]);
    copyFileSync(join(root, "audio/FORMAT.json"), join(dry, "audio/FORMAT.json"));
    const take = JSON.parse(readFileSync(join(root, `audio/voice/source/${id}.take1.json`), "utf8"));
    const wav = readFileSync(join(root, `audio/voice/source/${id}.take1.wav`));
    writeFileSync(join(dry, `answers/${id}.json`), JSON.stringify({ ...take.answer, audio_base64: wav.subarray(wav.indexOf(Buffer.from("data")) + 8).toString("base64") }));
    writeFileSync(join(dry, "dry.json"), JSON.stringify({ unvoiced: [id], answers: { [id]: `answers/${id}.json` }, charge: {} }));
    const r = node(["pipeline/sound/sound.mjs", "scene", "--rest", id, "--dry", join(dry, `answers/${id}.json`), "--dry-dir", dry, "--dry-unvoiced", id]);
    const mine = jobRows(ledgerFile).slice(made.length);
    expect(mine.map((x) => x.row_id)).toEqual([id]);
    expect(mine[0].note).toContain("check not passed");
    expect(mine[0].note).toContain("a one-word line is said once in its take");
    expect(mine[0].note).not.toContain("checks passed");
    // The record names the measure and its numbers, and says the hearings do not count for it.
    const record = readFileSync(join(dry, `audio/records/talk.${id}.md`), "utf8");
    expect(record).toContain("a one-word line is said once in its take");
    expect(record).toMatch(/the take holds 0\.5\d* s and 0\.4\d* s of sound with a silence of 0\.5\d* s between/);
    expect(record).toContain("whatever the two hearings say");
    // A take that missed keeps no cut among the cuts that ship.
    expect(existsSync(join(dry, `audio/voice/cuts/${id}.wav`))).toBe(false);
    expect(r.out).not.toContain("checks passed");
    // And the row may then have its one second take: the guard no longer refuses it for having missed no check.
    const second = node(["pipeline/sound/sound.mjs", "scene", "--rest", id, "--dry", join(dry, `answers/${id}.json`), "--dry-dir", dry, "--dry-unvoiced", id, "--second", "a wish", "--plan"]);
    expect(second.out).not.toContain("missed no check");
    expect(repoState()).toBe(before);
  }, 240000);
});
