// From the subject worktree: node /absolute/evidence/tests/B15975/owner.mjs
// A diagnostic-only six-line projection, NOT a second visit, review mix, or listening copy.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const git = (...args) => execFileSync("git", args, {maxBuffer:4*1024**2});
const sha = b => createHash("sha256").update(b).digest("hex");
const get = rel => import(new URL(rel, pathToFileURL(process.cwd()+"/")));
const {renderMix,RATE} = await get("tools/lib/mixer.mjs");
const {decode,duckFor,roomArgsOf,referenceDistanceM,classOf,fallsWithDistance,gainDbOf,leastFadeArgs} = await get("tools/mix.mjs");
const receipt = JSON.parse(readFileSync(new URL("../B15967/receipt.json",import.meta.url)));
const api = name => {
  const bytes = git("show", receipt.evidence+":tests/B15970/observed/"+name+".json");
  assert.equal(sha(bytes),receipt.files[name].sha256);
  return JSON.parse(bytes);
};
const {mix,clock} = JSON.parse(readFileSync("config/showcase.json"));
const {items} = JSON.parse(readFileSync("public/audio/manifest.json"));
const heads = api("listener-api");
const ids = ["E1.06","E1.07","E1.08","E1.09","E1.10","E1.11"];
const events = api("sound-events-api").filter(r=>ids.includes(r.id));
assert.deepEqual(events.map(r=>r.id),ids);
const bank = new Map();
for(const row of events){
  assert(row.kind==="line" && row.action==="play" && !row.loop && row.rate===1 && row.offsetTicks===0);
  const source = receipt.used[["line",row.id,row.take].join("|")];
  assert.equal(source.road,"shipped");
  assert.equal(sha(readFileSync(source.file)),source.sha256);
  bank.set(row.id,decode(source.file));
}
const tickHz = clock.tickHz;
const m = renderMix({events,ticks:30*tickHz,tickHz,mix,listener:t=>heads[t].p,
  load:r=>bank.get(r.id),listed:r=>items[r.id].pieces[0],noPlace:"page",
  duck:duckFor(mix),...roomArgsOf(mix),referenceDistanceM,classOfRow:classOf,
  fallsWithDistance,gainOf:gainDbOf,...leastFadeArgs()});
let top=-1, peak=-1;
for(let n=0;n<m.left.length;n++){
  const a=Math.max(Math.abs(m.left[n]),Math.abs(m.right[n]));
  if(a>peak){peak=a;top=n}
}
const spans=events.map(r=>({id:r.id,start:r.tick*RATE/tickHz,end:r.tick*RATE/tickHz+bank.get(r.id).length}));
const expected=spans.filter(r=>r.start<=top&&top<r.end).map(r=>r.id);
const {voices,...otherHighest}=m.stats.highest;
const {highest,...otherStats}=m.stats;
const actual=voices.map(v=>v.id);
const hashJSON=obj=>sha(JSON.stringify(obj));
const result={
  subject:git("rev-parse","HEAD").toString().trim(), observer:sha(readFileSync(new URL(import.meta.url))),
  mixer:sha(readFileSync("tools/lib/mixer.mjs")), top, expected, actual, spans, highest, played:m.played,
  unchanged:{ left:sha(m.left), right:sha(m.right), played:hashJSON(m.played),
    statsExceptHighest:hashJSON(otherStats), highestExceptVoices:hashJSON(otherHighest) }
};
console.log(result.subject,top,expected,actual,result.unchanged);
writeFileSync(new URL("./"+result.subject+".json", import.meta.url),JSON.stringify(result,null,2)+"\n",{flag:"wx"});
assert.equal(m.skipped.length,0);
assert.equal(m.played.length,6);
assert.deepEqual(expected,["E1.08"]);
assert.equal(highest.byAVoice,true);
assert.equal(voices.find(v=>v.id==="E1.08")?.itsOwnHighestIsThisSample,true);
assert.deepEqual(actual,expected);
