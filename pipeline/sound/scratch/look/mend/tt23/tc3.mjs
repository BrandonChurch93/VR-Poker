import { timeCuts } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
const [dir, ...ids] = process.argv.slice(2);
for (const r of timeCuts({ cutsDir: dir, ids, write: false })) console.log(dir.split("/").pop(), r.id, Object.keys(r).join(","), JSON.stringify((r.aligned?.words ?? []).map((w) => `${w.w ?? w.word} ${w.score}`)));
