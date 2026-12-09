// SCRATCH: every row of script/lines.json the game's list holds no file for (B2104 (3), B2110 (4)).
import fs from "node:fs";
import { execSync } from "node:child_process";
import { restNow } from "/home/user/workspace/VR-Poker/pipeline/sound/restplan.mjs";
import { textSent } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/scene.mjs";
const when = execSync("TZ=America/Boise date '+%b %-d, %Y, %-I:%M %p MT'").toString().trim();
const now = restNow();
const list = JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8"));
const plan = JSON.parse(fs.readFileSync("pipeline/sound/rest/plan.json", "utf8"));
const notKept = new Set(plan.boughtOnceNotKept.units);
const held = new Set((list.notShipped ?? []).filter((x) => x.heldForItsWords).map((x) => x.row));
const none = now.lines.filter((r) => !(list.items[r.id]?.pieces?.length > 0));
const unitOf = (id) => now.units.find((u) => u.ids.includes(id)) ?? null;
// The price paid, by the characters of a call (the ledger's voice calls with a charge).
const paid = now.ledger.filter((r) => r.kind === "voice").map((r) => ({ c: Number(r.seconds_or_characters), cr: Number(r.credits_charged), id: r.row_id, note: String(r.note ?? "") })).filter((r) => r.c > 0 && r.cr > 0);
const BANDS = [[1, 30], [31, 60], [61, 100], [101, 200], [201, Infinity]];
const bands = BANDS.map(([a, b]) => { const s = paid.filter((r) => r.c >= a && r.c <= b); const C = s.reduce((t, r) => t + r.c, 0), R = s.reduce((t, r) => t + r.cr, 0); return { from: a, to: Number.isFinite(b) ? b : null, calls: s.length, characters: C, credits: R, creditsPerCharacter: Number((R / C).toFixed(4)) }; });
const bandOf = (c) => bands.find((b) => c >= b.from && (b.to === null || c <= b.to));
const asRounded = paid.filter((r) => Math.round(r.c * 0.44) === r.cr).length;
// The three nights (the mended reader, scratch tree 399243c1, no frame drawn).
const seeds = [3, 2, 1987];
const nights = Object.fromEntries(seeds.map((s) => { const j = JSON.parse(fs.readFileSync(`/tmp/look/mend/tt23/ps4.night.s${s}.json`, "utf8")); return [s, { rowPlays: j.rows.length, ticks: j.source.ticks, nightOver: j.source.nightOver, plateAndNoSound: j.counts.plateAndNoSound, rows: j.rows.filter((r) => r.noSound).map((r) => ({ id: r.id, man: r.man, tick: r.soundBeginsTick, plateShowsTick: r.plateShowsTick, plateGoesTick: r.plateGoesTick })), noSoundAndNoPlate: j.counts.noSoundAndNoPlate }]; }));
const ticksOf = (s, id) => nights[s].rows.filter((r) => r.id === id).map((r) => r.tick);
const whyOf = (r, u) => {
  if (held.has(r.id)) { const t = JSON.parse(fs.readFileSync(`audio/voice/cuts/${r.id}.json`, "utf8")).timing; return `a cut stands under audio/voice/cuts and is held out of the list for its words (B544 (5)): ${t.why}`; }
  const cut = fs.existsSync(`audio/voice/cuts/${r.id}.wav`);
  if (u && notKept.has(u.key)) {
    const calls = now.ledger.filter((x) => x.kind === "voice" && x.row_id === u.key);
    const misses = [...new Set(calls.map((x) => (/check not passed: ([^"]*)$/.exec(String(x.note ?? "")) ?? [])[1]).filter(Boolean).map((m) => m.slice(0, 150)))];
    return `${cut ? "a cut on disk, not in the list" : "no cut"}: ${calls.length} take${calls.length === 1 ? " was" : "s were"} bought (${calls.reduce((t, x) => t + Number(x.credits_charged), 0)} credits, unit ${u.key}) and not kept${misses.length ? `; the ledger's miss: ${misses.join(" | ")}` : ""}`;
  }
  return cut ? "a cut on disk, not in the list" : "no cut: no take of it was bought";
};
// What the two hearings wrote for each bought take of the row's unit (the takes' records, Dec 5; STATED by a tool).
const heardOf = (r, u) => {
  if (!u) return [];
  return fs.readdirSync("audio/voice/source").filter((f) => f.startsWith(`${u.key}.take`) && f.endsWith(".json")).sort((a, b) => a.length - b.length).map((f) => {
    const j = JSON.parse(fs.readFileSync(`audio/voice/source/${f}`, "utf8"));
    const lf = (j.wordsHeard?.listenFirst ?? []).find((x) => x.id === r.id);
    return { take: f.replace(/\.json$/, ""), when: j.when ?? null, model: j.model_sent ?? null, settingsSent: j.settings_sent ?? null, sent: (j.inputs ?? []).map((x) => x.text), smallEnWroteOfTheWholeTake: j.wordsHeard?.scene ?? null, faultOfTheTake: (j.wordsHeard?.faults ?? []).includes(r.id) || (j.wordsHeard?.faults ?? []).includes(u.key), bothHearings: lf ? lf.why : null };
  });
};
const rows = none.map((r) => {
  const u = unitOf(r.id);
  const alone = textSent(r).length;
  const b = bandOf(alone);
  return {
    id: r.id, man: r.speaker, kind: r.kind, words: r.kind === "line" ? r.spoken : r.text, letters: r.kind === "line" ? r.spoken.length : 0,
    playsWithAPlateAndNoSound: r.kind === "line",
    tickInNightFirstSeed3: ticksOf(3, r.id), tickInNightFirstSeed2: ticksOf(2, r.id), tickInNightFirstSeed1987: ticksOf(1987, r.id),
    why: whyOf(r, u), takesBought: heardOf(r, u), cutOnDisk: fs.existsSync(`audio/voice/cuts/${r.id}.wav`), heldForItsWords: held.has(r.id), boughtAndNotKept: u ? notKept.has(u.key) : false,
    charactersSentAlone: alone, creditsOfANewTakeAlone: Math.round(alone * b.creditsPerCharacter), creditsAloneByTheRule044: Math.round(alone * 0.44), pricePaidForCallsOfItsLength: b.creditsPerCharacter,
    unit: u?.key ?? null, unitRows: u?.ids.length ?? null, unitCharactersSent: u?.characters ?? null, unitCredits: u?.credits ?? null, playsANight: u ? Number((u.plays ?? 0).toFixed(3)) : null,
  };
});
const units = new Map(); for (const r of rows) if (r.unit) units.set(r.unit, r.unitCredits);
const lines = rows.filter((r) => r.kind === "line");
const out = {
  what: "Every row of script/lines.json the game's list (public/audio/manifest.json) holds no file for. A spoken line among them plays in the page with a plate and no sound, for its letters' length. The lead's B2104 (3) and B2110 (4), Dec 6, 2026. No call was made; nothing is bought. creditsOfANewTakeAlone: the row's characters as sent alone (tone tags and all) times the price paid on the ledger's voice calls of that length, rounded; unitCredits: what the budget's own plan (pipeline/sound/restplan.mjs) counts for the call the row would be bought in, rounded up. playsANight is STATED by the joiner's table of plays. The ticks are MEASURED in three nights of the page (preset night.first, the made-up player plays on, scratch tree 399243c1, the sound read through the game's list). How anything sounds: UNKNOWN.",
  written: when, rows: rows.length, lines: lines.length, sounds: rows.filter((r) => r.kind === "sound").length, cues: rows.filter((r) => r.kind === "cue").length,
  units: units.size, creditsByUnits: [...units.values()].reduce((a, b) => a + b, 0),
  linesAloneCredits: lines.reduce((t, r) => t + r.creditsOfANewTakeAlone, 0), allRowsAloneCredits: rows.reduce((t, r) => t + r.creditsOfANewTakeAlone, 0),
  pricePaid: { meanOfTheLedger: now.price, paidVoiceCalls: paid.length, chargeIsCharactersTimes044Rounded: asRounded, byCharactersOfTheCall: bands },
  ledger: { spent: 22974, ceiling: 25000, free: 2026 },
  nights, notTimedCutFiles: fs.readdirSync("audio/voice/cuts").filter((f) => f.endsWith(".json")).filter((f) => { try { return /^not timed/.test(JSON.parse(fs.readFileSync(`audio/voice/cuts/${f}`, "utf8")).timing?.state ?? ""); } catch { return false; } }).map((f) => f.replace(/\.json$/, "")),
  list: rows,
};
fs.writeFileSync("pipeline/sound/reports/rows-with-no-file.json", JSON.stringify(out, null, 1) + "\n");
const L = [];
const tk = (a) => (a.length ? a.map((t) => t.toLocaleString("en-US")).join(", ") : "not played");
L.push("# Every row the page can play that has no file", "");
L.push(`Written ${when} by the sound's ninth owner, on the lead's B2104 (3) and B2110 (4). No call was made; nothing is bought. Nobody in the build can hear: how anything sounds is UNKNOWN.`, "");
L.push(`- MEASURED (script/lines.json against public/audio/manifest.json): ${out.rows} rows have no file in the game's list: ${out.lines} spoken lines, ${out.sounds} wordless sounds, ${out.cues} cue. A spoken line among them plays with a plate and no sound, for its letters' length (STATED by src/talk/captions.ts; MEASURED for the three rows below that a night plays).`);
L.push(`- MEASURED, rows that play with a plate and no sound in a whole night of the page (preset night.first, the made-up player plays on, scratch tree 399243c1, no frame drawn): ${seeds.map((s) => `seed ${s}: ${nights[s].plateAndNoSound} of ${nights[s].rowPlays} row plays (${nights[s].rows.map((r) => `${r.id} ${r.man} at tick ${r.tick.toLocaleString("en-US")}, plate ${r.plateShowsTick.toLocaleString("en-US")} to ${r.plateGoesTick.toLocaleString("en-US")}`).join("; ")})`).join(". ")}. Rows with no sound and no plate: ${seeds.map((s) => nights[s].noSoundAndNoPlate).join(", ")}.`);
L.push(`- MEASURED, the price paid: on ${asRounded} of the ledger's ${paid.length} voice calls with a charge, the charge is the characters sent (tone tags and all) times 0.44, rounded to the nearest credit, whatever the call's length. By the characters of a call: ${bands.map((b) => `${b.from}${b.to ? ` to ${b.to}` : " and more"}: ${b.creditsPerCharacter} a character (${b.calls} calls)`).join("; ")}. The ledger's mean is ${now.price.toFixed(4)}.`);
L.push(`- A new take of each of the ${out.lines} spoken lines alone: ${out.linesAloneCredits} credits at those prices; of all ${out.rows} rows each alone: ${out.allRowsAloneCredits}. By the budget's own plan (\`node pipeline/sound/restplan.mjs\`, scenes bought as scenes, each call rounded up): ${out.units} calls, ${out.creditsByUnits} credits. The ledger stands at 22,974 of 25,000: 2,026 are free.`);
L.push(`- Row files of the game whose timing says not timed: ${out.notTimedCutFiles.length} (${out.notTimedCutFiles.join(", ")}), all four held out of the list (B544 (5)); every one of the list's ${Object.values(list.items).filter((i) => i.kind === "line" && i.pieces?.length).length} spoken lines says passed. E2.05 and B3.05 stay HELD on the lead's B2110 (2); their words placed by hand are a record only (reports/placing/by-hand-B2104.json).`);
L.push(`- "plays a night" is the unit's, STATED by the joiner's table of plays (400 nights on paper), not measured here.`, "");
L.push("## The spoken lines: a plate and no sound", "");
L.push("| row | speaker | words | letters | tick in night.first seed 3 | seed 2 | seed 1987 | why it has no sound | characters sent alone | credits of a new take alone | bought by the plan as | the plan's credits for that call | plays a night (STATED) |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const r of lines) L.push(`| ${r.id} | ${r.man} | ${r.words} | ${r.letters} | ${tk(r.tickInNightFirstSeed3)} | ${tk(r.tickInNightFirstSeed2)} | ${tk(r.tickInNightFirstSeed1987)} | ${(r.why + (r.takesBought.length ? ". The takes bought, as small.en wrote each whole take (STATED by a tool): " + r.takesBought.map((t) => `${t.take}${t.settingsSent ? " (settings " + JSON.stringify(t.settingsSent) + ")" : ""}: \"${t.smallEnWroteOfTheWholeTake}\"${t.faultOfTheTake ? " (a fault of the take)" : ""}`).join("; ") : "")).replace(/\|/g, "/")} | ${r.charactersSentAlone} | ${r.creditsOfANewTakeAlone} | ${r.unit === r.id ? "alone" : `${r.unit}, a scene of ${r.unitRows} rows`} | ${r.unitCredits} | ${r.playsANight} |`);
L.push("", "## The wordless sounds and the cue: no plate, no sound", "");
L.push("None of these is called by a kind of sound here (B582). A row with no word has no plate.", "");
L.push("| row | speaker | kind | what the script asks | why it has no sound | characters sent alone | credits of a new take alone | bought by the plan as | the plan's credits for that call | plays a night (STATED) |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
for (const r of rows.filter((x) => x.kind !== "line")) L.push(`| ${r.id} | ${r.man} | ${r.kind} | ${r.words} | ${r.why.replace(/\|/g, "/")} | ${r.charactersSentAlone} | ${r.creditsOfANewTakeAlone} | ${r.unit === r.id ? "alone" : `${r.unit}, a scene of ${r.unitRows} rows`} | ${r.unitCredits} | ${r.playsANight} |`);
fs.writeFileSync("pipeline/sound/reports/rows-with-no-file.md", L.join("\n") + "\n");
console.log(JSON.stringify({ ...out, list: undefined, what: undefined }, null, 0));
console.log(L.slice(2, 10).join("\n"));
for (const id of ["E2.05", "A6.53", "B3.05", "E5.08", "G3.12", "A6.60", "G4.24", "A11.01"]) { const r = rows.find((x) => x.id === id); console.log(id, "|", r.why.slice(0, 330), "|", r.charactersSentAlone, r.creditsOfANewTakeAlone, r.creditsAloneByTheRule044, r.unit, r.unitCredits); }
console.log("rule and band differ on", rows.filter((r) => r.creditsOfANewTakeAlone !== r.creditsAloneByTheRule044).length, "rows");
