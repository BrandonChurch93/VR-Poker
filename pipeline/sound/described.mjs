// The blind description of a kept take of a SOUND (kit/12-SOUND.md, section 6; kit/addenda/006; the manager's calls
// M18 and M19, Dec 2, 2026, 2:19 AM MT). No ElevenLabs call and no credits. A tool that takes audio is given a copy of
// the take under out/work/ with a name that says nothing and a question that names nothing. Its answer is STATED by a
// tool, never a hearing. One description; a failing one is asked twice more; the take fails only if two of three fail.
//
//   node pipeline/sound/described.mjs --file <the kept source file, e.g. beer.cap.take1.wav> --question "<asked>" \
//        --heard "<answer 1>" [--heard "<answer 2>" --heard "<answer 3>"] [--fails "2,3" --why "<what the failing ones name or miss>"]
//   node pipeline/sound/described.mjs --list     the kept takes with no description yet, in the order of M19
//   node pipeline/sound/described.mjs --batch <file.json>    many takes at once: [{ file, question, asks: [{ heard, c, when }] }],
//        c the buyer's reading of that one answer: "p" passes, "a" names something in must_not, "b" only misses the
//        thing in sounds_like, "n" no description at all (the tool's fault: asked again, then `not run`)
//   node pipeline/sound/described.mjs --apply-held [--dry] [--no-ship]    the letter of the rule for every take whose
//        mark is held (Decision B34): each is marked failed in its ledger row, then `npm run sound -- ship` runs
//
// Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT), until the manager answers: every answer goes on the record; a
// take that fails two of three is written so in its record and in audio/records/DESCRIBED.md (the same rows in
// DESCRIBED.json), its mark is HELD (the ledger row is not touched, so nothing leaves the shipped sets and no remake
// falls due), and it is named to listen to first with the tool's words.
//
// It keeps audio/records/sounds-heard.json, writes audio/records/SOUNDS-HEARD.md, puts the description in the row's
// record, and where two of three fail it writes that in the take's ledger row, which makes the take's one remake due
// (the buyer buys it in the order; no more than DESCRIPTION_REMAKE_CAP such remakes before the manager sees the list).
import fs from "node:fs";
import path from "node:path";
import { readLedger, writeLedger, num } from "./lib/ledger.mjs";
import { spawnSync } from "node:child_process";
import { DESCRIPTION_CHECK, DESCRIBED_MARK, HELD_BY, takeVerdict, applyHeld, describedNote } from "./lib/described.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const all = (name) => args.flatMap((a, i) => (a === `--${name}` && typeof args[i + 1] === "string" ? [args[i + 1]] : []));
const one = (name) => all(name)[0] ?? null;
const dataFile = path.join(root, "audio/records/sounds-heard.json");
const listFile = path.join(root, "audio/records/SOUNDS-HEARD.md");
const tableFile = path.join(root, "audio/records/DESCRIBED.md");
const tableData = path.join(root, "audio/records/DESCRIBED.json");
const ledgerFile = path.join(root, "audio/LEDGER.csv");
const sounds = JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8")).sounds;
let data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : [];
const mtNow = () => new Intl.DateTimeFormat("en-US", { timeZone: "America/Boise", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date()) + " MT";
const rowOf = (file) => sounds.find((s) => file.startsWith(`${s.id}.take`) || file.startsWith(`${s.id}.piece`));
/** The kept takes: the ledger rows that kept a file and whose last word on the checks is a pass. */
const kept = () => {
  const out = [];
  for (const r of readLedger(ledgerFile)) {
    if (r.kind !== "sound" || !(num(r.credits_charged) > 0)) continue;
    const m = /kept ([\w.]+\.wav)/.exec(r.note);
    if (!m || !fs.existsSync(path.join(root, "audio/sfx/source", m[1]))) continue;
    const last = Math.max(r.note.lastIndexOf("checks passed"), -1) > r.note.lastIndexOf("check not passed");
    if (last) out.push({ file: m[1], row: r.row_id, road: /kit\/addenda\/00[78]|Decision B20|M13/.test(r.note) });
  }
  return out;
};

if (args.includes("--list")) {
  const todo = kept().filter((k) => !data.some((d) => d.file === k.file));
  const rank = (k) => (k.file === "beer.cap.take1.wav" ? 0 : k.road ? 1 : 2);
  for (const k of todo.sort((a, b) => rank(a) - rank(b))) console.log(`${k.file}${k.road ? " (passed by a road of addendum 007 or 008)" : ""}`);
  console.error(`${todo.length} kept takes not described yet; ${data.length} described.`);
  process.exit(0);
}

const TOOL = "evaluate_audio (a tool of the workspace; no ElevenLabs credits)";
const pieceOf = (f) => (/\.piece(\d+)/.exec(f) ?? /\.take(\d+)/.exec(f) ?? [])[1] ?? "1";
const askLine = (h, i) => (h.notRun ? `${i + 1}: no description came back ("${h.heard}"): not run, the tool's fault, neither a pass nor a fail` : `${i + 1}: "${h.heard}" (${h.fails ? `FAILS, ${h.half === "a" ? "(a) names something the row must not be" : "(b) misses the thing the row asks for"}` : "does not fail"})`);
/** One take's section in its row's record (written once; a later run does not write it twice). */
const writeRecord = (entry) => {
  const row = sounds.find((x) => x.id === entry.row);
  const rec = path.join(root, "audio/records", `${row.id}.md`);
  const head = `## \`${entry.file}\` described blind by a tool`;
  const failed = entry.verdict.startsWith("failed");
  const reading = failed
    ? `FAILED, two of three: ${entry.why}. ${entry.held ? `The mark is HELD by ${entry.held}: the ledger row is not marked, no remake is bought on this description, the take stays in the shipped sets and is named to listen to first, until the manager has seen \`audio/records/DESCRIBED.md\`. The letter of the rule is one command away: \`node pipeline/sound/described.mjs --apply-held\`` : "The take's one remake is due (kit/addenda/006; M19)"}`
    : `${entry.verdict}${entry.why ? `: ${entry.why}` : ""}`;
  const lines = [`${head} (${entry.when})`, "", `- No call was made and no credits were spent. STATED by a tool (\`evaluate_audio\`), on a copy under \`out/work/\` whose name says nothing. It is a model's text, not a hearing. Asked, one ask a call: "${entry.question}"`, ...entry.heard.map((h, i) => `  - ${askLine(h, i)}${h.when ? `; asked ${h.when}` : ""}`), `- The row asks for: ${row.sounds_like}. It must not be: ${row.must_not ?? "(nothing named)"}.`, `- The buyer's reading of the texts side by side: ${reading}`, `- Listening: UNKNOWN (nobody in the build can hear).`];
  const old = fs.existsSync(rec) ? fs.readFileSync(rec, "utf8") : "";
  if (old.includes(head)) return;
  const mark = old.indexOf("<!-- shipped:");
  fs.writeFileSync(rec, mark >= 0 ? `${old.slice(0, mark)}${lines.join("\n")}\n\n${old.slice(mark)}` : `${old.trimEnd()}\n\n${lines.join("\n")}\n`);
};
const list = (ns) => (ns.length === 1 ? `description ${ns[0]}` : `descriptions ${ns.slice(0, -1).join(", ")} and ${ns.at(-1)}`);
/** The buyer's reading in a sentence, from the reading of each answer. */
const whyOf = (heard, v) => {
  const real = heard.map((h, i) => ({ ...h, n: i + 1 })).filter((h) => !h.notRun);
  const a = real.filter((h) => h.fails && h.half === "a").map((h) => h.n);
  const b = real.filter((h) => h.fails && h.half === "b").map((h) => h.n);
  const ok = real.filter((h) => !h.fails).map((h) => h.n);
  const empty = heard.map((h, i) => (h.notRun ? i + 1 : 0)).filter(Boolean);
  const parts = [];
  if (ok.length) parts.push(`${list(ok)} ${ok.length === 1 ? "names" : "name"} the row's thing or its kind of sound and nothing the row must not be`);
  if (a.length) parts.push(`${list(a)} ${a.length === 1 ? "names" : "name"} something the row must not be`);
  if (b.length) parts.push(`${list(b)} ${b.length === 1 ? "names" : "name"} another thing and ${b.length === 1 ? "misses" : "miss"} what the row asks for`);
  if (empty.length) parts.push(`${empty.length === 1 ? `ask ${empty[0]}` : `asks ${empty.join(", ")}`} came back with no description and ${empty.length === 1 ? "is" : "are"} written not run`);
  if (v.verdict === "not failed" && real.length > 1) parts.push("the first description passes, which is all the rule asks; the others were asked beyond it and are on the record");
  return parts.join("; ");
};

const batchFile = one("batch");
if (batchFile) {
  const batch = JSON.parse(fs.readFileSync(batchFile, "utf8"));
  const keptNow = kept();
  let n = 0;
  for (const b of batch) {
    const row = rowOf(b.file);
    if (!row || !keptNow.some((k) => k.file === b.file) || !b.asks?.length) {
      console.error(`${b.file}: not a kept take with a row and its asks; left out.`);
      continue;
    }
    if (data.some((d) => d.file === b.file)) continue;
    const heard = b.asks.map((x) => (x.c === "n" ? { heard: x.heard, fails: false, notRun: true, when: x.when } : { heard: x.heard, fails: x.c === "a" || x.c === "b", ...(x.c === "p" ? {} : { half: x.c }), when: x.when }));
    const v = takeVerdict(heard);
    const entry = { file: b.file, row: row.id, piece: pieceOf(b.file), sounds_like: row.sounds_like, must_not: row.must_not ?? "", question: b.question ?? "", heard, why: whyOf(heard, v), verdict: v.verdict, ...(v.failed ? { half: v.half, held: HELD_BY } : {}), ...(v.listenFirst ? { listenFirst: true } : {}), tool: TOOL, when: mtNow() };
    data.push(entry);
    writeRecord(entry);
    n++;
  }
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");
  console.log(`${n} takes written from ${batchFile}.`);
}

if (args.includes("--apply-held")) {
  const r = applyHeld(data, readLedger(ledgerFile));
  const held = data.filter((d) => d.held && String(d.verdict).startsWith("failed"));
  console.log(`${held.length} takes failed two of three with the mark held; ${r.marked.length} ledger rows would be marked:`);
  for (const f of r.marked) console.log(`  ${f}`);
  if (args.includes("--dry")) {
    console.log("--dry: nothing was written, and nothing was shipped again.");
    process.exit(0);
  }
  writeLedger(ledgerFile, r.rows);
  data = r.data;
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");
  for (const f of r.marked) {
    const d = data.find((x) => x.file === f);
    const rec = path.join(root, "audio/records", `${d.row}.md`);
    fs.writeFileSync(rec, `${fs.readFileSync(rec, "utf8").trimEnd()}\n\n- \`${f}\`, ${mtNow()}: the held mark was applied (\`node pipeline/sound/described.mjs --apply-held\`): its ledger row says failed two of three blind descriptions, and its one remake is due (kit/addenda/006; M19).\n`);
  }
  console.log(`${r.marked.length} ledger rows marked.`);
}

const file = one("file");
if (file) {
  const row = rowOf(file);
  const heard = all("heard");
  if (!row || !heard.length || !fs.existsSync(path.join(root, "audio/sfx/source", file))) {
    console.error('Needs --file <a kept source file under audio/sfx/source> and one or three --heard "<the tool\'s answer>".');
    process.exit(1);
  }
  const fails = (one("fails") ?? "").split(",").map((n) => Number(n.trim())).filter((n) => n >= 1);
  if (fails.length && heard.length !== 3) {
    console.error("A failing description is asked twice more (kit/addenda/006): give three --heard.");
    process.exit(1);
  }
  const failed = fails.length >= 2;
  const entry = { file, row: row.id, sounds_like: row.sounds_like, must_not: row.must_not ?? "", question: one("question") ?? "", heard: heard.map((h, i) => ({ heard: h, fails: fails.includes(i + 1) })), why: one("why") ?? "", verdict: failed ? "failed: two of three" : "not failed", tool: "evaluate_audio (a tool of the workspace; no ElevenLabs credits)", when: mtNow() };
  const at = data.findIndex((d) => d.file === file);
  if (at >= 0) data[at] = entry;
  else data.push(entry);
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 1) + "\n");
  // The row's record.
  const rec = path.join(root, "audio/records", `${row.id}.md`);
  const head = `## \`${file}\` described blind by a tool`;
  const lines = [`${head} (${entry.when})`, "", `- No call was made and no credits were spent. STATED by a tool (\`evaluate_audio\`), on a copy under \`out/work/\` whose name says nothing. It is a model's text, not a hearing. Asked: "${entry.question}"`, ...entry.heard.map((h, i) => `  - ${i + 1}: "${h.heard}"${heard.length > 1 || fails.length ? (h.fails ? " (FAILS)" : " (does not fail)") : ""}`), `- The row asks for: ${row.sounds_like}. It must not be: ${row.must_not ?? "(nothing named)"}.`, `- The buyer's reading of the texts side by side: ${failed ? `FAILED, two of three: ${entry.why}. ${/\.remake\.wav$/.test(entry.file ?? "") ? "This file was the one remake: the row ships nothing of this take and is with the manager; no further call is made for it (kit/12-SOUND.md, section 6; kit/addenda/008)" : "The take's one remake is due (kit/addenda/006; M19)"}` : `not failed${entry.why ? `: ${entry.why}` : ""}`}`, `- Listening: UNKNOWN (nobody in the build can hear).`];
  const old = fs.existsSync(rec) ? fs.readFileSync(rec, "utf8") : "";
  if (!old.includes(head)) {
    const mark = old.indexOf("<!-- shipped:");
    fs.writeFileSync(rec, mark >= 0 ? `${old.slice(0, mark)}${lines.join("\n")}\n\n${old.slice(mark)}` : `${old.trimEnd()}\n\n${lines.join("\n")}\n`);
  }
  // The ledger: a failed description is the last word on the take's checks.
  if (failed) {
    const rows = readLedger(ledgerFile);
    const i = rows.findIndex((r) => r.kind === "sound" && r.note.includes(`kept ${file}`));
    if (i >= 0 && !rows[i].note.includes(DESCRIBED_MARK)) {
      rows[i].note = `${rows[i].note}; ${DESCRIBED_MARK} (${entry.when}): check not passed: ${DESCRIPTION_CHECK} (two of three fail, ${entry.why.replace(/;/g, ",")})`;
      writeLedger(ledgerFile, rows);
    }
  }
  console.log(`${file}: ${entry.verdict}.`);
}

// Every take that failed two of three has that written in its own ledger row. MEASURED Dec 2, 2026: the remake of
// beer.cap take 1 failed two of three and its row was not marked, because the row's note already held the words
// "blind description" as the reason it was bought, and the test above looked for those words. A remake's row
// is marked like any other (the lead's ruling B, Dec 2, 2026, 2:50 AM MT).
{
  const rows = readLedger(ledgerFile);
  let wrote = 0;
  for (const d of data) {
    if (!d.verdict.startsWith("failed") || d.held) continue;
    const i = rows.findIndex((r) => r.kind === "sound" && r.note.includes(`kept ${d.file}`));
    if (i < 0 || rows[i].note.includes(DESCRIBED_MARK)) continue;
    rows[i].note = `${rows[i].note}; ${DESCRIBED_MARK} (${d.when}): check not passed: ${DESCRIPTION_CHECK} (two of three fail, ${String(d.why).replace(/;/g, ",")})`;
    wrote++;
    console.log(`${d.file}: its ledger row is marked now: failed two of three blind descriptions.`);
  }
  if (wrote) writeLedger(ledgerFile, rows);
}

const isFailed = (d) => d.verdict.startsWith("failed");
const marked = data.filter((d) => isFailed(d) && !d.held);
const held = data.filter((d) => isFailed(d) && d.held);
const oneOfThree = data.filter((d) => d.verdict === "not failed: one fail of three");
const firstAsk = data.filter((d) => d.verdict === "not failed");
const notRun = data.filter((d) => d.verdict === "not run");
const notDecided = data.filter((d) => d.verdict.startsWith("not decided"));
const cell = (t) => String(t ?? "").replace(/\|/g, "/").replace(/\s*\n\s*/g, " ");
const asksCell = (d) => d.heard.map((h, i) => (h.notRun ? `${i + 1}: no description came back ("${cell(h.heard)}"): not run` : `${i + 1}: ${cell(h.heard)}${h.fails ? ` (FAILS${h.half ? ` ${h.half}` : ""})` : ""}`)).join("<br>");
const row = (d) => `| \`${d.file}\` | ${d.sounds_like} | ${d.must_not} | ${asksCell(d)} | ${cell(d.why)} | ${d.when} |`;
const head = ["| Kept take | The row asks for | Must not be | What the tool says it hears (STATED) | The buyer's reading | Described |", "| --- | --- | --- | --- | --- | --- |"];
const section = (title, rows, lead = []) => [`## ${title} (${rows.length})`, "", ...(rows.length ? [...lead, ...head, ...rows.map(row)] : ["None."]), ""];
const waiting = kept().filter((k) => !data.some((d) => d.file === k.file));
const emptyAsks = data.reduce((t, d) => t + d.heard.filter((h) => h.notRun).length, 0);
fs.writeFileSync(
  listFile,
  [
    "# Kept takes of the sounds, as a tool describes them",
    "",
    "The blind description of `kit/12-SOUND.md`, section 6 (the manager's calls M18 and M19, Dec 2, 2026; the lead's Decision B34, Dec 2, 2026, 3:22 AM MT).",
    "",
    "- STATED by a tool (`evaluate_audio`, no ElevenLabs credits). It is a model's text, not a hearing. Nobody in the build can hear.",
    "- The tool gets a copy under `out/work/` with a name that says nothing and a question that names nothing, one ask a call. One description; a failing one is asked twice more; a take fails only if two of three fail (`kit/addenda/006`).",
    "- The buyer's reading of one answer: it passes if it names the row's thing, or its kind of sound in general words, and nothing the row must not be. It fails (a) if it names something in the row's `must_not`, and (b) if it names another thing and so misses the thing in `sounds_like`.",
    "- An ask that comes back with no description at all (\"No audio file was provided\", \"Nothing\", \"Silence\") for a file that measures as not silent is the tool's fault and not a description (B34, point 2): it is asked again, and written `not run` where it stays empty. It is neither a pass nor a fail.",
    `- Decision B34: a take that fails two of three is written so here, in its row's record and in \`audio/records/DESCRIBED.md\`; its mark is HELD until the manager has seen that table: no ledger row is marked, no remake is bought on a description alone, the take stays in the shipped sets and is named to listen to first. The letter of the rule is one command away: \`node pipeline/sound/described.mjs --apply-held\`.`,
    "- Written by `node pipeline/sound/described.mjs`.",
    "",
    `Counts: ${data.length} takes described; ${firstAsk.length} not failed at the first ask; ${oneOfThree.length} not failed with one fail of three; ${held.length} failed two of three with the mark held (${held.filter((d) => d.half === "a").length} name something in \`must_not\`, ${held.filter((d) => d.half === "b").length} only miss the thing in \`sounds_like\`); ${marked.length} failed two of three and marked; ${notRun.length} not run; ${notDecided.length} not decided; ${waiting.length} not described yet. Asks that came back with no description: ${emptyAsks}.`,
    "",
    ...section("Failed two of three, marked in the ledger", marked),
    ...section("Failed two of three, the mark held (Decision B34)", held),
    ...section("Not failed: described three times and failed once (to listen to first)", oneOfThree),
    ...section("Not run: every ask came back with no description", notRun),
    ...section("Not decided: an ask was not run", notDecided),
    ...section("Not failed at the first ask", firstAsk),
    `## Kept, not described yet (${waiting.length})`,
    "",
    ...(waiting.length ? waiting.map((k) => `- \`${k.file}\``) : ["None."]),
    "",
  ].join("\n"),
);

// The table for the manager (B34, point 3): the takes that fail two of three with the mark held, and the same rows as JSON.
{
  const rows = held.map((d) => ({ file: d.file, row: d.row, piece: d.piece ?? pieceOf(d.file), sounds_like: d.sounds_like, must_not: d.must_not, asks: d.heard.map((h) => ({ heard: h.heard, reading: h.notRun ? "not run" : h.fails ? `fails (${h.half})` : "does not fail", when: h.when ?? null })), half: d.half, why: d.why, described: d.when, held: d.held }));
  const counts = { takesDescribed: data.length, notFailedAtTheFirstAsk: firstAsk.length, notFailedOneFailOfThree: oneOfThree.length, failedTwoOfThreeHeld: held.length, failedNamesAMustNot_a: held.filter((d) => d.half === "a").length, failedOnlyMissesSoundsLike_b: held.filter((d) => d.half === "b").length, failedTwoOfThreeMarked: marked.length, notRun: notRun.length, notDecided: notDecided.length, notDescribedYet: waiting.length, asksWithNoDescription: emptyAsks };
  fs.writeFileSync(tableData, JSON.stringify({ note: "The kept takes that fail two of three blind descriptions, with the mark held (Decision B34). STATED by a tool, not a hearing. Written by node pipeline/sound/described.mjs; the marks are applied by `node pipeline/sound/described.mjs --apply-held`.", counts, rows }, null, 1) + "\n");
  const byRow = new Map();
  for (const r of rows) byRow.set(r.row, [...(byRow.get(r.row) ?? []), r]);
  const keeps = (id) => sounds.find((x) => x.id === id)?.keep ?? 1;
  fs.writeFileSync(
    tableFile,
    [
      "# The takes that fail two of three blind descriptions: the table for the manager",
      "",
      `Decision B34 (the lead, Dec 2, 2026, 3:22 AM MT). Every answer of every take is in \`audio/records/SOUNDS-HEARD.md\` and \`audio/records/sounds-heard.json\`; this file holds only the takes that fail two of three. The same rows as data: \`audio/records/DESCRIBED.json\`.`,
      "",
      "- STATED by a tool (`evaluate_audio`, no ElevenLabs credits), on a copy whose name says nothing, asked with a question that names nothing, one ask a call. A model's text, not a hearing. Nobody in the build can hear, and Brandon has not heard any of these.",
      "- The rule (`kit/12-SOUND.md`, section 6; `kit/addenda/006`): a description that names something in `must_not`, or misses the thing in `sounds_like`, fails; a take fails only if two of three fail; it is then remade once. M19: no more than ten remakes on a description alone before the manager has seen the list; 1 is used (`beer.cap`).",
      "- Which half of the rule: (a) a failing description names something in the row's `must_not`; (b) the failing descriptions only miss the thing in `sounds_like` (they name another thing).",
      "- What is held until the manager answers: no ledger row of these takes is marked, no remake is bought on a description alone, every take stays in the shipped sets and is named to listen to first with the tool's words.",
      "- To apply the letter (every take of this table marked failed in its ledger row, its one remake due, and the sets shipped again, where a row with a marked piece ships nothing until it is remade): `node pipeline/sound/described.mjs --apply-held`. To see what it would mark and write nothing: `node pipeline/sound/described.mjs --apply-held --dry`.",
      "",
      "## Counts",
      "",
      `- Takes described: ${counts.takesDescribed} (of them ${marked.length} failed and marked before this decision: \`beer.cap\`, the lead's ruling B).`,
      `- Not failed at the first ask: ${counts.notFailedAtTheFirstAsk}.`,
      `- Not failed, with one fail of three (to listen to first): ${counts.notFailedOneFailOfThree}.`,
      `- Failed two of three, in this table: ${counts.failedTwoOfThreeHeld}. (a) names something in \`must_not\`: ${counts.failedNamesAMustNot_a}. (b) only misses the thing in \`sounds_like\`: ${counts.failedOnlyMissesSoundsLike_b}.`,
      `- Not run (every ask came back with no description): ${counts.notRun}. Not decided (fewer than three descriptions came back and fewer than two fail): ${counts.notDecided}.`,
      `- Single asks that came back with no description for a file that measures as not silent: ${counts.asksWithNoDescription}.`,
      `- Rows of \`sound/sounds.json\` with at least one take in this table: ${byRow.size}. If the letter were applied, the rows that would ship nothing until remade (a row bought one event a call with a marked piece, or a row whose every kept take is marked) are named by \`--apply-held --dry\` and then by \`npm run sound -- ship\`.`,
      "",
      `## The table (${rows.length})`,
      "",
      "| Row | Piece | Kept take | The row asks for (`sounds_like`) | Must not be (`must_not`) | The three answers (STATED by the tool) | Half |",
      "| --- | --- | --- | --- | --- | --- | --- |",
      ...rows.map((r) => `| \`${r.row}\` (keeps ${keeps(r.row)}) | ${r.piece} | \`${r.file}\` | ${r.sounds_like} | ${r.must_not || "(nothing named)"} | ${asksCell(data.find((d) => d.file === r.file))} | (${r.half}) |`),
      "",
    ].join("\n"),
  );
}
console.log(`SOUNDS-HEARD.md: ${data.length} described; ${firstAsk.length} not failed at the first ask, ${oneOfThree.length} one fail of three, ${held.length} failed two of three and held, ${marked.length} failed and marked, ${notRun.length} not run, ${notDecided.length} not decided, ${waiting.length} not described yet.`);

// The letter, after the marks: the sets are shipped again (a row with a marked piece ships nothing until it is remade).
if (args.includes("--apply-held") && !args.includes("--no-ship")) {
  const r = spawnSync("node", [path.join(root, "pipeline/sound/sound.mjs"), "ship"], { cwd: root, stdio: "inherit" });
  process.exit(r.status ?? 1);
}
