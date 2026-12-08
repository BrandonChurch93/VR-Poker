import { soundOfFile } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
import fs from "node:fs";
for (const id of process.argv.slice(2)) { const s = soundOfFile(`audio/voice/cuts/${id}.wav`); const c = JSON.parse(fs.readFileSync(`audio/voice/cuts/${id}.json`, "utf8")); console.log(id, JSON.stringify(s.runs.slice(0, 8)), "from", s.from, "first word", JSON.stringify(c.wordTimes?.[0])); }
