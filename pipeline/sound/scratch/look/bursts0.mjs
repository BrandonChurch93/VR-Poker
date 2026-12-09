import { decode } from "/home/user/workspace/joincheck/pipeline/sound/lib/files.mjs";
import { laughRuns } from "/home/user/workspace/joincheck/pipeline/sound/lib/laugh.mjs";
const f=(x)=>x.toFixed(2);
for (const [n,p] of [["old","/tmp/look/old/C6.21.old.wav"],["A","audio/trials/laugh9/a-shipped/cuts/C6.21.wav"],["B","audio/trials/laugh9/b-take3-whole/cuts/C6.21.wav"],["C","audio/trials/laugh9/c-take2-cut/cuts/C6.21.wav"]]) {
  const d=decode(p); const runs=laughRuns(d.mono,d.rate);
  console.log(n, d.seconds.toFixed(3),"s;", runs.length,"bursts:", runs.map(r=>f(r.end-r.start)).join(", "),"| gaps:", runs.slice(1).map((r,i)=>f(r.start-runs[i].end)).join(", "));
}
