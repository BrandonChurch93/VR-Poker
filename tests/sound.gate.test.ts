// The Phase 5 gate's table (pipeline/sound/gate.mjs; `node pipeline/sound/sound.mjs gate`).
//
// The command is run once, as a command, with `--out` so that it writes a folder of this test's own and never the
// repo's record. Each number the table prints is then counted again here, by this file's own few lines, from the
// same files the gate reads: the sound list, the review set, the game's list, the ledger. No call is made.
// Nothing here says how a sound is heard.
import { beforeAll, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// @ts-expect-error plain .mjs modules, no types
import { thirdHoldOf } from "../pipeline/sound/lib/thirdhold.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const J = (f: string) => JSON.parse(readFileSync(join(root, f), "utf8"));
const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex");
const record = join(root, "audio/records/PHASE5-GATE.md");
const work = join(root, "out/work/sound/gate-test");
const outFile = join(work, "PHASE5-GATE.md");

const sounds = J("sound/sounds.json").sounds as { id: string; group: string; kind: string; keep: number; takes: number }[];
const review = J("script/review_set.json") as { pieces: { ids: string[] }[] };
const m = J("public/audio/manifest.json");
const config = J("config/showcase.json");

/** A CSV text as rows of cells. A cell in double quotes may hold commas and line ends; "" inside it is one quote. */
const csvRows = (text: string) => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
};

/** The ledger, read here by this file's own reader: the first line names the columns. */
const ledger = (() => {
  const all = csvRows(readFileSync(join(root, "audio/LEDGER.csv"), "utf8"));
  const cols = all[0];
  const rows = all.slice(1);
  const charged = cols.indexOf("credits_charged");
  const total = cols.indexOf("running_total");
  const id = cols.indexOf("row_id");
  const kind = cols.indexOf("kind");
  const note = cols.indexOf("note");
  const notes = rows.filter((r) => r[kind] === "sound" && Number(r[charged]) > 0).map((r) => ({ id: r[id], note: r[note], charged: Number(r[charged]) }));
  return { notes, count: rows.length, charged: rows.reduce((a, r) => a + (Number(r[charged]) || 0), 0), last: Number(rows[rows.length - 1][total]), cols, width: rows.every((r) => r.length === cols.length), soundIds: new Set(rows.filter((r) => r[kind] === "sound").map((r) => r[id])) };
})();

let run = { code: -1 as number | null, out: "", err: "" };
let before = "";
let after = "";

beforeAll(() => {
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  before = sha(record);
  const r = spawnSync("node", ["pipeline/sound/sound.mjs", "gate", "--out", outFile], { cwd: root, encoding: "utf8", timeout: 120000 });
  run = { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
  after = sha(record);
}, 150000);

/** The numbers of the table's row that starts with `label`, in the order they are printed. */
const cells = (label: string) => {
  const line = run.out.split("\n").find((l) => l.startsWith(`| ${label}`));
  expect(line, `the table has a row "${label}"`).toBeTruthy();
  return line!.split("|").slice(2, -1).map((c) => c.trim());
};

describe("the Phase 5 gate's table, counted again", () => {
  it("runs with no call, exits 0, writes where --out says and leaves the repo's record as it was", () => {
    expect(run.err).toBe("");
    expect(run.code).toBe(0);
    expect(existsSync(outFile)).toBe(true);
    expect(readFileSync(outFile, "utf8")).toBe(run.out);
    expect(after).toBe(before);
  });

  it("the ledger's columns are the ones this test reads", () => {
    expect(ledger.cols).toContain("credits_charged");
    expect(ledger.cols).toContain("running_total");
    expect(ledger.cols).toContain("row_id");
    expect(ledger.cols).toContain("kind");
    expect(ledger.width, "every row has as many cells as the first line has names").toBe(true);
  });

  it("section 1: the rows above the stop and what ships of them", () => {
    const above = sounds.filter((s) => s.group !== "shop");
    const pieces = (id: string) => (m.items[id]?.pieces ?? []).length;
    const asked = (s: { kind: string; keep: number; takes: number }) => (s.kind === "perf" ? s.keep : s.takes);
    const withFile = above.filter((s) => pieces(s.id) > 0).length;
    const whole = above.filter((s) => pieces(s.id) >= asked(s)).length;
    const short = above.filter((s) => pieces(s.id) > 0 && pieces(s.id) < asked(s));
    const none = above.filter((s) => pieces(s.id) === 0);
    expect(cells("Sounds, every group but `shop`")).toEqual([String(above.length), String(withFile), String(whole), String(short.length), String(none.length)]);
    for (const s of short) expect(run.out).toContain(`- Short: \`${s.id}\` ships ${pieces(s.id)} of ${asked(s)}`);
    for (const s of none) expect(run.out).toContain(`- None: \`${s.id}\`.`);

    const ids = review.pieces.flatMap((p) => p.ids);
    const voiced = new Set((m.record.voice as { id: string }[]).map((e) => e.id));
    const shipped = ids.filter((id) => voiced.has(id)).length;
    expect(cells(`Review talking, rows of the ${review.pieces.length} pieces`)).toEqual([String(ids.length), String(shipped), String(shipped), "0", String(ids.length - shipped)]);
    expect(run.out).toContain(`- Shipped files a set: ${m.record.sfx.length} sound files, ${m.record.voice.length} voice files, ${(m.record.music ?? []).length} music files.`);
  });

  it("section 2: the buy menu's rows that wait, their calls and seconds, and the sums of the per-row table", () => {
    const shop = sounds.filter((s) => s.group === "shop");
    const head = run.out.match(/group `shop`\): (\d+) rows of (\d+), (\d+) calls .*?, ([\d.]+) s\./);
    expect(head, "the line of the buy menu's sounds").toBeTruthy();
    expect(Number(head![2])).toBe(shop.length);
    // A call of a row is through when the ledger holds a paid row for that take or piece whose note ends on
    // "checks passed" (the last word on its checks). A row waits while one of its calls is not through: a row of
    // two pieces with one bought still waits, with one call. Counted here from the ledger's notes, by this file.
    const calls = (s: (typeof shop)[number]) => (s.kind === "perf" && s.keep > 1 ? s.keep : s.takes);
    const label = (s: (typeof shop)[number]) => (s.kind === "perf" && s.keep > 1 ? "piece" : "take");
    const passed = (n: string) => n.lastIndexOf("checks passed") > n.lastIndexOf("check not passed");
    // A third take on the lead's word (its note begins "third take of the row") is read with the row's first take.
    // One the lead holds (pipeline/sound/lib/thirdhold.mjs; B3628: rocket.launch) is not through though its note
    // says the checks passed: nothing of it ships, and its credits are counted with the held.
    const isThird = (n: string) => /^third take of the row\b/.test(n);
    const mine = (s: (typeof shop)[number], n: number) => ledger.notes.filter((r) => r.id === s.id && (new RegExp(`\\b${label(s)} ${n} of\\b`).test(r.note) || (label(s) === "take" && n === 1 && isThird(r.note))));
    const isRemake = (n: string) => /^remake of (take|piece)/.test(n);
    const isThrough = (s: (typeof shop)[number], n: number) => mine(s, n).some((r) => passed(r.note) && !(isThird(r.note) && thirdHoldOf(s.id, n)));
    // Held for good: the take and its one remake are both paid for and neither passed. No call is owed for it.
    const isHeld = (s: (typeof shop)[number], n: number) => !isThrough(s, n) && mine(s, n).some((r) => !isRemake(r.note) && !isThird(r.note)) && mine(s, n).some((r) => isRemake(r.note));
    const numbers = (s: (typeof shop)[number]) => Array.from({ length: calls(s) }, (_, i) => i + 1);
    const owed = (s: (typeof shop)[number]) => numbers(s).filter((n) => !isThrough(s, n) && !isHeld(s, n)).length;
    const waits = shop.filter((s) => owed(s) > 0);
    expect(Number(head![1])).toBe(waits.length);
    expect(Number(head![3])).toBe(waits.reduce((a, s) => a + owed(s), 0));
    if (ledger.notes.every((r) => !shop.some((s) => s.id === r.id))) expect(Number(head![3])).toBe(shop.reduce((a, s) => a + calls(s), 0));
    // Every held row is named as held and waiting, with its takes, what it cost, and whether it ships a file all the same.
    const held = shop.flatMap((s) => numbers(s).filter((n) => isHeld(s, n)).map((n) => ({ s, n, cost: mine(s, n).reduce((a, r) => a + r.charged, 0) })));
    const heldRows = [...new Set(held.map((h) => h.s.id))];
    const heldLine = run.out.match(/Held and waiting in the buy menu's sounds: (\d+) rows? \((\d+) takes?\), (\d+) credits spent on them\./);
    expect(heldLine, "the line of the held rows").toBeTruthy();
    expect(Number(heldLine![1])).toBe(heldRows.length);
    expect(Number(heldLine![2])).toBe(held.length);
    expect(Number(heldLine![3])).toBe(held.reduce((a, h) => a + h.cost, 0));
    // The manager's word (M48): a held row is logged as waiting, for the manager's word, with its cost.
    for (const id of heldRows) {
      const mineHeld = held.filter((h) => h.s.id === id);
      const line = run.out.split("\n").find((l) => l.startsWith(`  - \`${id}\`: held and waiting for the manager's word;`));
      expect(line, `${id} is named as held and waiting`).toBeTruthy();
      for (const h of mineHeld) expect(line).toContain(`take ${h.n}: `);
      expect(line).toContain(`no call owed until then; cost ${mineHeld.reduce((a, h) => a + h.cost, 0)} credits.`);
      const ships = (m.items[id]?.pieces ?? []).length;
      expect(line).toContain(ships ? `The row ships ${ships} ` : "No file of the row ships.");
    }
    // No row is said to wait and to be held at once.
    for (const h of held) if (owed(h.s) === 0) expect(run.out).not.toContain(`| \`${h.s.id}\` | ${h.s.kind} |`);

    // The per-row table adds up to the two lines above it.
    const start = run.out.indexOf("| Row | Kind | Calls |");
    const table = run.out.slice(start).split("\n\n")[0].split("\n").slice(2).map((l) => l.split("|").slice(1, -1).map((c) => c.trim()));
    expect(table.length).toBe(Number(head![1]));
    const sum = (i: number) => table.reduce((a, r) => a + Number(r[i]), 0);
    expect(sum(2)).toBe(Number(head![3]));
    expect(sum(3)).toBeCloseTo(Number(head![4]), 6);
    const measured = run.out.match(/At the measured price, ([\d.]+) credits a second \(the ledger\): (\d+) credits\. Projection: (\d+) \+ (\d+) = (\d+) of (\d+)\./);
    const stated = run.out.match(/At the stated price, ([\d.]+) credits a second .*?: (\d+) credits\. Projection: (\d+) \+ (\d+) = (\d+) of (\d+)\./);
    expect(measured && stated).toBeTruthy();
    expect(sum(4)).toBe(Number(measured![2]));
    expect(sum(5)).toBe(Number(stated![2]));
    expect(Number(stated![1])).toBe(config.elevenlabs.statedPrices.soundCreditsPerSecond);
    for (const p of [measured!, stated!]) {
      expect(Number(p[3])).toBe(ledger.charged);
      expect(Number(p[4])).toBe(Number(p[2]));
      expect(Number(p[5])).toBe(ledger.charged + Number(p[2]));
      expect(Number(p[6])).toBe(config.elevenlabs.authorizedCredits);
    }
    // It names the hour of the manager's call M7, and that the lead's written word is needed.
    expect(run.out).toContain("Not bought before Dec 2, 2026, 10:00 AM MT (STATED: the manager's call M7) and only on the lead's written word.");
  });

  it("section 3: the counts of shipped files and of files read back", () => {
    const sfx = m.record.sfx as { id: string; row: string; take_file: string; kind: string; machineChecks: string; files?: Record<string, { readBack?: { pass?: boolean } }> }[];
    const voice = m.record.voice as { id: string; files?: Record<string, { readBack?: { pass?: boolean } }>; timing?: { passed?: boolean } }[];
    const takes = new Set(sfx.map((e) => e.take_file)).size;
    const rows = new Set(sfx.map((e) => e.row)).size;
    const files = [...sfx, ...voice].flatMap((e) => Object.values(e.files ?? {}));
    expect(run.out).toContain(`Kept takes that ship: ${takes} source files of ${rows} rows; shipped files read: ${files.length} (two sets).`);
    const readBack = files.filter((f) => f.readBack?.pass === true).length;
    expect(cells("The file that ships is read back from disk")[0]).toBe(`${readBack} of ${files.length}`);
    const passed = sfx.filter((e) => e.machineChecks === "passed").length;
    expect(cells("The manifest says the shipped piece's machine checks are passed")[0]).toBe(`${passed} of ${sfx.length}`);
    const loops = sfx.filter((e) => e.kind === "loop").length;
    expect(cells("Loops: the join passes on the take")[0]).toMatch(new RegExp(`^\\d+ of ${loops}$`));
    const timed = voice.filter((e) => e.timing).length;
    const timedPassed = voice.filter((e) => e.timing?.passed === true).length;
    expect(cells("Voice: the timing check on the record")[0]).toBe(`${timed} of ${voice.length} recorded; ${timedPassed} passed`);
    // A voice row whose timing did not pass is named, never dropped from the table.
    for (const e of voice.filter((v) => v.timing?.passed !== true)) expect(cells("Voice: the timing check on the record")[1]).toContain(e.id);
  });

  it("section 4: the ledger's rows, its sum and its last running total, against the cap", () => {
    expect(run.out).toContain(`- Rows (calls): ${ledger.count}. Credits charged, summed row by row: ${ledger.charged}. The last row's running total: ${ledger.last}. `);
    expect(ledger.charged).toBe(ledger.last);
    expect(run.out).toContain("They agree.");
    expect(run.out).not.toContain("THEY DIFFER");
    expect(config.elevenlabs.authorizedCredits).toBe(26400);
    expect(config.elevenlabs.paidCallsOpen).toBe(false);
    expect(ledger.charged).toBeLessThanOrEqual(config.elevenlabs.authorizedCredits);
    expect(run.out).toContain("Explicitly authorized: 26400; at or under it.");
    expect(run.out).not.toContain("OVER IT by");
    expect(run.out).toContain("Paid generation: closed.");
    const notKept = run.out.match(/by the buying command's own count: (\d+) of the (\d+) spent, in (\d+) ledger rows\./);
    expect(notKept).toBeTruthy();
    expect(Number(notKept![2])).toBe(ledger.charged);
    expect(Number(notKept![1])).toBeLessThan(ledger.charged);
  });

  it("sections 5 and 6: the music lines and the list of things to listen to first", () => {
    const music = (m.record.music ?? []) as { title: string }[];
    const credits = readFileSync(join(root, "CREDITS.md"), "utf8");
    const named = music.filter((x) => x.title && credits.includes(x.title)).length;
    expect(run.out).toContain(`- \`CREDITS.md\` names ${named} of the ${music.length} shipped music files by title`);
    const lf = (m.listenFirst ?? []) as { id: string; order: string }[];
    expect(run.out).toContain(`\n${lf.length} entries. By their order:`);
    const tail = run.out.slice(run.out.indexOf("## 6."));
    const counts = [...tail.matchAll(/^- (\d+): /gm)].map((x) => Number(x[1]));
    expect(counts.reduce((a, b) => a + b, 0)).toBe(lf.length);
    for (const x of lf) expect(tail).toContain(`\`${x.id}\``);
  });

  it("says of no file how it is heard: listening is UNKNOWN", () => {
    expect(run.out).toContain("Nobody in the build has heard a file: listening is UNKNOWN for every one of them.");
  });

  it("the repo's record is this run's table, but for the line that holds the time", () => {
    const body = (t: string) => t.split("\n").slice(1).join("\n");
    expect(body(readFileSync(record, "utf8")), "audio/records/PHASE5-GATE.md is stale: run `node pipeline/sound/sound.mjs gate` and commit it").toBe(body(run.out));
  });
});
