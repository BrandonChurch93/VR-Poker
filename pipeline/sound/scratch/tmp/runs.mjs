import { readFileSync } from "node:fs";
import { laughRuns } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/laugh.mjs";
import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
const lines = JSON.parse(readFileSync("script/lines.json", "utf8"));
for (const id of process.argv.slice(2)) {
  const j = JSON.parse(readFileSync(`audio/voice/cuts/${id}.json`, "utf8"));
  const l = lines.find((x) => x.id === id);
  const d = decode(`audio/voice/cuts/${id}.wav`);
  const runs = laughRuns(d.mono, d.rate).map((r) => [+(r.start).toFixed(2), +(r.end).toFixed(2), +(r.end - r.start).toFixed(2)]);
  console.log(id, JSON.stringify(l.v4), "seconds", (d.mono.length / d.rate).toFixed(2));
  console.log("   keys", Object.keys(j).join(","), " words", JSON.stringify(j.words ?? j.timing?.words ?? null).slice(0, 300));
  console.log("   runs", JSON.stringify(runs));
}
