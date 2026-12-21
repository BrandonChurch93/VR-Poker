# B16001 | Final comparison 3

Passed on the code committed unmodified as 38f3f0079e3f834d7da943bcdeb6d644fd063203 (parent b77881f3bf6f14286ebb38533b6c5f55719c441f). Only src/sound/system.ts changed, at 518 and after 909.

Run in the product root with the proof checkout beside it at ../proof (baseline 88c29c7caf492a46a4536b93918c657378cd2de4). Same Node, lock and engine setup as trace.md. The literal command was inspected and the JS syntax checked with node --check --input-type=module before launch. Attempt 2, recorded separately, failed before the engine started.

This compares all logged batch, state and motion observations and every recorded payment field except at. Positions are checked against the four unique baseline stack origins and the unchanged player seat, again after movement; projected channels are compared to the baseline stamp projections. Unrelated rows were counted but not individually recorded. PLAYED.md was compared in memory, without a generator command or report writes.

The source correction admits only a sole NPC stack already shown on a path to the pot with a unique current stamp, an exact origin and no hold or wait. The player, keys, groups, take-backs, competing events and missing or conflicting evidence keep the existing sound. Only the player fallback was exercised directly; other exclusions follow from source inspection.

## Invocation

```sh
test $(df -B1 --output=avail .|tail -1) -ge 5368709120 && time timeout -s KILL 30 node --import tsx --input-type=module -e '
import { readFileSync } from "node:fs";
import { isDeepStrictEqual as same } from "node:util";
import { gameRows,playedText,playedTable,readTree,readPapers,readPlan } from "./src/sound/testing/played.mjs";
const baseline=readFileSync("../proof/tests/B16001/trace.md","utf8").split("\n").filter(l=>l.startsWith("{")).map(l=>JSON.parse(l));
const observed=[];
import { config } from "./src/core/config.ts";
import { createEngine } from "./src/core/engine.ts";
import { makeSystems } from "./src/core/systems.ts";
import { TUNING } from "./src/sound/tuning.ts";
import { placeOf } from "./tools/lib/mixer.mjs";
const sys = makeSystems();
const engine = createEngine({seed:16001,mode:"capture",autoplay:true,config,systems:sys.systems});
const w = engine.world, log = x => observed.push(JSON.parse(JSON.stringify(x)));
const snap = t => ({id:t.id,p:[...t.p],where:t.where,owner:t.owner,spot:t.data.spot,held:t.heldBy});
const dist = (a,b) => Math.hypot(...a.map((x,i)=>x-b[i]));
const watch = new Map();
let prior = new Map(), last=7999, count=0;
log({tickHz:config.clock.tickHz,systems:sys.systems.map(s=>s.name),standIns:sys.standIns});
while (w.tick<=last && !w.game.over) {
  const tick=w.tick, offset=w.sound.events.length;
  engine.step(1);
  const cash=w.things.list.filter(t=>t.kind==="stack");
  for(const [id,start] of watch) {
    const t=cash.find(t=>t.id===id);
    if(t && dist(start.p,t.p)>1e-8) {
      log({firstMotion:tick,fromTick:start.tick,stack:snap(t)});
      watch.delete(id);
    }
  }
  const events=w.game.happenings, early=w.things.shownEarly;
  for(const [i,e] of events.entries()) {
    if(!["ante_paid","move","keys_matched"].includes(e.kind) || !(e.stacks>0)) continue;
    const seat=e.seat??e.man, kind=e.kind==="ante_paid"?"ante":e.move??"call";
    if(e.kind==="move" && seat!=="You") last=Math.min(last,tick+120);
    const rows=w.sound.events.slice(offset).map((r,j)=>({index:offset+j,...r})).filter(r=>r.id==="money.push" && r.source==="seat:"+seat);
    const matched=cash.filter(t=>t.data.mvSeat===seat && t.data.mvKind===kind && t.data.mvFirst===w.tick);
    const head=w.hands.head;
    const project = p => {
      const {left,right,distanceM,fall}=placeOf(p,head.p,TUNING.pannerRefDistanceM);
      return {left,right,distanceM,fall,lrDb:20*Math.log10(left/right),azimuth:Math.atan2(p[0]-head.p[0],head.p[2]-p[2])*180/Math.PI};
    };
    const stacks=matched.map(t=>{
      const d=t.data, from=[d.mvFx,d.mvFy,d.mvFz];
      const before=prior.get(t.id);
      watch.set(t.id,{tick,p:from});
      return {before,now:snap(t),stamp:[d.mvSeat,d.mvKind,d.mvFirst,d.mvNth,d.mvOf],from,path:d.path,pathT0:d.pathT0,wait:d.potWait,fromHand:d.mvFromHand,priorDelta:before&&dist(from,before.p),cueDelta:dist(from,t.p)};
    });
    const rec={tick,i,e,batch:events.map(h=>h.kind),early:[early?.tick,early?.n],head:{p:head.p,q:head.q},rows,stacks};
    if(rows.length===1 && rows[0].at && matched.length===1 && e.stacks===1 && early?.tick===w.tick && i<early.n) {
      const a=rows[0].at,b=stacks[0].from;
      rec.compare={deltaM:dist(a,b),row:project(a),stamp:project(b)};
    }
    log(rec); count++;
  }
  prior=new Map(cash.map(t=>[t.id,snap(t)]));
}
log({steps:w.tick,records:count,unmoved:[...watch.keys()],soundRows:w.sound.events.length});
const table=playedTable(gameRows(),readTree(),readPapers(),readPlan());
const pins=playedText(table)===readFileSync("src/sound/PLAYED.md","utf8");
const expected=[72,73,83,143];
const changed=[];
const strip=xs=>xs.map(x=>{
  if(!x.e) return x;
  const {compare,rows,...other}=x;
  return {...other,rows:rows.map(({at,...fields})=>fields)};
});
const nonPosition=same(strip(baseline),strip(observed));
let positions=true;
for (const a of observed.filter(x=>x.e)) {
  const b=baseline.find(x=>x.e&&x.tick===a.tick);
  const r=a.rows[0], old=b?.rows[0];
  const goal=expected.includes(r?.index)?b?.stacks[0]?.from:old?.at;
  const final=w.sound.events[r?.index];
  if(!same(r?.at,old?.at)) changed.push(r?.index);
  const ok=!!goal&&same(r?.at,goal)&&same(final?.at,goal)&&(!a.compare||same(a.compare.row,b?.compare?.stamp));
  positions=positions&&ok;
  console.log(JSON.stringify({tick:a.tick,id:a.stacks[0]?.now.id,row:r,before:old?.at,goal,ok}));
}
const result={summary:observed.at(-1),nonPosition,positions,changed,pins,faults:table.faults,missing:table.missingRoads};
console.log(JSON.stringify(result));
if(!nonPosition||!positions||!same(changed,expected)||!pins||table.faults.length||table.missingRoads.length)process.exitCode=1;'
```

## Standard output (exit 0)

```text
{"tick":3363,"id":"stack.Donnie.14","row":{"index":72,"tick":3363,"action":"play","id":"money.push","kind":"sound","at":[0.3308152496870607,0.785,0.07411299159331247],"source":"seat:Donnie","gain":0.142355,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},"before":[0.39999999999999997,0.74,0],"goal":[0.3308152496870607,0.785,0.07411299159331247],"ok":true}
{"tick":3393,"id":"stack.Vince.14","row":{"index":73,"tick":3393,"action":"play","id":"money.push","kind":"sound","at":[-0.4141847503129393,0.785,0.03061299159331247],"source":"seat:Vince","gain":0.166922,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},"before":[-0.39999999999999997,0.74,0],"goal":[-0.4141847503129393,0.785,0.03061299159331247],"ok":true}
{"tick":3564,"id":"stack.Sal.14","row":{"index":83,"tick":3564,"action":"play","id":"money.push","kind":"sound","at":[-0.3137847503129393,0.785,-0.33498700840668755],"source":"seat:Sal","gain":0.148076,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},"before":[0,0.74,-0.39999999999999997],"goal":[-0.3137847503129393,0.785,-0.33498700840668755],"ok":true}
{"tick":4369,"row":{"index":100,"tick":4369,"action":"play","id":"money.push","kind":"sound","at":[0,0.74,0.39999999999999997],"source":"seat:You","gain":0.179725,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},"before":[0,0.74,0.39999999999999997],"goal":[0,0.74,0.39999999999999997],"ok":true}
{"tick":5313,"id":"stack.Donnie.12","row":{"index":143,"tick":5313,"action":"play","id":"money.push","kind":"sound","at":[0.3313631127293806,0.779,0.07189436166622454],"source":"seat:Donnie","gain":0.147195,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0},"before":[0.39999999999999997,0.74,0],"goal":[0.3313631127293806,0.779,0.07189436166622454],"ok":true}
{"summary":{"steps":5434,"records":5,"unmoved":[],"soundRows":149},"nonPosition":true,"positions":true,"changed":[72,73,83,143],"pins":true,"faults":[],"missing":[]}

```

## Timing and diagnostic output

```text

real	0m8.014s
user	0m12.192s
sys	0m0.684s

```
