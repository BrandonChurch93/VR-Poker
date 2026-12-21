# B16001 | Cash origin, observation 1

Base b77881f3bf6f14286ebb38533b6c5f55719c441f. Linux, Node 20.20.2, npm 10.8.2. From repository root after locked npm ci --ignore-scripts --no-audit --no-fund. One capture-mode engine with no preset; no rendering, playback or audio files. The comparison projects both points using the offline mixer's equal-power model facing negative z, not browser HRTF measurements. Time labels are stepped ticks; early and stamp use next tick. Row indices are zero-based.

## Invocation

```sh
test $(df -B1 --output=avail .|tail -1) -ge 5368709120 && time timeout -s KILL 30 node --import tsx --input-type=module -e '
import { config } from "./src/core/config.ts";
import { createEngine } from "./src/core/engine.ts";
import { makeSystems } from "./src/core/systems.ts";
import { TUNING } from "./src/sound/tuning.ts";
import { placeOf } from "./tools/lib/mixer.mjs";
const sys = makeSystems();
const engine = createEngine({seed:16001,mode:"capture",autoplay:true,config,systems:sys.systems});
const w = engine.world, log = x => console.log(JSON.stringify(x));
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
log({steps:w.tick,records:count,unmoved:[...watch.keys()],soundRows:w.sound.events.length});'
```

## Standard output (exit 0)

```text
{"tickHz":60,"systems":["hands","things","moves","moves.madeUpPlayer","game.activity","game.shopGives","game","things.shows","sal","vince","donnie","room","shop","talk","sound","ui"],"standIns":["moves"]}
{"tick":3363,"i":0,"e":{"kind":"ante_paid","seat":"Donnie","stacks":1,"dollars":10,"allIn":false,"tick":3363,"hand":1},"batch":["ante_paid"],"early":[3364,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":72,"tick":3363,"action":"play","id":"money.push","kind":"sound","at":[0.39999999999999997,0.74,0],"source":"seat:Donnie","gain":0.142355,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Donnie.14","p":[0.3308152496870607,0.785,0.07411299159331247],"where":"table","owner":"Donnie","spot":"pile","held":null},"now":{"id":"stack.Donnie.14","p":[0.3308152496870607,0.785,0.07411299159331247],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Donnie","ante",3364,0,1],"from":[0.3308152496870607,0.785,0.07411299159331247],"path":true,"pathT0":3364,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.11092459239850357,"row":{"left":0.4496895730891231,"right":0.8931849124648951,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":-5.960571213816495,"azimuth":23.962488974578182},"stamp":{"left":0.47358630633068477,"right":0.8807474158100373,"distanceM":0.9817092645383665,"fall":1,"lrDb":-5.389044825069669,"azimuth":21.82894159671542}}}
{"firstMotion":3365,"fromTick":3363,"stack":{"id":"stack.Donnie.14","p":[0.3076614741166385,0.8008825048778729,0.06486470971698877],"where":"air","owner":null,"spot":"pot","held":null}}
{"tick":3393,"i":0,"e":{"kind":"ante_paid","seat":"Vince","stacks":1,"dollars":10,"allIn":false,"tick":3393,"hand":1},"batch":["ante_paid"],"early":[3394,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":73,"tick":3393,"action":"play","id":"money.push","kind":"sound","at":[-0.39999999999999997,0.74,0],"source":"seat:Vince","gain":0.166922,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Vince.14","p":[-0.4141847503129393,0.785,0.03061299159331247],"where":"table","owner":"Vince","spot":"pile","held":null},"now":{"id":"stack.Vince.14","p":[-0.4141847503129393,0.785,0.03061299159331247],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Vince","ante",3394,0,1],"from":[-0.4141847503129393,0.785,0.03061299159331247],"path":true,"pathT0":3394,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.05624377650667366,"row":{"left":0.8931849124648951,"right":0.4496895730891231,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":5.960571213816495,"azimuth":-23.962488974578182},"stamp":{"left":0.9014874790250711,"right":0.43280518153208614,"distanceM":1.0486218468914912,"fall":0.9536326207244065,"lrDb":6.37334495177854,"azimuth":-25.47360166122891}}}
{"firstMotion":3395,"fromTick":3393,"stack":{"id":"stack.Vince.14","p":[-0.3850388922825106,0.8027754996030647,0.03246837021781674],"where":"air","owner":null,"spot":"pot","held":null}}
{"tick":3564,"i":0,"e":{"kind":"ante_paid","seat":"Sal","stacks":1,"dollars":10,"allIn":false,"tick":3564,"hand":1},"batch":["ante_paid"],"early":[3565,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":83,"tick":3564,"action":"play","id":"money.push","kind":"sound","at":[0,0.74,-0.39999999999999997],"source":"seat:Sal","gain":0.148076,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Sal.14","p":[-0.3137847503129393,0.785,-0.33498700840668755],"where":"table","owner":"Sal","spot":"pile","held":null},"now":{"id":"stack.Sal.14","p":[-0.3137847503129393,0.785,-0.33498700840668755],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Sal","ante",3565,0,1],"from":[-0.3137847503129393,0.785,-0.33498700840668755],"path":true,"pathT0":3565,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.3235931992562046,"row":{"left":0.7071067811865476,"right":0.7071067811865475,"distanceM":1.3789851340750559,"fall":0.7251709792149011,"lrDb":1.928654933106574e-15,"azimuth":0},"stamp":{"left":0.8298319257530133,"right":0.5580134182983822,"distanceM":1.3401040185232838,"fall":0.7462107315385424,"lrDb":3.4469099376845875,"azimuth":-14.256014538075652}}}
{"firstMotion":3566,"fromTick":3564,"stack":{"id":"stack.Sal.14","p":[-0.2887041667103762,0.8037394061849729,-0.3161272659546561],"where":"air","owner":null,"spot":"pot","held":null}}
{"tick":4369,"i":0,"e":{"kind":"ante_paid","seat":"You","stacks":1,"dollars":10,"allIn":false,"tick":4369,"hand":1},"batch":["ante_paid"],"early":[4370,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":100,"tick":4369,"action":"play","id":"money.push","kind":"sound","at":[0,0.74,0.39999999999999997],"source":"seat:You","gain":0.179725,"take":1,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[]}
{"tick":5313,"i":0,"e":{"kind":"move","seat":"Donnie","round":"before_draw","move":"bet","stacks":1,"dollars":10,"lastRaiseAllowed":false,"allIn":false,"raisedWhose":null,"foldedWhenCheckWasFree":false,"stacksSlidBack":0,"why":{"code":"pair_bets","words":"he holds one pair and bets it: this is one of his loose hands"},"tick":5313,"hand":1},"batch":["move","turn_started"],"early":[5314,1],"head":{"p":[0,1.2,0.9],"q":[0,0,0,1]},"rows":[{"index":143,"tick":5313,"action":"play","id":"money.push","kind":"sound","at":[0.39999999999999997,0.74,0],"source":"seat:Donnie","gain":0.147195,"take":0,"rate":1,"loop":false,"key":null,"offsetTicks":0,"fadeTicks":0}],"stacks":[{"before":{"id":"stack.Donnie.12","p":[0.3313631127293806,0.779,0.07189436166622454],"where":"table","owner":"Donnie","spot":"pile","held":null},"now":{"id":"stack.Donnie.12","p":[0.3313631127293806,0.779,0.07189436166622454],"where":"air","owner":null,"spot":"pot","held":null},"stamp":["Donnie","bet",5314,0,1],"from":[0.3313631127293806,0.779,0.07189436166622454],"path":true,"pathT0":5314,"priorDelta":0,"cueDelta":0}],"compare":{"deltaM":0.10677462963454197,"row":{"left":0.4496895730891231,"right":0.8931849124648951,"distanceM":1.0870142593360954,"fall":0.9199511334936488,"lrDb":-5.960571213816495,"azimuth":23.962488974578182},"stamp":{"left":0.4738140848597684,"right":0.880624899141797,"distanceM":0.9863069809739228,"fall":1,"lrDb":-5.383659881135231,"azimuth":21.80861774357539}}}
{"firstMotion":5315,"fromTick":5313,"stack":{"id":"stack.Donnie.12","p":[0.31314861234901403,0.792830779651823,0.07151232465530745],"where":"air","owner":null,"spot":"pot","held":null}}
{"steps":5434,"records":5,"unmoved":[],"soundRows":149}

```

## Timing and diagnostic output

```text

real	0m6.527s
user	0m10.306s
sys	0m0.521s

```
