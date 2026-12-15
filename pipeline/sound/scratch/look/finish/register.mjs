// node pipeline/sound/scratch/look/finish/register.mjs --waiting | --mix --commit SHA --note "WORDS"
// Edits the sound's own rows of parts/PARTS.json, one line a row, no other byte of the file changed.
//   --waiting: on each row of unit `sound` with no file in the list of what ships (a take never bought, or bought
//              and failed), one history entry more, state stand-in, saying it waits for Brandon's number and what one
//              take costs (stated and measured). State, files and standInHash stay. A row that has the entry is left.
//   --mix:     the row sound.mix: its files named, state built, one history entry. standInHash stays.
import fs from "node:fs";
import path from "node:path";
import { readLedger, measuredPrice } from "../../../lib/ledger.mjs";
import { textSent } from "../../../lib/scene.mjs";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const at = () => new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " MT";
export const MIX_FILES = ["src/sound/levels.ts", "src/sound/limiter.ts", "src/sound/places.ts", "src/sound/player.ts", "src/sound/room.ts", "src/sound/system.ts", "src/sound/tuning.ts", "tools/lib/mixer.mjs", "tools/mix.mjs"];
const file = path.join(root, "parts/PARTS.json");
const lines = fs.readFileSync(file, "utf8").split("\n");
const lineOf = (id) => lines.findIndex((l) => l.startsWith(`  {"id":${JSON.stringify(id)},`));
const put = (id, change) => {
  const i = lineOf(id);
  if (i < 0) throw new Error(`no line for ${id}`);
  const comma = lines[i].endsWith(",");
  const row = JSON.parse(comma ? lines[i].slice(0, -1) : lines[i]);
  if (lines[i] !== "  " + JSON.stringify(row) + (comma ? "," : "")) throw new Error(`${id}: the line is not as JSON.stringify writes it; not touched`);
  change(row);
  lines[i] = "  " + JSON.stringify(row) + (comma ? "," : "");
};
let n = 0;
if (process.argv.includes("--waiting")) {
  const cfg = read("config/showcase.json"), script = read("script/lines.json"), sounds = read("sound/sounds.json").sounds, man = read("public/audio/manifest.json");
  const led = readLedger("audio/LEDGER.csv"), rows = Array.isArray(led) ? led : led.rows;
  const vp = measuredPrice(rows, "voice"), sp = measuredPrice(rows, "sound");
  for (const r of read("parts/PARTS.json").rows.filter((r) => r.unit === "sound" && r.id !== "sound.mix")) {
    const id = r.id.replace(/^sound\.(voice\.)?/, "");
    if (man.items[id]) continue;
    const line = script.find((l) => l.id === id), snd = sounds.find((s) => s.id === id);
    const stated = line ? textSent(line).length * cfg.elevenlabs.statedPrices.voiceCreditsPerCharacter : snd.seconds * cfg.elevenlabs.statedPrices.soundCreditsPerSecond;
    const measured = line ? Math.round(vp * textSent(line).length) : Math.round(sp * snd.seconds);
    const spent = rows.filter((x) => x.row_id === id).reduce((a, x) => a + (+x.credits_charged || 0), 0);
    const note = `Waiting, not built: no take of it is in the list of what ships (public/audio/manifest.json). One take would cost ${stated} credits at the kit's stated price, ${measured} at the ledger's measured price; spent on it so far ${spent}. No paid call until Brandon answers with a number (the lead's B8032 (5)). The whole list: audio/records/MISSING-TAKES.md.`;
    put(r.id, (row) => {
      if (row.history.some((h) => /^Waiting, not built/.test(h.note ?? ""))) return;
      row.history.push({ state: "stand-in", at: at(), by: "sound_builder", commit: arg("--commit"), note });
      n += 1;
    });
  }
}
if (process.argv.includes("--mix")) {
  for (const f of MIX_FILES) if (!fs.existsSync(path.join(root, f))) throw new Error(`no file ${f}`);
  put("sound.mix", (row) => {
    if (row.state !== "stand-in") throw new Error("sound.mix is not a stand-in");
    row.state = "built";
    row.files = [...MIX_FILES];
    row.history.push({ state: "built", at: at(), by: "sound_builder", commit: arg("--commit"), note: arg("--note") });
    n += 1;
  });
}
fs.writeFileSync(file, lines.join("\n"));
console.log(`${n} rows of parts/PARTS.json edited`);
