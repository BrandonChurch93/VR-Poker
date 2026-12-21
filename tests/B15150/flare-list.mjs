// Run once in fresh plain Node. Same loader as tests/B15145/list-take.mjs.
// Capture only: no hand, script, timing or audio overrides, no mix or render.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, statfsSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";
import { fromSrc } from "../../tools/lib/src.mjs";
import { buildPhase6Take } from "../../tools/phase6takes.mjs";

const base = "12ae87145f6eddabe405728a8561f56d80172ce5";
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
const hash = x => createHash("sha256").update(x).digest("hex");
const dir = "deliver/looks/B15150";
const file = dir + "/list.flare-strike.s1987.take.json.gz";
const record = dir + "/list.record.json";
const disk = statfsSync(".");
assert(disk.bavail * disk.bsize > 5 * 2**30);
assert.equal(git("status", "--porcelain", "-uall"), "");
assert.equal(git("diff","--name-only",base,"HEAD","--","src","tools","config","script","public","package-lock.json"),"");
assert(!existsSync(file) && !existsSync(record));
const { countTimed, readTheList } = await fromSrc("sound","testing","listread.ts");
const { sound } = await fromSrc("sound","index.ts");
const { parseWorldTake, worldAt } = await fromSrc("capture","worldtake.ts");
const cold = countTimed();
assert.equal(cold.linesTimed, 0);
const list = await readTheList();
const manifest = readFileSync("public/audio/manifest.json");
const { items } = JSON.parse(manifest);
const moments = JSON.parse(readFileSync("script/moments.json")).moments;
assert.equal(list.items,Object.keys(items).length);
assert.equal(list.linesTimed,635);
assert.equal(list.wordKept,597);
const reaction = ["G4.12","G4.13","G4.14"];
for (const id of reaction) assert.equal(sound.lineSeconds(id),items[id].pieces[0].seconds);
const options = {seed:1987, lean:true, checkSound:false};
const { text, measures } = await buildPhase6Take("flare-strike",options);
writeFileSync(file,gzipSync(text),{flag:"wx"});
const packed = readFileSync(file), plain = gunzipSync(packed);
assert.equal(hash(plain),hash(text));
const take = parseWorldTake(plain.toString());
const hz = take.clock.tickHz, rows = take.slices;
const errors = [], issues = [];
const check = (ok,msg) => { if (!ok) errors.push(msg); };
const log = {base,proof:git("rev-parse","HEAD"),node:process.version,options,cold,list,manifest:hash(manifest),
  expanded:hash(plain),gzip:hash(packed),bytes:plain.length,gzipBytes:packed.length,measures,errors,issues};
const sounds = take.sound.filter(e=>e.kind==="line");
const starts = rows.talk.flatMap(([,r])=>r.started);
const lines = log.lines = starts.map(l=>{
  const id = l.lineId, key = "line:"+l.speaker;
  const moment = moments.find(m=>m.id===l.momentId), entry = moment?.entries.find(e=>e.id===id);
  const timing = items[id]?.timing, seconds = items[id]?.pieces[0]?.seconds;
  const plays = sounds.filter(e=>e.action==="play" && e.key===key && e.id===id && e.tick===l.startTick);
  const next = sounds.find(e=>e.key===key && e.tick>l.startTick && ["play","stop"].includes(e.action));
  const words = (timing?.words??[]).map(w=>({word:w.w,from:l.startTick+w.start*hz,to:l.startTick+w.end*hz}));
  const from = l.startTick + (timing?.sound.from??0)*hz;
  const until = l.startTick + (timing?.sound.to??seconds)*hz;
  const fileEnd = l.startTick + seconds*hz;
  const ticks = l.endTick-l.startTick;
  const cut = rows.talk.some(([,r])=>r.speaking.some(e=>e.lineId===id && e.startTick===l.startTick && e.cutTick!=null));
  check(Number.isFinite(seconds) && sound.lineSeconds(id)===seconds && ticks===Math.round(seconds*hz),id+" duration");
  check(plays.length===1 && !plays[0].silent && !l.notLoaded,id+" play");
  check(l.cutTick==null && !cut,id+" interrupted");
  check(until<=(next?.tick??Infinity) && words.every(w=>w.to<=(next?.tick??Infinity)),id+" same-key cut");
  if(until>take.ticks || words.some(w=>w.to>take.ticks)) issues.push(id+" exceeds raw take end");
  return {...l,level:moment?.level,lands:entry?.lands,seconds,ticks,from,until,fileEnd,words,next:next?.tick,cut};
});
const overlaps = log.overlaps = [];
for (const [i,a] of lines.entries()) for (const b of lines.slice(i+1)) {
  const span = Math.min(a.until,b.until)-Math.max(a.from,b.from);
  const crosses = [];
  for(const x of a.words) for(const y of b.words) {
    const shared = Math.min(x.to,y.to)-Math.max(x.from,y.from);
    if(shared>1e-8) crosses.push({x,y,shared});
  }
  if(span>1e-8 || crosses.length) overlaps.push({a:a.lineId,b:b.lineId,span,crosses});
}
check(!overlaps.length,"intersecting voice or word spans");
const events = rows.game.flatMap(([,g])=>g.happenings);
const paid = events.filter(e=>e.kind==="money_spent");
const strikes = events.filter(e=>e.kind==="thing_done" && e.name==="use.flare.strike");
const presses = rows.hands.flatMap(([,h])=>h.presses).filter(p=>/^shop[.](buy|use)/.test(p));
const on = worldAt(take,measures.useTriggeredTick??0);
const held = on.things.list.find(t=>t.id===measures.boughtThingId);
log.path = {paid,strikes,presses,held,grip:on.hands.right.holds,tracked:on.hands.right.tracked,bought:on.shop.bought};
check(!measures.faults.length && !measures.cardSkipped.length,"stock faults or skipped taps");
check(paid.length===1 && paid[0].what==="flare" && paid[0].to==="house" && paid[0].dollars===20 && paid[0].stacks===2,"payment");
check(presses.length===0 && measures.handSliceChanges>=100,"finger route");
check(measures.usedHand==="right" && held?.heldBy==="right" && on.hands.right.tracked && held?.id===on.hands.right.holds &&
  on.shop.bought.some(b=>b.uid===held?.id && b.item==="flare"),"two-way grip");
check(!measures.notHeldTicks && measures.heldTicks>0 && measures.recoveredTick>measures.useTriggeredTick,"grip and recovery");
check(strikes.length===1,"one strike");
const answers = lines.filter(l=>reaction.includes(l.lineId));
check(answers.map(l=>l.lineId).join()===reaction.join() && answers.map(l=>l.speaker).join()==="Sal,Donnie,Vince" &&
  answers.every(l=>l.momentId==="G4.m08" && l.words.length) && answers[0]?.setOffTick===strikes[0]?.happenedTick,"flare response sequence");
let samples=0;
for(let t=0;t<=take.ticks;t++) {
  const w=worldAt(take,t);
  if(w.tick!==t+take.startTick || !w.hands || !w.game || !w.shop || !w.men.Sal || !w.talk) {
    errors.push("unreadable "+t); break;
  }
  samples++;
}
log.replay = {samples,ticks:take.ticks,hz,events:take.sound.length,format:take.format,version:take.version};
check(samples===take.ticks+1 && worldAt(take,take.ticks).sound.events.length===take.sound.length,"timeline");
writeFileSync(record,JSON.stringify(log,null,2)+"\n",{flag:"wx"});
console.log(JSON.stringify({hash:log.expanded,lines:lines.map(l=>[l.lineId,l.startTick,l.endTick,l.from,l.until]),
  strike:measures.useTriggeredTick,grip:measures.heldFromTick,recovery:measures.recoveredTick,replay:log.replay,errors,issues}));
assert.deepEqual(errors,[]);
