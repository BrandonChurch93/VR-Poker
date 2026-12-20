// Read-only comparison beyond the motion probe's schedule. Run from
// either clean product root using the checkout's node_modules/.bin/tsx.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
const git = (...args) => execFileSync("git", args, {encoding:"utf8"}).trim();
assert(!git("status","--porcelain"));
const load = name => import(resolve("src",name+".ts"));
const {startNight}=await load("capture/worldtake");
const {config}=await load("core/config");
const {scriptedHands}=await load("hands/sources/scripted");
const {tablePort}=await load("hands/table-port");
const {moneyOf,worthOf,potOf}=await load("scenes/table/money");
const {readTheList}=await load("sound/testing/listread");
const list=(await readTheList()).said;
const labels=["deal","player","pace","hands.motion","man.Sal","man.Donnie","man.Vince",
  ...["sal","donnie","vince"].flatMap(name=>[name+".business",name+".look"])];
const hashes=Object.fromEntries(["game","cash","streams","positionsOutsideLift","rotation","ownership","input"].map(k=>[k,createHash("sha256")]));
const add=(k,v)=>hashes[k].update(JSON.stringify(v)+"\n");
const {engine,setSource}=startNight({preset:"night.later",seed:1987,autoplay:true});
const w=engine.world,controls=scriptedHands(config,tablePort,engine.ctx.random,[]);
setSource({name:"scripted",gripBlend:1,at:(t,world)=>{
  const v=controls.at(t,world);add("input",[t,v]);return v;
}});
let id="",held=false,taken=-1,end=-1,landed=-1,release=-1,air=-1;
const lift=[];
for(let i=0;i<1700;i++){
  engine.step(1);
  const v=w.game.view,t=w.tick;
  if(!id&&v?.stage==="before_draw"&&v.potDollars>0&&w.things.list.filter(o=>o.kind==="card"&&o.owner==="You"&&o.asleep&&o.data.spot==="row"&&!o.data.path).length===5){
    const pile=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep&&!o.data.path);
    if(pile.length){
      id=pile.reduce((a,b)=>b.p[1]>a.p[1]?b:a).id;
      controls.add([{do:"take",hand:"right",thing:id},{do:"toss",hand:"right",toward:[1.4,1.1]},{do:"rest",hand:"right"}]);
    }
  }
  if(!id)continue;
  const a=w.things.list.find(o=>o.id===id);
  if(a.heldBy==="right")held=true;
  else if(held&&release<0)release=t;
  if(w.things.happened.some(e=>e.id===id&&e.what==="came_back")){taken=t;end=a.data.pathT0+1;}
  if(taken>0&&t<=end)lift.push([t,...a.p]);
  if(taken>0&&air<0&&a.where==="air")air=t;
  if(taken>0&&landed<0&&a.where==="table"&&a.asleep&&!a.heldBy&&!a.data.path)landed=t;
  add("game",w.game);
  add("cash",[worthOf(potOf(w.things)),...["You","Sal","Vince","Donnie"].map(s=>worthOf(moneyOf(w.things,s)))]);
  add("streams",labels.map(k=>engine.ctx.random.stream(k).save()));
  add("positionsOutsideLift",w.things.list.map(o=>[o.id,o.id===id&&t>taken&&t<end?null:o.p]));
  add("rotation",w.things.list.map(o=>[o.id,o.q]));
  add("ownership",w.things.list.map(o=>[o.id,o.where,o.owner,o.heldBy]));
}
assert(held&&release>0&&taken>0&&end>taken&&air===end+1&&landed>air);
const traces=Object.fromEntries(Object.entries(hashes).map(([k,v])=>[k,v.digest("hex")]));
writeFileSync(process.argv[2],JSON.stringify({commit:git("rev-parse","HEAD"),tree:git("rev-parse","HEAD^{tree}"),
  list,labels,id,release,taken,end,air,landed,finalTick:w.tick,traces,lift},null,2)+"\n");
