// Run with the checkout under review as cwd. No source changes or alternate timing.
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const imp = p => import(pathToFileURL(resolve(p)).href);
const { heldNight, laterLines, partsUnderTsx } = await imp("pipeline/sound/lib/heldnight.mjs");
const p = await partsUnderTsx();
const hz = p.clock.tickHz;
const [mode="page", seed="2"] = process.argv.slice(2);
const sha = execFileSync("git", ["rev-parse", "HEAD"], {encoding:"utf8"}).trim();
const old = mode === "older";
const requested = [], pending = new Map(), sirens = [], said = [];
let seen = 0;
const parts = {...p, olderTwoWants:old, pageWants(w, deps) {
  const ids = p.pageWants(w,deps);
  for (const id of ids) requested.push([id,w.tick]);
  for (const id of p.linesSetOff(w)) {
    if (!pending.has(id)) pending.set(id,new Map());
    const byTick = pending.get(id);
    byTick.set(w.tick,byTick.get(w.tick-1) ?? w.tick);
  }
  for (const line of w.talk.started ?? []) said.push([line.lineId,w.tick,line.momentId,line.endTick]);
  const ev = w.sound.events;
  for (;seen<ev.length;seen++) if(ev[seen].id==="street.siren_pass") sirens.push([ev[seen].action,ev[seen].tick]);
  return ids;
}};
if (mode === "wired") parts.soundsWanted = (await imp("src/faces/wordless.ts")).wordlessWanted;
const [r] = await heldNight(parts,Number(seed),[1]);
const later = laterLines(r,hz);
const digest = x => createHash("sha256").update(JSON.stringify(x)).digest("hex");
const rows = r.lines.map(x => {
  return {id:x.id,t:x.tick,m:x.momentId,state:x.state,coming:x.noticeTicks,
    pending:pending.get(x.id)?.get(x.tick-1)??null,ask:requested.filter(([id,t])=>id===x.id && t<=x.tick).at(-1)?.[1]??null,
    start:x.startedAt,whenTick:x.when*hz,offsetExtra:x.intoSeconds,end:x.endTick,stop:x.stopAt};
});
const lag = rows.filter(x=>Math.abs(x.whenTick-x.t)>1e-6);
const report = {sha,mode,seed,hz,ended:r.endedAt,plays:rows.length,said:said.length,
  timeline:digest(said),idSequence:digest(rows.map(x=>x.id)),sirens,later,
  held:r.held.length,lag:lag.map(x=>[x.id,x.t,Math.round(x.whenTick-x.t)]),
  never:r.never.length,unmatched:r.startsNotMatched,stats:r.stats,
  extraOffset:rows.filter(x=>x.offsetExtra!==0).length,
  stopRows:r.rows.filter(x=>x.stop),rows};
console.log(JSON.stringify(report));
