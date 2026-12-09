import fs from "node:fs"; import crypto from "node:crypto";
import * as R from "/home/user/workspace/VR-Poker/pipeline/sound/lib/retime.mjs";
import { soundOfFile } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
const id = process.argv[2];
const cut = JSON.parse(fs.readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
const wavp = `audio/voice/cuts/${id}.wav`;
const sha = crypto.createHash("sha256").update(fs.readFileSync(wavp)).digest("hex");
const heard = JSON.parse(fs.readFileSync("audio/records/words-heard.json", "utf8")).heard ?? {};
const sound = soundOfFile(wavp);
console.log(id, "sound", sound.from, sound.to, "silences", JSON.stringify(sound.silences ?? sound.quiet ?? Object.keys(sound)));
const came = cut.timing.charactersAsCame ?? cut.characters;
const n = R.wordsOfTiming(came).length;
for (const k of Object.keys(heard).filter((k) => k.startsWith(sha))) {
  const h = heard[k];
  const hw = R.heardAsToolWords(came, h.words, (a, b) => a.toLowerCase().replace(/[^a-z']/g, "") === b.toLowerCase().replace(/[^a-z']/g, ""), []);
  if (!hw) { console.log(h.model, "not one for one"); continue; }
  const fitted = R.fitToSound(hw, sound);
  console.log(h.model, "fault:", R.toolFault({ words: fitted.words }, n, sound));
  const st = R.afterSilence(hw, sound); const f2 = R.fitToSound(st.words, sound);
  console.log(h.model, "afterSilence moved", JSON.stringify(st.moved), "fault then:", R.toolFault({ words: f2.words }, n, sound));
  if (!R.toolFault({ words: f2.words }, n, sound)) console.log(JSON.stringify(f2.words.map((w) => [w.w, +w.start.toFixed(3), +w.end.toFixed(3)])));
}
