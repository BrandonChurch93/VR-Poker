import { decode } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/files.mjs";
import { soundRuns, NOTE_MARKS, RUNS_BY } from "/home/user/workspace/VR-Poker/tools/lib/audiochecks.mjs";
import { stopStartOf } from "/home/user/workspace/VR-Poker/pipeline/sound/lib/noword.mjs";
const r2 = (x) => Math.round(x * 100) / 100;
const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return r2(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2); };
for (const arg of process.argv.slice(2)) {
  const [name, p] = arg.split("=");
  const d = decode(p);
  const runs = soundRuns(d.mono, d.rate, NOTE_MARKS.runJoinSeconds, NOTE_MARKS.runWithinDb, RUNS_BY.level);
  const starts = runs.map((r) => r.start);
  const s2s = starts.slice(1).map((s, i) => r2(s - starts[i]));
  const gaps = runs.slice(1).map((r, i) => r2(r.start - runs[i].end));
  const lengths = runs.map((r) => r2(r.end - r.start));
  const ss = stopStartOf({ lengths, gaps });
  console.log(`${name} | ${d.seconds.toFixed(2)} s | bursts ${runs.length} | start-to-start ${JSON.stringify(s2s)} | median ${med(s2s)} | longest silence ${gaps.length ? Math.max(...gaps).toFixed(2) : "none"} | burst lengths ${JSON.stringify(lengths)} | stop-start check ${ss.named ? "NAMES it: " + ss.why.join("; ") : "does not name it"}`);
}
