import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`);
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const lines = JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8"));
const L = new Map((Array.isArray(lines) ? lines : lines.lines).map((l) => [l.id, l]));
const plan = JSON.parse(fs.readFileSync(`${root}/pipeline/sound/rest/plan.json`, "utf8"));
const all = readLedger(`${root}/audio/LEDGER.csv`);
const rows = all.filter(isRest9Row);
const from = Number(process.argv[2] ?? 0);
let n = 0, planned = 0, charged = 0, passN = 0, missN = 0;
const out = [];
for (const r of rows) {
  const c = Number(r.credits_charged);
  if (!(c > 0)) { out.push(`   (no call) ${r.time_mt.replace("Dec 5, 2026, ", "")} ${r.row_id}: ${r.note.slice(0, 150)}`); continue; }
  n++;
  planned += Number(r.planned_credits); charged += c;
  const note = r.note;
  const pass = note.lastIndexOf("checks passed") > Math.max(note.lastIndexOf("check not passed"), note.lastIndexOf("CHECK NOT PASSED"));
  pass ? passN++ : missN++;
  let ids = [r.row_id];
  const m = note.match(/rows? ([A-Z0-9., r]+?)(;|\)|$)/);
  const l = L.get(r.row_id);
  let words = l ? `${l.speaker}: "${l.spoken ?? l.text}"` : (note.match(/of the piece [^;]*/)?.[0] ?? "") ;
  if (!l) { const k = note.match(/kept ([^;]*)/)?.[1] ?? ""; words = `scene; ${note.slice(note.indexOf("take 1"), note.indexOf("take 1") + 220)}`; }
  if (n > from) out.push(`${n}. ${r.time_mt.replace("Dec 5, 2026, ", "").replace(" MT", "")} ${r.row_id} | ${words} | plan ${r.planned_credits}, charged ${c}, total ${r.running_total} | ${pass ? "passed" : "MISSED: " + (note.match(/check not passed: (.*)$/i)?.[1] ?? note.slice(-200)).slice(0, 200)}`);
}
console.log(out.join("\n"));
console.log(`calls ${n}; planned ${planned}; charged ${charged}; passed ${passN}; missed ${missN}; over plan: ${rows.filter((r) => Number(r.credits_charged) > Number(r.planned_credits)).length}`);
