// From checkout root: node tests/B16460/analyze.mjs tests/B16460/evidence
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
const json = path => JSON.parse(readFileSync(path));
const E=process.argv[2], t=JSON.parse(gunzipSync(readFileSync(E+"/trace.json.gz")));
const cfg=json("config/showcase.json"), hz=cfg.clock.tickHz, step=cfg.faces.stepHz;
const rows=json("public/audio/manifest.json").items;
const report=json(E+"/report.json"), pin=json("tests/B16460/pin.json");
assert.deepEqual(report.pin,pin);
assert(report.ok && report.errors.length===0 && !t.lost && !t.errors.length);
assert(t.frames.length && t.clicks.length===1 && t.clicks[0][1]);
const round=x=>{assert(Number.isFinite(x));return Math.round(x*1000)/1000};
const ms=x=>round(1000*x);
function dist(a) {
  a=a.slice().sort((x,y)=>x-y);
  if(!a.length)return null;
  const q=f=>round(a[Math.max(0, Math.ceil(f*a.length)-1)]);
  return {n:a.length,min:q(0),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1)};
}
const diff=a=>a.slice(1).map((x,i)=>x-a[i]);
const F=t.frames, wall=diff(F.map(f=>f[2])), ticks=diff(F.map(f=>f[0]));
const result={
  seed:t.probe.seed,flags:t.flags,audio:t.audio,states:t.state,draws:F.length,
  observedMs:round(t.end-t.start),tickSpan:t.endTick-t.startTick,held:t.held.length,
  interDrawMs:dist(wall),stallOver33:wall.filter(x=>x>100/3).length,stallOver50:wall.filter(x=>x>50).length,
  skippedTicks:ticks.reduce((n,x)=>n+Math.max(0,x-1),0),repeatedTicks:ticks.filter(x=>!x).length,
  drawObserverBodyMs:dist(F.map(f=>f[10]-f[2])),
  unbatchedFrames:F.filter(f=>f[5].length!==f[6]).length,
  missingFaces:F.filter(f=>!f[7]||!f[8]||!f[9]).length,
  playLog:t.events.filter(e=>e[1]==="play"),voices:[]
};
const col={Sal:7,Vince:8,Donnie:9};
const pose=(f,m)=>f[col[m]]?t.poses[f[col[m]][0]]:null;
for(const v of t.voices) {
  const {id,tick,offset,rate,when}=v, line=t.lines[id+"@"+tick];
  const entry=rows[id], timing=entry?.timing, words=timing?.words??[];
  const d={id,tick,invokedTick:v.invokedTick,offset,when,rate,detune:v.detune,loop:v.loop,
    duration:v.duration,prePostMs:ms(v.post[1]-v.pre[1]),stops:v.stops,
    logMatch:t.events.filter(r=>r[0]===id&&r[1]==="play"&&r[2]===tick).length};
  result.voices.push(d);
  if(!line||line.what!=="line"||!timing?.passed||!words.length) {d.excluded="not a checked spoken line";continue}
  assert(!v.loop && v.detune===0 && rate===1 && v.pre[2]==="running" && v.post[2]==="running");
  const a=json("public/faces/"+id+".json"), man=line.speaker, end=line.endTick;
  assert(a.man===man && a.hz===hz && a.steps.hz===step && a.steps.per===hz/step);
  const nominal=when+(v.duration-offset)/rate;
  const at=x=>(x-when)*rate+offset;
  const matching=F.filter(f=>f[0]>=tick&&f[0]<end);
  const active=matching.filter(f=>pose(f,man)?.[0]===id && pose(f,man)[1]==="playing");
  const after=F.find(f=>f[0]>=end);
  const shown=active.filter(f=>f[3]!==null && at(f[3])>=0 && at(f[3])<v.duration);
  const lead=f=>pose(f,man)[2]/a.hz-at(f[3]);
  const chosen=f=>{
    const i=Math.floor((f[0]-tick)/a.steps.per), s=a.steps.picks[0];
    return i>=s.length?a.frames-1:Math.min(a.frames-1,i*a.steps.per+Number(s[i]));
  };
  const plates=[];
  for(const [i,c] of t.plates.entries()) {
    if(c[0]!==id||c[2]<tick||c[2]>=end)continue;
    const visible=F.filter(f=>f[5].includes(i));
    const first=visible[0], stop=F.find(f=>f[2]>visible.at(-1)[2]);
    const target=words.reduce((best,w)=>Math.abs(w.start-(c[2]-tick)/hz)<Math.abs(best.start-(c[2]-tick)/hz)?w:best);
    plates.push({i,from:c[2],to:c[3],first:first[0],gone:stop?.[0]??null,draws:visible.length,
      outOfWindow:visible.filter(f=>f[0]<c[2]||f[0]>=c[3]).length,
      missedWhileDue:F.filter(f=>f[0]>=c[2]&&f[0]<c[3]&&!f[5].includes(i)).length,
      firstWord:target.w,wordAnchor:target.start,wordTickDelta:c[2]-tick-Math.round(target.start*hz),
      firstDrawMinusWordMs:ms(at(first[3])-target.start),
      goneMinusToTickMs:stop?ms(at(stop[3])-(c[3]-tick)/hz):null});
  }
  const checkedWords=words.map(w=>{
    const samples=matching.filter(f=>at(f[3])>=w.start && at(f[3])<w.end);
    const withWord=samples.filter(f=>f[5].some(i=>t.plates[i][0]===id&&t.plates[i][4].replaceAll("\n"," ").includes(w.w)));
    return [w.start,w.end,samples.length,withWord.length];
  });
  Object.assign(d,{man,end,checkedSound:timing.sound,wordSpan:[words[0].start,words.at(-1).end],
    scheduledEnd:nominal,deliveredEnd:v.ended?.[1]??null,deliveredMinusScheduledMs:v.ended?ms(v.ended[1]-nominal):null,
    preMinusScheduleMs:ms(v.pre[1]-when),
    firstPlayingTick:active[0]?.[0]??null,firstPlayingMs:active.length?ms(at(active[0][3])):null,
    firstDrawAtOrPastEndMs:after?ms(after[3]-nominal):null,
    active:active.length,expectedWindow:matching.length,wrongPick:active.filter(f=>pose(f,man)[2]!==chosen(f)).length,
    jaw:dist(active.map(f=>pose(f,man)[5]).filter(Number.isFinite)),
    faceToDrawWallMs:dist(shown.map(f=>f[2]-f[col[man]][1])),
    faceLeadAtDrawMs:dist(shown.map(f=>ms(lead(f)))),
    faceLeadAtApplyMs:dist(shown.map(f=>ms(pose(f,man)[2]/a.hz-at(f[col[man]][2])))),
    tickLeadAtDrawMs:dist(shown.map(f=>ms((f[0]-tick)/hz-at(f[3])))),
    nonRunning:matching.filter(f=>f[4]!=="running").length,
    plates,checkedWords});
}
console.log(JSON.stringify(result,null,2));
