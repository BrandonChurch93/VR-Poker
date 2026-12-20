// On the unchanged Donnie product. Writes only measurements to stdout.
import { createRequire } from "node:module";
import { resolve } from "node:path";
const { Vector3 }=createRequire(resolve("package.json"))("three");
const get = name => import(resolve("src",name+".ts"));
const {seatThree}=await get("scenes/men/nightwrists.tool");
const {registerSalHandSteps}=await get("scenes/sal/built/handsteps");
const {readTheList}=await get("sound/testing/listread");
const {config}=await get("core/config");
const {startNight}=await get("capture/worldtake");
const {drawnOnMove,stepsOnMove}=await get("scenes/table/onmove");
const {landingTickOf}=await get("scenes/table/handsteps");
const {halfOf,tipped}=await get("scenes/table/things");
const {watchSeat}=await get("hands/watch-seat");
const {skinOf}=await import(resolve("tests/donnie-rail-clear/geometry.ts"));
const tier=process.argv[2],seat=await seatThree(tier),man=seat.men.Vince;
const off=registerSalHandSteps(seat.men.Sal,config);
const skin=skinOf(man.root,true),pads=skinOf(man.root);
await readTheList();
const {engine}=startNight({preset:"night.first",mode:"capture",seed:93,autoplay:true});
const w=engine.world,k=config.clock.tickHz/config.clock.puppetStepHz;
const all=[[15,"stack.Donnie.6","stack.Sal.14"],[17,"stack.You.12","stack.Donnie.12"],
  [19,"stack.Donnie.39","stack.Sal.1"],[20,"stack.Sal.5","stack.Sal.13"]];
for(const [hand,up,lo] of all){
  let row,pair;
  while(!w.game.over){
    engine.step(1);
    const t=w.tick,list=w.things.list;
    if(!row){
      if(w.game.view?.handNumber!==hand)continue;
      const found=[up,lo].map(id=>list.find(o=>o.id===id && o.data.mvSeat==="Vince" &&
        o.data.mvKind==="call"&&o.data.mvOf===2&&typeof o.data.mvSince==="number"));
      if(found.some(o=>!o))continue;
      const on=stepsOnMove(list,found[0]);
      if(!on||on.alone)continue;
      pair=found;
      row={tier,hand,ids:[up,lo],since:on.move.actionSince,variant:on.move.variant,touch:on.steps.touch,end:on.steps.letGo,k,frames:[]};
    }
    man.drawAt(w,t);man.root.updateMatrixWorld(true);
    if(t<row.touch-k||(t-row.touch)%k)continue;
    const objects=[];
    for(const o of list){
      if(o.where==="away")continue;
      const d=drawnOnMove(w,o,t);
      if(d?.hidden||!d&&o.where==="man")continue;
      const p=d?.p??o.p;
      objects.push({id:o.id,p,q:d?.q??o.q,kind:o.kind,half:halfOf(o),tip:tipped(o)});
    }
    if(t===row.end){
      const steps=pair.map(o=>stepsOnMove(list,o));
      row.ends=steps.map(({move,steps})=>landingTickOf(move,steps,config.clock.tickHz));
      row.to=steps.map(o=>o.move.to);
      row.from=steps.map(o=>o.move.from);
    }
    row.frames.push({t,watch:watchSeat(w.hands.left.wrist).p,objects,
      wrist:seat.bones.Vince.R.getWorldPosition(new Vector3()).toArray(),
      hand:skin().map(v=>v.toArray()),pads:pads().map(v=>v.toArray())});
    if(t===row.end+4*k)break;
  }
  if(!row?.ends)throw Error("missing event "+hand);
  console.log("POSE",JSON.stringify(row));
}
off();seat.leave();
