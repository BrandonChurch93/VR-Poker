// tobuy.mjs (the lead's B4152, Dec 8, 2026): every row still to be bought, each with its reckoned credits, and the
// sum against what is left under the hard stop. Scratch (B3599); a print; no call; nothing written.
// Run from the clone's root: node pipeline/sound/scratch/look/mend/b4057/tobuy.mjs
// The rows and their characters: pipeline/sound/rest/plan.json's 29 with no item, as printed in rows29.txt beside
// this file. A row's credits: its characters at the stated price, rounded up, as the buying road plans a call.
// The groups are the lead's own words (B4117, B4126), named in each head; none is this owner's choice.
import fs from "node:fs";
const here = "pipeline/sound/scratch/look/mend/b4057/";
const rows = fs.readFileSync(here + "rows29.txt", "utf8").split("\n").filter((l) => /^F1\.\d+ \|/.test(l)).map((l) => { const c = l.split(" | "); return { id: c[0], man: c[1], direction: c[2], characters: Number(c[c.length - 2]), credits: Number(c[c.length - 1]) }; });
if (rows.length !== 29) throw new Error(`rows29.txt holds ${rows.length} rows, not 29`);
const led = fs.readFileSync("audio/LEDGER.csv", "utf8").trim().split("\n");
const head = led[0].split(",");
const cell = (line) => { const out = []; let cur = "", q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === "," && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
const L = led.slice(1).map((l) => Object.fromEntries(cell(l).map((v, i) => [head[i], v])));
const total = Number(L[L.length - 1].running_total);
const STOP = 26400, CAP29 = 700;
const bought = L.filter((r) => /^F1\.(01|02|05|17)$/.test(r.row_id));
const sum = (a, k) => a.reduce((t, r) => t + Number(r[k]), 0);
const groups = [
  ["1. FIRST, the mouth stays shut (B4126: \"first the rows whose mouth stays shut\"); each only after its rule's row is red and the lead's word", ["F1.05", "F1.06", "F1.08", "F1.15", "F1.16", "F1.40", "F1.45"]],
  ["2. THEN, the mouth opens or shapes (B4126: \"each only after the faces' owner has printed what the mouth does under a wordless row\")", ["F1.07", "F1.09", "F1.11", "F1.12", "F1.13", "F1.14", "F1.21", "F1.36", "F1.37", "F1.38", "F1.42", "F1.43"]],
  ["3. NOT PLACED by the lead's words: by my table its mouth is \"at the glass, then shut\"; it is not among the seven of group 1. The lead's to place", ["F1.30"]],
  ["4. LAST, needs the talk's facts (B4126: \"The two that need the talk's facts (F1.10, F1.46) come last\"); F1.46 is in group 5", ["F1.10"]],
  ["5. NOT UNTIL AN ACTION EXISTS (B4126: \"Not bought until an action exists: F1.39, F1.41, F1.46\")", ["F1.39", "F1.41", "F1.46"]],
];
const notVoice = ["F1.28", "F1.44"], notBought = ["F1.01", "F1.02", "F1.17"];
const by = Object.fromEntries(rows.map((r) => [r.id, r]));
const out = [];
out.push(`Every row still to be bought, with its reckoned credits (the lead's B4152). MEASURED from audio/LEDGER.csv (${L.length} rows): ${total} of ${STOP} spent, ${STOP - total} left under the hard stop. STATED by the lead: the cap on the whole of the 29 is ${CAP29} credits (to ${total + CAP29}), so ${STOP - total - CAP29} stay.`);
out.push(`A row's credits are RECKONED, not measured: its characters at 0.44 credits a character, rounded up, as the buying road plans a call; "again" is the one take again the lead allows. MEASURED on the ten calls already made of F1.01, F1.02, F1.05 and F1.17: planned ${sum(bought, "planned_credits")}, charged ${sum(bought, "credits_charged")}; no call was charged over its plan.`);
let one = 0, n = 0;
for (const [name, ids] of groups) {
  out.push("", name);
  let g = 0;
  for (const id of ids) { const r = by[id]; g += r.credits; out.push(`  ${r.id} | ${r.man} | ${r.direction} | ${r.characters} characters | ${r.credits} credits; with one take again ${r.credits * 2}`); }
  one += g; n += ids.length;
  out.push(`  group: ${ids.length} rows, ${g} credits one take each, ${g * 2} with one take again each; running sum ${one} (${one * 2})`);
}
out.push("", `THE VOICE ROWS STILL TO BUY: ${n} rows, ${one} credits one take each, ${one * 2} if every row needs its take again.`);
out.push(`  against the cap of ${CAP29} on the 29: ${CAP29 - one} under it one take each; ${CAP29 - one * 2} under it with every take again.`);
out.push(`  against the ${STOP - total} left under the hard stop: ${STOP - total - one} left one take each (total ${total + one}); ${STOP - total - one * 2} left with every take again (total ${total + one * 2}).`);
// The price of a thing's sound is read from the ledger's own calls, not from sound/sounds.json's stated 40 a second.
const snd = L.filter((r) => r.kind === "sound" && Number(r.credits_charged) > 0 && Number(r.seconds_or_characters) > 0);
const per = snd.map((r) => Number(r.credits_charged) / Number(r.seconds_or_characters)).sort((a, b) => a - b);
const oneS = snd.filter((r) => Number(r.seconds_or_characters) === 1);
const plan1 = Math.max(...oneS.map((r) => Number(r.planned_credits))), charged1 = Math.max(...oneS.map((r) => Number(r.credits_charged)));
out.push("", "6. THINGS' SOUNDS, not bought from the voice model (B4126: \"put them on your list of sounds to make, no call until my word\")");
out.push(`  the price, MEASURED from the ledger's ${snd.length} sound calls: ${per[0].toFixed(1)} to ${per[per.length - 1].toFixed(1)} credits a second charged; the ${oneS.length} calls of 1 s were planned at ${plan1} at most and charged ${charged1} at most. (sound/sounds.json and the config state 40 a second; no call was charged that.)`);
for (const id of notVoice) out.push(`  ${id} | ${by[id].man} | ${by[id].direction} | no row in sound/sounds.json (not this owner's file); the length it needs: UNKNOWN; at 1 s: ${plan1} a take, ${plan1 * 2} with one take again; each second more: about ${Math.ceil(per[per.length - 1])} a take`);
const t1 = plan1 * 2;
out.push(`  if each were 1 s: ${t1} for one take each, ${t1 * 2} with one take again each. With the voice rows: ${one + t1} one take each (${CAP29 - one - t1} under the cap of ${CAP29}); ${one * 2 + t1 * 2} with every take again, which is ${one * 2 + t1 * 2 - CAP29} OVER the cap of ${CAP29} and ${STOP - total - one * 2 - t1 * 2} under the hard stop.`);
const held = L.filter((r) => r.row_id === "tape.load");
out.push("", "6b. NOT OF THE 29: the one sound of sound/sounds.json with no item in the game's list, MEASURED by a read");
out.push(`  tape.load | 3 s | held: it has had its two buys (${held.map((r) => r.time_mt).join("; ")}; charged ${held.map((r) => r.credits_charged).join(" and ")}); a third take is the lead's alone to open, as rocket.launch's was; planned ${Math.max(...held.map((r) => Number(r.planned_credits)))} if it were`);
out.push("", "7. NOT BOUGHT (B4117 (3), (4): F1.17 \"nothing new is sent\"; F1.01 and F1.02 \"not bought; their cues stand in\")");
for (const id of notBought) out.push(`  ${id} | ${by[id].man} | ${by[id].direction} | 0 now (${by[id].credits} if the lead's word changed)`);
const all = n + notVoice.length + notBought.length;
out.push("", `Count: ${n} + ${notVoice.length} + ${notBought.length} = ${all} of 29. As voice calls the 29 were reckoned at ${rows.reduce((t, r) => t + r.credits, 0)}.`);
out.push("UNKNOWN: how many rows will need their take again; whether a take passes the wordless stop-start check (the ten bought of four rows all missed it); how any row sounds.");
console.log(out.join("\n"));
