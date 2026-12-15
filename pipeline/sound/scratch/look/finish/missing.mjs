import fs from "node:fs";
import { readLedger, measuredPrice, runningTotal } from "../../../lib/ledger.mjs";
import { textSent } from "../../../lib/scene.mjs";
const read = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const cfg = read("config/showcase.json"), lines = read("script/lines.json"), sounds = read("sound/sounds.json").sounds, man = read("public/audio/manifest.json");
const reg = read("parts/PARTS.json").rows.filter((r) => r.unit === "sound");
const led = readLedger ? readLedger("audio/LEDGER.csv") : null;
const rows = Array.isArray(led) ? led : led.rows;
const vp = measuredPrice(rows, "voice"), sp = measuredPrice(rows, "sound"), total = runningTotal(rows);
const spent = (id) => rows.filter((r) => r.row_id === id).reduce((a, r) => a + (+r.credits_charged || 0), 0);
const calls = (id) => rows.filter((r) => r.row_id === id).length;
const HELD = {
  "F1.15": "two takes bought, neither passed the hum rule (2 notes and 0 notes; the rule asks 3); both kept, none shipped; a third call needs the lead's word (B4243, B4253)",
  "F1.17": "four takes bought; the fourth shipped and was taken out of the list: pitched where the script asks a breath; the cue D2.r04 stands in for it (B4697 (3))",
  "F1.40": "the buyer's guard refuses it until F1.15 has a take that passed (B4243, B4253)",
  "F1.21": "held: no syllable on the config's list for a breath in (B846 (2)); no string written",
  "F1.28": "a thing's sound, not a voice (B846 (2), B854 (4)): bought only when its row is in sound/sounds.json (the lead's file) and an act can play it (B4155)",
  "F1.30": "a thing's sound, not a voice (B846 (2), B854 (4)); waits for a line of the men's rule for a sip at the glass (B4155); no string written",
  "F1.44": "a thing's sound, not a voice: bought only when its row is in sound/sounds.json and an act can play it (B4155). The tap table.fingertap was bought once for the drumming on Dec 8 (B4285 (3)) and ships",
  "F1.39": "waits for an action; held with F1.21 and F1.30 (B4243, B4253); no string written",
  "F1.41": "waits for an action that can say it (the B4214 note)",
  "F1.46": "waits for an action that can say it; last in the order (the B4214 note)",
  "F1.10": "named by no code, no cue and no moment (B4117); last in the order (the B4214 note)",
  "F1.12": "taken as a breath (B4243, B4253); named by no code, no cue and no moment (B4117)",
  "F1.13": "taken as a breath (B4243, B4253); its syllable is not on the config's list (the B4214 note); named by no code, no cue and no moment (B4117)",
  "F1.07": "its syllable is not on the config's list, the lead's to add (the B4214 note); named by no code, no cue and no moment (B4117)",
  "F1.09": "its syllable is not on the config's list, the lead's to add (the B4214 note); named by no code, no cue and no moment (B4117)",
  "F1.36": "its syllable is not on the config's list, the lead's to add (the B4214 note); named by no code, no cue and no moment (B4117)",
  "F1.37": "its syllable is not on the config's list, the lead's to add (the B4214 note); named by no code, no cue and no moment (B4117)",
};
const DEFAULT = "named by no code, no cue and no moment: \"no row is bought that no code can say\" (B4117)";
const out = [];
const missing = reg.filter((r) => !man.items[r.id.replace(/^sound\.(voice\.)?/, "")]);
let sumStated = 0, sumMeasured = 0;
const tab = [];
for (const r of missing) {
  const id = r.id.replace(/^sound\.(voice\.)?/, "");
  if (r.id === "sound.mix") continue;
  const line = lines.find((l) => l.id === id), snd = sounds.find((s) => s.id === id);
  if (line) {
    const sent = textSent(line), n = sent.length, stated = n * cfg.elevenlabs.statedPrices.voiceCreditsPerCharacter, meas = Math.round(vp * n);
    sumStated += stated; sumMeasured += meas;
    tab.push(`| \`${id}\` | ${line.speaker}'s voice, ${cfg.elevenlabs.voiceModel}, a sound with no word | ${line.text}${line.detail ? "; " + line.detail : ""} | ${n} characters as the kit sends it (\`${sent}\`) | ${stated} | ${meas} | ${calls(id)} calls, ${spent(id)} credits | ${HELD[id] ?? DEFAULT} |`);
  } else {
    const stated = snd.seconds * cfg.elevenlabs.statedPrices.soundCreditsPerSecond * 1, meas = Math.round(sp * snd.seconds);
    sumStated += stated; sumMeasured += meas;
    tab.push(`| \`${id}\` | a sound, ${cfg.elevenlabs.soundModel}, kind ${snd.kind}, group ${snd.group} | ${snd.sounds_like} (must not: ${snd.must_not}) | ${snd.seconds} s, one call | ${stated} | ${meas} | ${calls(id)} calls, ${spent(id)} credits | the take and its one remake both failed "one sound, no hole" (4 sounding parts, a silence of 1.19 s; the remake's hole 1.75 s; allowed 0.75 s); the kit gives no third buy (kit/12, section 4); the third take "is not opened" (B4155) |`);
  }
}
const now = new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " MT";
out.push(`# Takes the game does not have (${now})`, "",
`Written by the sound's builder (\`sound_builder\`) on \`agent/sound-finish\`, from \`parts/PARTS.json\`, \`public/audio/manifest.json\`, \`script/lines.json\`, \`sound/sounds.json\`, \`audio/LEDGER.csv\` and \`config/showcase.json\` at \`07307998\`. MEASURED unless it says STATED. Nobody in the build can hear. No call was made for this list; none is asked of the build. Whether any of these is bought is Brandon's to say.`, "",
`- The register has ${reg.length} rows of the unit \`sound\`. ${reg.length - missing.length} have a file in the list of what ships, in both sets. ${missing.length} have none: the ${tab.length} below and \`sound.mix\`, which is code and no take.`,
`- No other branch holds a take of any of them that the joined top lacks (the 14 branches of the sound read by tree, Dec 15).`,
`- Prices. STATED by the kit (\`elevenlabs.statedPrices\`): ${cfg.elevenlabs.statedPrices.voiceCreditsPerCharacter} credit a character, ${cfg.elevenlabs.statedPrices.soundCreditsPerSecond} credits a second. MEASURED on the ledger: ${vp.toFixed(3)} credits a character, ${sp.toFixed(2)} credits a second. A wordless row is counted as the kit sends it, its text in square brackets and the filler (\`kit/11-TALK.md\`, section 7); the strings the lead's rule B4173 would send are shorter and are not written for most rows, so the measured column is a ceiling by the kit's form, not a quote.`,
`- All ${tab.length}, one first take each: ${sumStated} credits at the stated price, ${sumMeasured} at the measured price. The ledger stands at ${total} of ${cfg.elevenlabs.cap} (\`elevenlabs.cap\`): ${cfg.elevenlabs.cap - total} left. A take again where a check names the first would at most double it.`,
`- STATED by the handover (the B4214 note, Dec 8): by the shorter strings of the lead's rule B4173, 14 of the 17 rows never bought and not held have words written, 88 credits for one take each and 179 with every take again; F1.39, F1.21 and F1.30 have no string. The strings are in \`pipeline/sound/scratch/look/mend/b4214/\`; none is in \`pipeline/sound/rest/first.json\`.`,
`- "Held by" is STATED by \`pipeline/sound/HANDOVER.md\` and \`pipeline/sound/rest/first.json\`: the lead's rulings of Dec 5 to 8, by number.`, "",
"| Row | Voice or kind | What the script or the list asks | Length sent | Credits, stated | Credits, measured | Spent on it so far | Held by |", "| --- | --- | --- | --- | --- | --- | --- | --- |", ...tab, "",
"## Rows that ship and are short of a take", "",
`- \`beer.cap\` ships 1 of its 2 takes: take 2 and its one remake failed "one sound, no hole". A call is 2 s: ${2 * 40} stated, ${Math.round(sp * 2)} measured. No call is owed (kit/12, section 4).`,
`- \`rocket.launch\` ships 1 file of its 2 takes: a cut of the third buy of Dec 8 (\`audio/sfx/source/rocket.launch.take1.third.wav\`, 0.58 s of its own silence taken out; STATED by the handover). Take 2 and its remake failed "one sound, no hole". A call is 3 s: ${3 * 40} stated, ${Math.round(sp * 3)} measured. No call is owed.`, "");
fs.writeFileSync("audio/records/MISSING-TAKES.md", out.join("\n"));
console.log(out.slice(2, 8).join("\n")); console.log(tab.length, sumStated, sumMeasured);
