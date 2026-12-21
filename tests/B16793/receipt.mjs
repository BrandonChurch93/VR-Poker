// Read-only audit of the saved native run; no engine, browser or hook replay.
import {readFileSync} from "node:fs";
const records=readFileSync(new URL("./native.log",import.meta.url),"utf8")
  .split("\n").filter(x=>x.startsWith("B16793 ")).map(x=>JSON.parse(x.slice(7)));
const rows=label=>records.filter(x=>x.label===label);
const end=rows("final")[0];
console.log("ticks",end.tick,"engine",end.engineTick,"scheduler",end.schedulerTick,
  "clock/scheduler errors",end.errors.filter(x=>x.where!=="log").length,
  "original composite errors retained",end.errors.length);
for(const {tick,line:l,row:r} of rows("line")){
  const agrees=r?.tick===tick-1 && r.tick===l.startTick && r.action==="play" &&
    r.kind==="line" && r.id===l.lineId && r.key==="line:"+l.speaker &&
    r.source===l.speaker+".mouth" && r.offsetTicks===0 && !!r.silent===!!l.notLoaded;
  console.log(l.lineId,l.startTick,r.tick,r.source,"silent",!!r.silent,"talk/sound agree",agrees);
}
for(const s of rows("start")){
  console.log(s.id,"requested",s.requestedFrame,"PCM threshold",s.pcm.minus45);
  for(const where of ["source","panner"]){
    const m=rows("meter").filter(x=>x.id===s.id && x.where===where);
    const first=Math.min(...m.map(x=>x.first)), threshold=Math.min(...m.map(x=>x.minus45));
    console.log(where,"first",first,"delay",first-s.requestedFrame,"-45dB frame",threshold,
      "ms after request",(threshold-s.requestedFrame)/48);
  }
}
console.log("buffer hits",rows("buffer").filter(x=>x.hit).map(x=>x.id),
  "target demands",rows("demand").length,"singleton admissions",rows("admit").length,
  "peak",end.peakBytes,"headroom",rows("decode")[0].lineBudget-end.peakBytes);
