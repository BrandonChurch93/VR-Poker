// peakcmp.ts: what proof.mjs's page drives the laugh with (its own PEAK_SOUND laid over every voice sound file) against each row's own sound at the row's peak tick.
import { readFileSync } from "node:fs";
import { readLaughSound, laughSoundAt } from "/tmp/wt26/src/faces/laugh-sound";
const P = readLaughSound({ seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) })!;
for (const [id, T] of [["F1.03", 136], ["F1.04", 56], ["D1.r01", 14], ["D1.r03", 10], ["B2.r01", 32], ["G5.r01", 26], ["F1.03", 124], ["F1.03", 248]] as [string, number][]) {
  const s = readLaughSound(JSON.parse(readFileSync(`/tmp/wt26/public/audio/opus/voice/${id}.json`, "utf8")))!;
  const a = laughSoundAt(s, T / 60), b = laughSoundAt(P, T / 60);
  console.log(`${id} tick ${T}: the row's own sound jaw ${a.jaw.toFixed(3)} hold ${a.hold.toFixed(3)} shake ${a.shake.toFixed(3)} | the proof's sound jaw ${b.jaw.toFixed(3)} hold ${b.hold.toFixed(3)} shake ${b.shake.toFixed(3)}`);
}
