import { readFileSync } from "node:fs";
import { readLaughSound, laughSoundAt } from "/tmp/wt26/src/faces/laugh-sound";
const s = readLaughSound(JSON.parse(readFileSync(`/tmp/wt26/public/audio/opus/voice/${process.argv[2]}.json`, "utf8")))!;
console.log(process.argv[2], "bursts", JSON.stringify(s.bursts));
const out: string[] = []; for (let t = Number(process.argv[3]); t <= Number(process.argv[4]); t += 2) out.push(`${t}:${laughSoundAt(s, t / 60).jaw.toFixed(2)}`);
console.log(out.join(" "));
