import { timeCuts } from "/home/user/workspace/VR-Poker/pipeline/sound/timing.mjs";
const [dir, ...ids] = process.argv.slice(2);
for (const r of timeCuts({ cutsDir: dir, ids, write: false })) console.log(dir.split("/").pop(), r.id, JSON.stringify({ passed: r.verdict.passed, state: r.verdict.state, why: r.verdict.why, ws: r.verdict.wordlessStart, sow: r.verdict.soundOutsideWords, sound: [r.sound.from, r.sound.to], runs: r.sound.runs, wt: r.verdict.wordTimes.map((w) => `${w.w} ${w.start}-${w.end}`).join(" | "), ruled: r.verdict.ruled }));
