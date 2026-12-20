// Run with node_modules/.bin/tsx from the clean combined tree; no source edits.
import {writeFileSync,statfsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {startNight, TAKE_SLICES, worldAt} from '../../../src/capture/worldtake';
import {config,clockNumbers} from '../../../src/core/config';
import {scriptedHands} from '../../../src/hands/sources/scripted';
import {tablePort} from '../../../src/hands/table-port';
import {readTheList} from '../../../src/sound/testing/listread';
import {seatThree} from '../../../src/scenes/men/nightwrists.tool';
import {moneyOf} from '../../../src/scenes/table/money';
import {openPage,pngOf,writeRecord} from '../../../tools/lib/page.mjs';
const git=(...a)=>execFileSync("git",a,{encoding:"utf8"}).trim();
const tree=git("rev-parse","HEAD^{tree}");
const check=()=>{const s=statfsSync("."); if(s.bavail*s.bsize<5*2**30||git("status","--porcelain"))throw Error("need free space and clean tree")};
const dst=resolve("deliver/looks/B14770");
const tier=process.argv[2]??"rough";
check();
const list=(await readTheList()).said;
const rig=await seatThree(tier,true);
function record(side) {
  const n=startNight({preset:"night.later",seed:1987,autoplay:true});
  const w=n.engine.world,controls=scriptedHands(config,tablePort,n.engine.ctx.random,[]);
  n.setSource({name:"scripted",gripBlend:1,at:(t,w)=>controls.at(t,w)});
  n.engine.step(991-w.tick);
  const ten=moneyOf(w.things,"You").filter(o=>o.kind==="stack"&&o.where==="table"&&o.asleep&&!o.data.path).reduce((a,b)=>b.p[1]>a.p[1]?b:a);
  controls.add([{do:"take",hand:side,thing:ten.id},{do:"toss",hand:side,toward:[side==="left"?-1.4:1.4,1.1]},{do:"rest",hand:side}]);
  const held=side==="left"?1232:1283;
  n.engine.step(held-16-w.tick);
  const states=[];
  for(let i=0;i<22;i++){
    states.push(structuredClone(w));
    n.engine.step(1);
  }
  const rows=states.map(s=>s.things.list.find(o=>o.id===ten.id));
  if(rows[16].where!=="man"||rows[17].where!=="air"||rows[16].data.pathT0!==held-1)throw Error("not the live throw");
  return (offset)=>{
    const data=states.slice(offset),startTick=data[0].tick;
    const take={format:"vr-poker-world-take",version:1,preset:n.preset,seed:n.seed,mode:"capture",startTick,ticks:data.length-1,clock:clockNumbers(),autoplay:true,cards:null,line:null,captions:data[0].ui.captionsOn,script:[],
      slices:Object.fromEntries(TAKE_SLICES.map(s=>[s,data.map((w,i)=>[i,w[s]])])),
      sound:data.at(-1).sound.events,soundCount:data.map((w,i)=>[i,w.sound.events.length]),disturbances:[],standIns:[...n.set.standIns]};
    const state=worldAt(take,16),piece=state.things.list.find(o=>o.id===ten.id);
    if(state.tick!==held+offset||JSON.stringify(piece.p)!==JSON.stringify(rows[16+offset].p))throw Error("snapshot mismatch");
    return {take,piece,tick:state.tick};
  };
}
const runs={right:record("right"),left:record("left")};
rig.leave();
console.log("Captured registered throws",tree,list);
const {page,close,site}=await openPage({width:960,height:540,tier,seed:1987,query:{preset:"night.later"},timeoutMs:160000});
try{
  for(const [side,offset] of [["right",0],["left",0],["right",1],["left",1]]){
    check();
    const {take,piece,tick}=runs[side](offset),view=(side==="left"?"vince":"donnie")+"."+(offset?"seat":"close");
    const text=JSON.stringify(take);
    const result=await page.evaluate(async ({text,view})=>{
      const p=window.vrPoker;
      await p.loadTake(text);
      const png=p.still(view,8), info=p.info();
      return {png,stats:p.stats(),men:info.men,renderer:info.renderer,standIns:info.standIns};
    },{text,view});
    const {png,...meta}=result;
    const file=resolve(dst,view+"."+tick+"."+tier+".png"),bytes=pngOf(png);
    writeFileSync(file,bytes);
    writeRecord(file,{tree,what:"registered handback",view,tier,seed:1987,preset:take.preset,list,tick,start:take.startTick,frame:8,
      ten:{id:piece.id,where:piece.where,p:piece.p,q:piece.q},takeSHA256:createHash("sha256").update(text).digest("hex"),
      pngSHA256:createHash("sha256").update(bytes).digest("hex"),siteSHA256:site.sha256,...meta});
    console.log(file,bytes.length,meta.stats.calls,meta.men);
  }
}finally{await close()}
