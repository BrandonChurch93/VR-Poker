// The blind description of a kept take of a SOUND (kit/12-SOUND.md, section 6; kit/addenda/006; the manager's calls
// M18 and M19, Dec 2, 2026, 2:19 AM MT). No ElevenLabs call and no credits. A tool that takes audio is given a copy of
// the take under out/work/ with a name that says nothing and a question that names nothing. Its answer is STATED by a
// tool, never a hearing. One description; a failing one is asked twice more; the take fails only if two of three fail.
//
//   node pipeline/sound/described.mjs --file <the kept source file, e.g. beer.cap.take1.wav> --question "<asked>" \
//        --heard "<answer 1>" [--heard "<answer 2>" --heard "<answer 3>"] [--fails "2,3" --why "<what the failing ones name or miss>"]
//   node pipeline/sound/described.mjs --list     the kept takes with no description yet, in the order of M19
//
// It keeps audio/records/sounds-heard.json, writes audio/records/SOUNDS-HEARD.md, puts the description in the row's
// record, and where two of three fail it writes that in the take's ledger row, which makes the take's one remake due
// (the buyer buys it in the order; no more than DESCRIPTION_REMAKE_CAP such remakes before the manager sees the list).
import fs from "node:fs";
import path from "node:path";
import { readLedger, writeLedger, num } from "./lib/ledger.mjs";
import { DESCRIPTION_CHECK, DESCRIBED_MARK } from "./lib/described.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const args = process.argv.slice(2);
const all = (name) => args.flatMap((a, i) => (a === `--${name}` && typeof args[i + 1] === "string" ? [args[i + 1]] : []));
const one = (name) => all(name)[0] ?? null;
const dataFile = path.join(root, "audio/records/sounds-heard.json");
const listFile = path.join(root, "audio/records/SOUNDS-HEARD.md");
const ledgerFile = path.join(root, "audio/LEDGER.csv");
const sounds = JSON.parse(fs.readFileSync(path.join(root, "sound/sounds.json"), "utf8")).sounds;
const data = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, "utf8")) : [];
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
    if (!d.verdict.startsWith("failed")) continue;
    const i = rows.findIndex((r) => r.kind === "sound" && r.note.includes(`kept ${d.file}`));
    if (i < 0 || rows[i].note.includes(DESCRIBED_MARK)) continue;
    rows[i].note = `${rows[i].note}; ${DESCRIBED_MARK} (${d.when}): check not passed: ${DESCRIPTION_CHECK} (two of three fail, ${String(d.why).replace(/;/g, ",")})`;
    wrote++;
    console.log(`${d.file}: its ledger row is marked now: failed two of three blind descriptions.`);
  }
  if (wrote) writeLedger(ledgerFile, rows);
}

const failedOnes = data.filter((d) => d.verdict.startsWith("failed"));
const row = (d) => `| \`${d.file}\` | ${d.sounds_like} | ${d.must_not} | ${d.heard.map((h, i) => `${i + 1}: ${h.heard}${h.fails ? " (FAILS)" : ""}`).join("<br>")} | ${d.why} | ${d.when} |`;
const head = ["| Kept take | The row asks for | Must not be | What the tool says it hears (STATED) | The buyer's reading | Described |", "| --- | --- | --- | --- | --- | --- |"];
const waiting = kept().filter((k) => !data.some((d) => d.file === k.file));
fs.writeFileSync(
  listFile,
  [
    "# Kept takes of the sounds, as a tool describes them",
    "",
    "The blind description of `kit/12-SOUND.md`, section 6 (the manager's calls M18 and M19, Dec 2, 2026).",
    "",
    "- STATED by a tool (`evaluate_audio`, no ElevenLabs credits). It is a model's text, not a hearing. Nobody in the build can hear.",
    "- The tool gets a copy under `out/work/` with a name that says nothing and a question that names nothing. One description; a failing one is asked twice more; a take fails only if two of three fail (`kit/addenda/006`), and is then remade once.",
    "- Written by `node pipeline/sound/described.mjs`.",
    "",
    `## Failed two of three (${failedOnes.length})`,
    "",
    ...(failedOnes.length ? [...head, ...failedOnes.map(row)] : ["None."]),
    "",
    `## Not failed (${data.length - failedOnes.length})`,
    "",
    ...(data.length - failedOnes.length ? [...head, ...data.filter((d) => !d.verdict.startsWith("failed")).map(row)] : ["None."]),
    "",
    `## Kept, not described yet (${waiting.length})`,
    "",
    ...(waiting.length ? waiting.map((k) => `- \`${k.file}\``) : ["None."]),
    "",
  ].join("\n"),
);
console.log(`SOUNDS-HEARD.md: ${failedOnes.length} failed two of three, ${data.length - failedOnes.length} not failed, ${waiting.length} not described yet.`);
