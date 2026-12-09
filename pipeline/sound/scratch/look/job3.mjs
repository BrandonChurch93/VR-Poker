import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`).catch(() => ({}));
const { restNow } = await import(`${root}/pipeline/sound/restplan.mjs`);
process.chdir(root);
const now = restNow();
const rows = now.ledger.filter(isRest9Row);
const num = (x) => Number(x);
const from = process.argv[2] ? Number(process.argv[2]) : 0; // total_after strictly above
let calls = 0, credits = 0, bought = new Set(), notKeptCalls = [], notKeptCredits = 0, cut = [];
const says = (n) => { const a = n.lastIndexOf("checks passed"), b = n.lastIndexOf("check not passed"); return a < 0 && b < 0 ? "none" : a > b ? "passed" : "not passed"; };
const cols = Object.keys(rows[0]);
for (const r of rows) {
  const tot = num(r.total_after ?? r.total ?? r[cols[7]]);
  if (!(tot > from)) continue;
  const ch = num(r.credits_charged);
  if (!ch) continue;
  calls++; credits += ch;
  const m = /\(([A-Z][^()]*)\)/.exec(r.note.replace(/\(kit[^)]*\)/, ""));
  const ids = m ? m[1].split(" ").filter((x) => /^[A-H]\d+\./.test(x)) : [r.piece ?? r[cols[1]]];
  for (const id of ids) bought.add(id);
  if (says(r.note) === "not passed") { notKeptCalls.push(`${r.piece ?? r[cols[1]]} ${ch}`); notKeptCredits += ch; }
}
const has = (id) => fs.existsSync(`public/audio/mp3/voice/${id}.mp3`);
const kept = [...bought].filter(has), not = [...bought].filter((id) => !has(id));
console.log(`cols ${cols.join(",")}`);
console.log(`calls ${calls}; credits ${credits}; rows bought ${bought.size}; with a file ${kept.length}; without ${not.length}: ${not.join(" ")}`);
console.log(`calls whose check did not pass: ${notKeptCalls.length}, ${notKeptCredits} credits: ${notKeptCalls.join("; ")}`);
const lines = now.lines; const voiced = now.voiced;
console.log(`voice rows with a file ${[...voiced].length} of ${lines.length}`);
const { shareVoiced } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
for (const run of ["first", "later", "doing"]) { const s = shareVoiced(now.table.rows, voiced, run); console.log(run, JSON.stringify(s).slice(0, 200)); }
{
  const mine = new Set([...bought]);
  const before = new Set([...voiced].filter((id) => !mine.has(id)));
  for (const run of ["first", "later", "doing"]) { const s = shareVoiced(now.table.rows, before, run); console.log("without this span's rows", run, (s.share * 100).toFixed(1)); }
  const lf = JSON.parse(fs.readFileSync("pipeline/sound/reports/listen-first-job3.json", "utf8"));
  const second = lf.list.filter((r) => r.reasons.some((x) => x.startsWith("the words were placed by a second way"))).map((r) => r.id);
  const wordless = kept.filter((id) => /^F1\.|\.r\d/.test(id));
  console.log(`job rows with a file ${lf.withFile}; listen-first ${lf.rows}; placed by a hearing ${second.length}: ${second.join(" ")}; wordless among kept ${wordless.join(" ")}`);
  const pl = now.lines.filter((l) => !voiced.has(l.id));
  console.log(`rows without a voice now ${pl.length}`);
}
