import fs from "node:fs";
const { restNow } = await import(process.cwd() + "/pipeline/sound/restplan.mjs");
const { isRest9Row } = await import(process.cwd() + "/pipeline/sound/lib/rest.mjs");
const { readLedger } = await import(process.cwd() + "/pipeline/sound/lib/ledger.mjs");
const now = restNow();
const ledger = readLedger("audio/LEDGER.csv");
const bought = new Set(ledger.filter(isRest9Row).map((r) => r.row_id));
const rows = [];
for (const u of now.units) { if (bought.has(u.key)) continue; for (const id of u.keep) { const l = now.lines.find((x) => x.id === id); rows.push({ id, unit: u.key, plays: u.plays, kind: l.kind, tag: l.kind === "line" ? (l.tag ?? "") : `[${l.text}]`, played: u.plays > 0 }); } }
const VERB = /\b(is|was|are|were|be|been|has|have|had|do|does|did|will|would|can|could|should|won't|can't|don't|doesn't|didn't|isn't|wasn't|knows|means|wants|thinks|says|holds|gets|got|goes|went|makes|made|takes|took|gives|gave|sees|saw|loves|hates|needs|feels|likes|cares|wins|won|lost|loses)\b|\b\w+'(s|re|m|ll|d|ve)\b|n't\b/i;
const words = (t) => t.replace(/[\[\]]/g, "").split(/[^A-Za-z'’-]+/).filter(Boolean);
const over4 = rows.filter((r) => r.kind === "line" && words(r.tag).length > 4);
const verb = rows.filter((r) => r.kind === "line" && VERB.test(r.tag.replace(/’/g, "'")));
const either = rows.filter((r) => r.kind === "line" && (words(r.tag).length > 4 || VERB.test(r.tag.replace(/’/g, "'"))));
console.log(`rows not yet bought: ${rows.length} (spoken lines ${rows.filter((r) => r.kind === "line").length}); tag over four words: ${over4.length}; a verb by the word list: ${verb.length}; either: ${either.length}; of those in a unit a night speaks: ${either.filter((r) => r.played).length}`);
if (process.argv[2]) for (const r of either) console.log(`${r.id} | ${r.unit} | ${r.tag}`);
