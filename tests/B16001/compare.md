# B16001 | Failed invocation 2 — do not execute

The numbered display of the baseline Markdown was inadvertently spliced into the inline command, including the closing quote and remaining lines. The parser stopped before the engine ran. This is a failed start, not a comparison or evidence for the patch. The lines inside the transcript that look like observations are echoed baseline material. This file is kept only to account for the failed attempt.

## Invocation

~~~~text
test $(df -B1 --output=avail .|tail -1) -ge 5368709120 && time timeout -s KILL 30 node --import tsx --input-type=module -e '
import { readFileSync } from "node:fs";
import { isDeepStrictEqual as same } from "node:util";
import { gameRows,playedText,playedTable,readTree,readPapers,readPlan } from "./src/sound/testing/played.mjs";
const baseline=readFileSync("../proof/tests/B16001/trace.md","utf8").split("\n").filter(l=>l.startsWith("{")).map(l=>JSON.parse(l));
const observed=[];
     9	import { config } from "./src/core/config.ts";
    10	import { createEngine } from "./src/core/engine.ts";
    11	import { makeSystems } from "./src/core/systems.ts";
    12	import { TUNING } from "./src/sound/tuning.ts";
    13	import { placeOf } from "./tools/lib/mixer.mjs";
    14	const sys = makeSystems();
    15	const engine = createEngine({seed:16001,mode:"capture",autoplay:true,config,systems:sys.systems});
    16	const w = engine.world, log = x => observed.push(JSON.parse(JSON.stringify(x)));
    17	const snap = t => ({id:t.id,p:[...t.p],where:t.where,owner:t.owner,spot:t.data.spot,held:t.heldBy});
    18	const dist = (a,b) => Math.hypot(...a.map((x,i)=>x-b[i]));
    19	const watch = new Map();
    20	let prior = new Map(), last=7999, count=0;
    21	log({tickHz:config.clock.tickHz,systems:sys.systems.map(s=>s.name),standIns:sys.standIns});
    22	while (w.tick<=last && !w.game.over) {
    23	  const tick=w.tick, offset=w.sound.events.length;
    24	  engine.step(1);
    25	  const cash=w.things.list.filter(t=>t.kind==="stack");
    26	  for(const [id,start] of watch) {
    27	    const t=cash.find(t=>t.id===id);
    28	    if(t && dist(start.p,t.p)>1e-8) {
    29	      log({firstMotion:tick,fromTick:start.tick,stack:snap(t)});
    30	      watch.delete(id);
    31	    }
    32	  }
    33	  const events=w.game.happenings, early=w.things.shownEarly;
    34	  for(const [i,e] of events.entries()) {
    35	    if(!["ante_paid","move","keys_matched"].includes(e.kind) || !(e.stacks>0)) continue;
    36	    const seat=e.seat??e.man, kind=e.kind==="ante_paid"?"ante":e.move??"call";
    37	    if(e.kind==="move" && seat!=="You") last=Math.min(last,tick+120);
    38	    const rows=w.sound.events.slice(offset).map((r,j)=>({index:offset+j,...r})).filter(r=>r.id==="money.push" && r.source==="seat:"+seat);
    39	    const matched=cash.filter(t=>t.data.mvSeat===seat && t.data.mvKind===kind && t.data.mvFirst===w.tick);
    40	    const head=w.hands.head;
    41	    const project = p => {
    42	      const {left,right,distanceM,fall}=placeOf(p,head.p,TUNING.pannerRefDistanceM);
    43	      return {left,right,distanceM,fall,lrDb:20*Math.log10(left/right),azimuth:Math.atan2(p[0]-head.p[0],head.p[2]-p[2])*180/Math.PI};
    44	    };
    45	    const stacks=matched.map(t=>{
    46	      const d=t.data, from=[d.mvFx,d.mvFy,d.mvFz];
    47	      const before=prior.get(t.id);
    48	      watch.set(t.id,{tick,p:from});
    49	      return {before,now:snap(t),stamp:[d.mvSeat,d.mvKind,d.mvFirst,d.mvNth,d.mvOf],from,path:d.path,pathT0:d.pathT0,wait:d.potWait,fromHand:d.mvFromHand,priorDelta:before&&dist(from,before.p),cueDelta:dist(from,t.p)};
    50	    });
    51	    const rec={tick,i,e,batch:events.map(h=>h.kind),early:[early?.tick,early?.n],head:{p:head.p,q:head.q},rows,stacks};
    52	    if(rows.length===1 && rows[0].at && matched.length===1 && e.stacks===1 && early?.tick===w.tick && i<early.n) {
    53	      const a=rows[0].at,b=stacks[0].from;
    54	      rec.compare={deltaM:dist(a,b),row:project(a),stamp:project(b)};
    55	    }
    56	    log(rec); count++;
    57	  }
    58	  prior=new Map(cash.map(t=>[t.id,snap(t)]));
    59	}
    60	log({steps:w.tick,records:count,unmoved:[...watch.keys()],soundRows:w.sound.events.length});'
    61	```
    62	
    63	## Standard output (exit 0)
    64	
    65	```text
    66	{"tickHz":60,"systems":["hands","things","moves","moves.madeUpPlayer","game.activity","game.shopGives","game","things.shows","sal","vince","donnie","room","shop","talk","sound","ui"],"standIns":["moves"]}
    67	{"tick":3363,"i":0,"e":{"kind":"ante_paid","seat":"Donnie","stacks":1,"dollars":10,"allIn":false,"tick":3363,"hand":1},"batch":["ante_paid"],"early":[3364,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":72,"tick":3363,"action":"play","id":"money.push","kind":"sound","at":[0.39999999999999997,0.74,0],"source":"seat:Donnie","gain":0.142355,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Donnie.14","p":[0.3308152496870607,0.785,0.07411299159331247],"where":"table","owner":"Donnie","spot":"pile","held":null},"now":{"id":"stack.Donnie.14","p":[0.3308152496870607,0.785,0.07411299159331247],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Donnie","ante",3364,0,1],"from":[0.3308152496870607,0.785,0.07411299159331247],"path":true,"pathT0":3364,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.11092459239850357,"row":{"left":0.4496895730891231,"right":0.8931849124648951,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":-5.960571213816495,"azimuth":23.962488974578182},"stamp":{"left":0.47358630633068477,"right":0.8807474158100373,"distanceM":0.9817092645383665,"fall":1,"lrDb":-5.389044825069669,"azimuth":21.82894159671542}}}
    68	{"firstMotion":3365,"fromTick":3363,"stack":{"id":"stack.Donnie.14","p":[0.3076614741166385,0.8008825048778729,0.06486470971698877],"where":"air","owner":null,"spot":"pot","held":null}}
    69	{"tick":3393,"i":0,"e":{"kind":"ante_paid","seat":"Vince","stacks":1,"dollars":10,"allIn":false,"tick":3393,"hand":1},"batch":["ante_paid"],"early":[3394,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":73,"tick":3393,"action":"play","id":"money.push","kind":"sound","at":[-0.39999999999999997,0.74,0],"source":"seat:Vince","gain":0.166922,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Vince.14","p":[-0.4141847503129393,0.785,0.03061299159331247],"where":"table","owner":"Vince","spot":"pile","held":null},"now":{"id":"stack.Vince.14","p":[-0.4141847503129393,0.785,0.03061299159331247],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Vince","ante",3394,0,1],"from":[-0.4141847503129393,0.785,0.03061299159331247],"path":true,"pathT0":3394,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.05624377650667366,"row":{"left":0.8931849124648951,"right":0.4496895730891231,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":5.960571213816495,"azimuth":-23.962488974578182},"stamp":{"left":0.9014874790250711,"right":0.43280518153208614,"distanceM":1.0486218468914912,"fall":0.9536326207244065,"lrDb":6.37334495177854,"azimuth":-25.47360166122891}}}
    70	{"firstMotion":3395,"fromTick":3393,"stack":{"id":"stack.Vince.14","p":[-0.3850388922825106,0.8027754996030647,0.03246837021781674],"where":"air","owner":null,"spot":"pot","held":null}}
    71	{"tick":3564,"i":0,"e":{"kind":"ante_paid","seat":"Sal","stacks":1,"dollars":10,"allIn":false,"tick":3564,"hand":1},"batch":["ante_paid"],"early":[3565,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":83,"tick":3564,"action":"play","id":"money.push","kind":"sound","at":[0,0.74,-0.39999999999999997],"source":"seat:Sal","gain":0.148076,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Sal.14","p":[-0.3137847503129393,0.785,-0.33498700840668755],"where":"table","owner":"Sal","spot":"pile","held":null},"now":{"id":"stack.Sal.14","p":[-0.3137847503129393,0.785,-0.33498700840668755],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Sal","ante",3565,0,1],"from":[-0.3137847503129393,0.785,-0.33498700840668755],"path":true,"pathT0":3565,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.3235931992562046,"row":{"left":0.7071067811865476,"right":0.7071067811865475,"distanceM":1.3789851340750559,"fall":0.7251709792149011,"lrDb":1.928654933106574e-15,"azimuth":0},"stamp":{"left":0.8298319257530133,"right":0.5580134182983822,"distanceM":1.3401040185232838,"fall":0.7462107315385424,"lrDb":3.4469099376845875,"azimuth":-14.256014538075652}}}
    72	{"firstMotion":3566,"fromTick":3564,"stack":{"id":"stack.Sal.14","p":[-0.2887041667103762,0.8037394061849729,-0.3161272659546561],"where":"air","owner":null,"spot":"pot","held":null}}
    73	{"tick":4369,"i":0,"e":{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":4369,"hand":1},"batch":["ante_paid"],"early":[4370,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":100,"tick":4369,"action":"play","id":"money.push","kind":"sound","at":[0,0.74,0.39999999999999997],"source":"seat:You","gain":0.179725,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[]}
    74	{"tick":5313,"i":0,"e":{"kind":"move","seat":"Donnie","round":"before_draw","move":"bet","stacks":1,"dollars":10,"lastRaiseAllowed":false,"allIn":false,"raisedWhose":null,"foldedWhenCheckWasFree":false,"stacksSlidBack":0,"why":{"code":"pair_bets","words":"he holds one pair and bets it: this is one of his loose hands"},"tick":5313,"hand":1},"batch":["move","turn_started"],"early":[5314,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":143,"tick":5313,"action":"play","id":"money.push","kind":"sound","at":[0.39999999999999997,0.74,0],"source":"seat:Donnie","gain":0.147195,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Donnie.12","p":[0.3313631127293806,0.779,0.07189436166622454],"where":"table","owner":"Donnie","spot":"pile","held":null},"now":{"id":"stack.Donnie.12","p":[0.3313631127293806,0.779,0.07189436166622454],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Donnie","bet",5314,0,1],"from":[0.3313631127293806,0.779,0.07189436166622454],"path":true,"pathT0":5314,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.10677462963454197,"row":{"left":0.4496895730891231,"right":0.8931849124648951,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":-5.960571213816495,"azimuth":23.962488974578182},"stamp":{"left":0.4738140848597684,"right":0.880624899141797,"distanceM":0.9863069809739228,"fall":1,"lrDb":-5.383659881135231,"azimuth":21.80861774357539}}}
    75	{"firstMotion":5315,"fromTick":5313,"stack":{"id":"stack.Donnie.12","p":[0.31314861234901403,0.792830779651823,0.07151232465530745],"where":"air","owner":null,"spot":"pot","held":null}}
    76	{"steps":5434,"records":5,"unmoved":[],"soundRows":149}
    77	
    78	```
    79	
    80	## Timing and diagnostic output
    81	
    82	```text
    83	
    84	real	0m6.527s
    85	user	0m10.306s
    86	sys	0m0.521s
    87	
    88	```
    89	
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

~~~~

## Standard output (exit 2)

```text

```

## Timing and diagnostic output

```text
file:///home/user/workspace/product/[eval1]:7
     9	import { config } from "./src/core/config.ts";
      	^^^^^^

SyntaxError: Unexpected token 'import'
    at compileSourceTextModule (node:internal/modules/esm/utils:346:16)
    at ModuleLoader.eval (node:internal/modules/esm/loader:241:18)
    at node:internal/process/execution:68:24
    at asyncRunEntryPointWithESMLoader (node:internal/modules/run_main:117:11)

Node.js v20.20.2

real	0m0.305s
user	0m0.248s
sys	0m0.028s
/bin/bash: line 60: 62: command not found
/bin/bash: line 61: 63: command not found
/bin/bash: line 62: 64: command not found
/bin/bash: line 63: 65: command not found
/bin/bash: line 59: 61: command not found
/bin/bash: line 64: 66: command not found
/bin/bash: line 65: 67: command not found
/bin/bash: line 66: 68: command not found
/bin/bash: line 67: 69: command not found
/bin/bash: line 68: 70: command not found
/bin/bash: line 69: 71: command not found
/bin/bash: line 70: 72: command not found
/bin/bash: line 71: 73: command not found
/bin/bash: line 72: 74: command not found
/bin/bash: line 73: 75: command not found
/bin/bash: line 74: 76: command not found
/bin/bash: line 75: 77: command not found
/bin/bash: line 77: 79: command not found
/bin/bash: line 78: 80: command not found
/bin/bash: line 79: 81: command not found
/bin/bash: line 80: 82: command not found
/bin/bash: line 76: 78: command not found
/bin/bash: line 81: 83: command not found
/bin/bash: line 82: 84: command not found
/bin/bash: line 83: 85: command not found
/bin/bash: line 84: 86: command not found
/bin/bash: line 85: 87: command not found
/bin/bash: eval: line 86: unexpected EOF while looking for matching ``'

```
