import { timeCuts } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
const rows = timeCuts({ ids: process.argv.slice(2), run: false });
for (const r of rows) { const v = r.verdict; console.log(r.id, JSON.stringify({ passed: v.passed, state: v.state, why: v.why, second: v.second ?? v.secondWay ?? v.tried, keys: Object.keys(v) }).slice(0, 1500)); console.log(JSON.stringify(r.aligned?.words?.map((w) => [w.w, w.start, w.end, w.score])).slice(0, 900)); }
