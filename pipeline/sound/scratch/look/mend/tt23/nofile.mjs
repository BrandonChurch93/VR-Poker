// SCRATCH: every row of script/lines.json that the game's list holds no file for, with the plan's price.
import fs from "node:fs";
import { restNow } from "/home/user/workspace/VR-Poker/pipeline/sound/restplan.mjs";
const now = restNow();
const lines = JSON.parse(fs.readFileSync("script/lines.json", "utf8"));
const list = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
const plan = JSON.parse(fs.readFileSync("pipeline/sound/rest/plan.json", "utf8"));
const notKept = new Set(plan.boughtOnceNotKept.units);
const held = new Map((list.notShipped ?? []).filter((x) => x.heldForItsWords).map((x) => [x.row, x]));
const none = lines.filter((r) => !(list.items[r.id]?.pieces?.length > 0));
const unitOf = (id) => now.units.find((u) => u.ids.includes(id)) ?? null;
const rows = none.map((r) => {
  const u = unitOf(r.id);
  const cut = fs.existsSync(`audio/voice/cuts/${r.id}.wav`);
  return { id: r.id, man: r.speaker, kind: r.kind, words: r.kind === "line" ? r.spoken : r.text, letters: r.kind === "line" ? r.spoken.length : 0, unit: u?.key ?? null, unitRows: u?.ids.length ?? null, unitKeeps: u?.keep ?? null, charactersSent: u?.characters ?? null, credits: u?.credits ?? null, playsANight: u ? Number((u.plays ?? 0).toFixed(3)) : null, cutOnDisk: cut, heldForItsWords: held.has(r.id), boughtAndNotKept: u ? notKept.has(u.key) : false };
});
const units = new Map(); for (const r of rows) if (r.unit) units.set(r.unit, r.credits);
const sum = [...units.values()].reduce((a, b) => a + b, 0);
const out = { rows: rows.length, lines: rows.filter((r) => r.kind === "line").length, sounds: rows.filter((r) => r.kind === "sound").length, cues: rows.filter((r) => r.kind === "cue").length, units: units.size, creditsByUnits: sum, noUnit: rows.filter((r) => !r.unit).map((r) => r.id), price: now.price, list: rows };
fs.writeFileSync("/tmp/look/mend/tt23/nofile.json", JSON.stringify(out, null, 1));
console.log(JSON.stringify({ ...out, list: undefined }));
const played = rows.filter((r) => r.playsANight > 0); const pu = new Map(); for (const r of played) pu.set(r.unit, r.credits);
console.log("a night speaks:", played.length, "rows,", pu.size, "units,", [...pu.values()].reduce((a, b) => a + b, 0), "credits");
console.log("with a cut on disk:", rows.filter((r) => r.cutOnDisk).map((r) => `${r.id}${r.heldForItsWords ? " (held for its words)" : ""}`).join(", "));
for (const r of rows) console.log([r.id, r.man, r.kind, JSON.stringify(r.words), r.letters, r.unit === r.id ? "alone" : `${r.unit} (${r.unitRows} rows)`, r.charactersSent, r.credits, r.playsANight, r.cutOnDisk ? "cut" : "", r.boughtAndNotKept ? "bought, not kept" : ""].join(" | "));
