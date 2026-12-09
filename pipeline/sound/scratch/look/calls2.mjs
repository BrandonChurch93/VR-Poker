import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const { readLedger } = await import(`${root}/pipeline/sound/lib/ledger.mjs`);
const { isRest9Row } = await import(`${root}/pipeline/sound/lib/rest.mjs`);
const lines = JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8"));
const L = new Map((Array.isArray(lines) ? lines : lines.lines).map((l) => [l.id, l]));
const rows = readLedger(`${root}/audio/LEDGER.csv`).filter(isRest9Row).filter((r) => Number(r.credits_charged) > 0);
const sp = { Sal: "S", Vince: "V", Donnie: "D" };
let n = 0;
const out = [];
for (const r of rows) {
  n++;
  const note = r.note;
  const pass = note.lastIndexOf("checks passed") > Math.max(note.lastIndexOf("check not passed"), note.lastIndexOf("CHECK NOT PASSED"));
  const m27 = /cut again with no call/.test(note) || fs.existsSync(`${root}/audio/voice/cuts/other/${r.row_id}.wav`);
  const l = L.get(r.row_id);
  let words;
  if (l) words = `${sp[l.speaker] ?? l.speaker} "${l.spoken ?? l.text}"`;
  else {
    const ids = (note.match(/rows \(([^)]*)\)/)?.[1] ?? "").split(" ").filter(Boolean);
    words = ids.map((id) => { const x = L.get(id); return `${id} ${sp[x.speaker] ?? x.speaker} "${x.spoken ?? x.text}"`; }).join(" / ");
  }
  out.push(`${n}. ${r.time_mt.replace("Dec 5, 2026, ", "").replace(" AM MT", "")} ${r.row_id} ${words} ${r.planned_credits}/${r.credits_charged}${pass ? (m27 ? " cut" : "") : " MISSED"}`);
}
console.log(out.join("\n"));
