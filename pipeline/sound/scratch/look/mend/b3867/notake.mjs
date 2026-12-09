// B3867 (2): which rows the trigger list (src/talk/triggers.ts, ROWS) can ask for have no take yet, and what each
// would cost at the ledger's MEASURED price. A print; no call; nothing of the tree is written.
// A row of the list names a moment of script/moments.json; the talk says the moment's entries. An entry has a take
// when the shipped list (public/audio/manifest.json) holds an item under its id; a cue with no item of its own plays
// the row its sound_id names (script/lines.json). Also read: the lines the list names by id outside a moment.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
const root = "/home/user/workspace/VR-Poker";
const { register } = await import(`${root}/node_modules/tsx/dist/esm/api/index.mjs`);
register();
const T = await import(pathToFileURL(`${root}/src/talk/triggers.ts`).href);
const moments = new Map(JSON.parse(fs.readFileSync(`${root}/script/moments.json`, "utf8")).moments.map((m) => [m.id, m]));
const lines = new Map(JSON.parse(fs.readFileSync(`${root}/script/lines.json`, "utf8")).map((l) => [l.id, l]));
const items = JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8")).items;
const PRICE = 0.4397; // credits a character, MEASURED from the ledger (node pipeline/sound/sound.mjs plan, Dec 8, 2026)
const named = [...new Set(T.ROWS.map((r) => r.moment))];
const unknownMoments = named.filter((m) => !moments.has(m));
const byId = new Map();
const add = (id, from) => { if (!byId.has(id)) byId.set(id, new Set()); byId.get(id).add(from); };
for (const m of named) for (const e of moments.get(m)?.entries ?? []) add(e.id, m);
const extra = { RESUME_LINE: Object.values(T.RESUME_LINE), LOU_LINES: [...T.LOU_LINES], DONNIE_PLAIN: [...T.DONNIE_PLAIN], SAL_BIG: [...T.SAL_BIG] };
for (const [k, ids] of Object.entries(extra)) for (const id of ids) add(id, k);
const kinds = {}; const none = [];
for (const [id, from] of byId) {
  const l = lines.get(id);
  const kind = l?.kind ?? "not in script/lines.json";
  kinds[kind] = (kinds[kind] || 0) + 1;
  const plays = items[id] ? id : l?.sound_id && items[l.sound_id] ? l.sound_id : null;
  if (!plays) none.push({ id, kind, speaker: l?.speaker, text: l?.v4 ?? l?.text ?? "", soundId: l?.sound_id ?? null, from: [...from] });
}
console.log(`the trigger list: ${T.ROWS.length} rows naming ${named.length} moments of ${moments.size} (${unknownMoments.length} named and not in script/moments.json${unknownMoments.length ? ": " + unknownMoments.join(", ") : ""}); moments no row names: ${[...moments.keys()].filter((m) => !named.includes(m)).length}`);
console.log(`entries those rows can ask for, and the lines named by id (${Object.entries(extra).map(([k, v]) => `${k} ${v.length}`).join(", ")}): ${byId.size} different ids: ${Object.entries(kinds).map((k) => k.join(" ")).join(", ")}`);
console.log(`WITH NO TAKE (no item in the shipped list under its id, nor under its sound_id): ${none.length}`);
let sum = 0;
for (const n of none) {
  const chars = n.text.length + (n.kind === "line" ? 0 : 4);
  const cost = Math.ceil(chars * PRICE); sum += cost;
  console.log(`  ${n.id} (${n.kind}, ${n.speaker}; asked by ${n.from.join(", ")}${n.soundId ? "; sound_id " + n.soundId : ""}): ${chars} characters, ${cost} credits a take at ${PRICE} a character: "${n.text}"`);
}
const ledger = fs.readFileSync(`${root}/audio/LEDGER.csv`, "utf8").split("\n");
for (const n of none) {
  const rows = ledger.filter((r) => r.split(",")[3] === n.id || r.includes(`",${n.id},`) || r.includes(`,${n.id},voice`));
  const paid = rows.map((r) => { const m = r.match(new RegExp(`,${n.id.replace(".", "\\.")},voice,([^,]*),([0-9]+),([0-9]+),([0-9]+),`)); return m ? { model: m[1], chars: +m[2], planned: +m[3], charged: +m[4] } : null; }).filter(Boolean);
  console.log(`  ${n.id} in audio/LEDGER.csv, bought alone: ${paid.length} calls, as sent ${[...new Set(paid.map((x) => x.chars))].join("/")} characters, charged ${paid.map((x) => x.charged).join(", ")} (${[...new Set(paid.map((x) => x.model))].join(", ")}); so one take more as it was sent: ${paid.length ? paid[paid.length - 1].charged : "?"} credits (the script's text is not what is sent for a cue)`);
}
console.log(`in all ${sum} credits for one take each, ${2 * sum} for two (B2728: at most 2 takes); left under the hard stop 26,400 - 25,290 = 1,110`);
const notNamed = [...moments.keys()].filter((m) => !named.includes(m));
const idle = []; for (const m of notNamed) for (const e of moments.get(m).entries) if (!items[e.id] && !(lines.get(e.id)?.sound_id && items[lines.get(e.id).sound_id])) idle.push(`${e.id} (${m})`);
console.log(`for knowing: entries of the ${notNamed.length} moments no row names that have no take: ${idle.length}${idle.length ? ": " + idle.join(", ") : ""}`);
const all = [...lines.values()].filter((l) => !items[l.id] && !(l.sound_id && items[l.sound_id]));
console.log(`for knowing: rows of script/lines.json (${lines.size}) with no item in the shipped list: ${all.length}: ${all.map((l) => l.id).join(", ")}`);
