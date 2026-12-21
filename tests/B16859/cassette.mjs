// Historical audit of the two held cassette sources, not a gate expecting a permanent gap.
// No playback, API, ledger write, encoding or export. Run from the repository root.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, readdirSync} from "node:fs";
import {decode} from "../../pipeline/sound/lib/files.mjs";
import {NAMED_APART} from "../../pipeline/sound/lib/pieces.mjs";
import {oneRoads, checksFor, readOneSilence, mayRuleOut} from "../../pipeline/sound/lib/shape.mjs";
import {checkBasics, countingParts, db, peak} from "../../tools/lib/audiochecks.mjs";

const id="tape.load", json=p=>JSON.parse(readFileSync(p,"utf8"));
const checks=json("config/showcase.json").elevenlabs.checks;
const row=json("sound/sounds.json").sounds.find(s=>s.id===id);
const shipped=json("public/audio/manifest.json"), register=json("parts/PARTS.json").rows.find(r=>r.id==="sound."+id);
assert.equal(row.kind,"one");
assert.equal(NAMED_APART[id],"M44");
assert.equal(register.state,"stand-in");
assert.deepEqual(register.files,[]);
assert(!shipped.items[id] && shipped.notShipped.some(r=>r.row===id));
for(const s of ["tape.buttons","tape.hiss","tape.donnie"])assert(shipped.items[s].pieces.length);
const names=["tape.load.take1.wav","tape.load.take1.remake.wav"];
assert.deepEqual(readdirSync("audio/sfx/source").filter(s=>s.startsWith(id+".")).sort(),[...names].sort());
const history=readFileSync("audio/records/tape.load.md","utf8");
const answers=["A car turn signal clicking.","A cassette tape player fast forwarding.","A zipper being zipped."];
for(const answer of answers)assert(history.includes(answer));
console.log(row.sounds_like, "exclude:", row.must_not, "limit:",checks.oneSilenceMaxSeconds);
for(const [index,name] of names.entries()){
  const path="audio/sfx/source/"+name;
  const hash=createHash("sha256").update(readFileSync(path)).digest("hex");
  assert(history.includes(hash.slice(0,16)));
  const {mono,rate,seconds,channels}=decode(path);
  assert(checkBasics(mono,rate,row,checks).every(r=>r.pass));
  const own=checksFor(row,checks,name);
  const r=oneRoads(mono,rate,{checks,own,named:!!NAMED_APART[id],maxSeconds:readOneSilence().maxSeconds});
  const {slivers}=countingParts(mono,rate,checks);
  console.log(name,hash,{rate,seconds,channels,slivers});
  console.log("counted parts [s,s,dB relative to peak]",r.parts.map(({start,end})=>
    [start,end,+(db(peak(mono.subarray(Math.round(start*rate),Math.round(end*rate))))-db(peak(mono))).toFixed(2)]));
  console.log({state:r.state,hole:r.hole,trimShapeOnly:r.afterTrim?.pass,eligibleByLength:r.mayOwn,
    proposed:r.mayOwn?r.ownSeconds:null,actualLimit:own.oneSilenceMaxSeconds});
  assert(!r.whole.pass && !r.withOwn?.pass);
  assert(["held","trimmed, named"].includes(r.state));
  assert.equal(r.mayOwn,index===0);
  // These are the archived descriptions, not a new listening or a quality judgment by the tool.
  assert.equal(mayRuleOut(r).ok,!r.mayOwn);
  assert(mayRuleOut(r,{described:index===0?answers.join(" "):""}).ok);
}
