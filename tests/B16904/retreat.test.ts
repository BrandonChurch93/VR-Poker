// Table fixture, NOT a shopping or hit test. No injected holds, wrists, or key effects.
import assert from "node:assert/strict";
import { it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type HandSide, type Vec3 } from "../../src/core/world";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { mouseHands, type MouseEvent, MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { handsSystem } from "../../src/hands/system";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { depthInHeld } from "../../src/hands/grips";
import { shownCurls } from "../../src/hands/skeleton";
import { dist,add,sub,rot,qConj,qMul,qNorm,qAngle } from "../../src/hands/math";
import { tableSystem, makeThing, keepOut, headsOf, kindOf, radiusOf, carry, SEATS } from "../../src/scenes/table";

const arm=SLEEVE.upperArmM+SLEEVE.forearmM, hz=config.clock.tickHz;
const empty=()=>({raw:0,clay:0,step:0,freeRaw:0,freeClay:0,lean:0,leanStep:0,depth:0,shift:0,local:0,table:0,held:0,unsafe:0,rotation:0,sourceStep:0});
const route=(kind:"clippers"|"tonic",name:string)=>{
  const ctx={clock:clockNumbers(),config,random:createRandom(898)};
  const w=emptyWorld(config,898,"live");
  const hands=handsSystem(tablePort),table=tableSystem();
  hands.init(w,ctx);table.init(w,ctx);
  w.ui.screen="seated";
  // Fixed measured Tripo head from B16880, tick 8055. Nothing moves the target.
  w.men.Donnie.headDrawn={p:[.8655312161,1.269175988,-.0040935931],
    q:[.036483429,-.42129473,.016964407,.90603086],halfM:[.12824,.1984,.14209],radiusM:.12824};
  const clip=kind==="clippers";
  const tool=makeThing(w.things,kind,[.22,config.seat.tableHeightM+kindOf(kind).size[1]/2,clip?.16:.14],{id:"bought.1"});
  const {from,aim}=gameViews["room.v1"],aspect=16/9;
  const m=mouseHands(config,tablePort,{aspect,ahead:sub(aim,from),fovDegrees:eyesFovDegrees(config,aspect)});
  const home:Vec3=[0,config.seat.eyeHeightM,config.seat.tableDiameterM/2+.3];
  const actor:HandSide=clip?"left":"right",free=clip?"right":"left";
  const rows:Record<string,ReturnType<typeof empty>>={},first:Record<string,unknown>={};
  let stage="idle",x=0,y=-.2,prev=false,takes=0,releases=0,firstRelease=-1,atUp=-1;
  let retreat=0,peakTravel=0,peakPreview=0,peakRaw=0,peakClay=0,postCut=0,edgeChecks=0;
  let closest=10,grip:number[]|null=null,prior:Vec3|null=null;
  const log=(phase:string,data:object)=>console.log("BOUND "+JSON.stringify({name,kind,phase,t:w.tick,stage,...data}));
  const phase=(label:string)=>{stage=label;log("phase",{x,y,actor,eye:w.hands.head.p,p:tool.p,holds:w.hands[actor].holds});};
  const step=(n=1)=>{
    while(n-->0){
      const t=w.tick,was=w.hands[actor].wrist.p,head=w.hands.head.p,otherWas=w.hands[free].wrist.p;
      const input=m.at(t,w);
      const previous=tool.p;
      hands.step(w,input,t,ctx);
      const retreating=stage==="sit"&&!clip;
      const asked=w.hands.more[actor].thing?.p;
      const predicted=retreating&&asked?tablePort.clearTonic!(w,tablePort.shape(w,tool.id)!,asked,w.hands[actor].wrist):null;
      table.step(w,input,t,ctx);
      const h=w.hands[actor],a=w.hands.more[actor],raw=input.hands[actor];
      const holding=h.holds===tool.id;
      if(holding!==prev){
        if(holding)takes++;else{releases++;if(firstRelease<0)firstRelease=t;}
        log("transition",{holding,p:tool.p,wrist:h.wrist,raw:raw.wrist,atUp,heldBy:tool.heldBy});
      }
      prev=holding;
      const lean=sub(w.hands.head.p,home),r=rows[stage]??=empty();
      const shoulder=add(shoulderOf(actor),lean),other=add(shoulderOf(free),lean);
      const data={raw:dist(shoulder,raw.wrist.p),clay:dist(shoulder,h.wrist.p),step:dist(was,h.wrist.p),
        freeRaw:dist(other,input.hands[free].wrist.p),freeClay:dist(other,w.hands[free].wrist.p),
        lean:Math.hypot(...lean),leanStep:dist(head,w.hands.head.p),depth:0,shift:0,local:0,table:0,
        rotation:0,sourceStep:prior?dist(prior,raw.wrist.p):0};
      prior=raw.wrist.p;
      if(firstRelease>=0&&firstRelease+1===t)log("firstFree",{...data,wrist:h.wrist,tool:tool.p});
      if(holding&&h.gripBlend===1&&a.thing&&a.thingInHand){
        r.held++;
        const {p,q}=h.wrist,inv=qConj(q);
        const local={p:rot(inv,sub(tool.p,p)),q:qMul(inv,tool.q)};
        data.depth=depthInHeld(actor,shownCurls(h.pinch,h.curl),local,tablePort.shape(w,tool.id)!,false,a.around??0);
        data.shift=dist(tool.p,a.thing.p);
        data.local=dist(tool.p,add(p,rot(q,a.thingInHand.p)));
        data.rotation=qAngle(qNorm(local.q),qNorm(a.thingInHand.q));
        const dims=kindOf(kind);
        const half=(dims.tips?Math.max(dims.size[0],dims.size[1]):dims.size[1])/2;
        data.table=dist(tool.p,keepOut(tool.p,half,radiusOf(tool),headsOf(w.men)));
        if(stage==="lean")closest=Math.min(closest,dist(tool.p,w.men.Donnie.headDrawn!.p));
        if(!grip)grip=[...a.thingInHand.p,...a.thingInHand.q];
      }
      for(const k of Object.keys(data) as (keyof typeof data)[])r[k]=Math.max(r[k],data[k]);
      if(retreating){
        assert(holding&&h.gripBlend===1&&asked&&predicted);
        retreat++;
        const travel=dist(previous,tool.p),error=dist(tool.p,predicted);
        peakTravel=Math.max(peakTravel,travel);peakPreview=Math.max(peakPreview,error);
        peakRaw=Math.max(peakRaw,data.raw,data.freeRaw);
        peakClay=Math.max(peakClay,data.clay,data.freeClay);
        // Check the chord independently of the preview using the actual
        // drawn head's lowest vertical support and the table's seat radius.
        const hd=w.men.Donnie.headDrawn!,seat=SEATS.Donnie;
        const v=rot(qConj(qNorm(hd.q)),[0,1,0]);
        const top=hd.p[1]-Math.hypot(...hd.halfM.map((h,i)=>h*v[i]))+kindOf(kind).size[1]/2;
        for(let n=1;n<=32;n++){
          const u=n/32;
          const p=previous.map((a,i)=>a+(tool.p[i]-a)*u);
          if(p[1]>=top-1e-6)continue;
          edgeChecks++;
          postCut=Math.max(postCut,seat.solidRadius+radiusOf(tool)-Math.hypot(p[0]-seat.at[0],p[2]-seat.at[1]));
        }
        log("retreat",{tick:t,travel,error,from:previous,to:tool.p,asked,wrist:h.wrist.p,source:raw.wrist.p,
          other:w.hands[free].wrist.p,otherStep:dist(w.hands[free].wrist.p,otherWas),
          side:tool.data.roundSide??null,eye:w.hands.head.p,...data});
      }
      if(stage!=="idle" && (Math.max(data.raw,data.clay,data.freeRaw,data.freeClay)>arm+.000003||
          data.depth>.004||data.shift>1e-5||data.table>1e-5||data.step>2.2/hz+.000003)){
        r.unsafe++;
        first[stage]??={t,...data,p:tool.p,wrist:h.wrist,requested:raw.wrist,other:w.hands[free].wrist,head:w.hands.head.p,grip:a.thing,inHand:a.thingInHand};
      }
      w.tick++;
    }
  };
  const send=(e:MouseEvent)=>m.push(w.tick,e);
  const key=(code:string,down:boolean,n:number)=>{send({type:"key",code,down});step(n);};
  const move=(a:number,b:number,n=20)=>{
    assert(Math.abs(a)<=1&&Math.abs(b)<=1);
    const u=x,v=y;
    for(let i=1;i<=n;i++){x=u+(a-u)*i/n;y=v+(b-v)*i/n;send({type:"move",x,y});step();}
    step(10);
  };
  const point=(p:Vec3,n:number)=>{const ndc=m.screenOf(p);assert(ndc);move(ndc[0],ndc[1],n);};
  const button=(type:"up"|"down",n:number)=>{send({type:"move",x,y});send({type});step(n);};
  const swap=()=>{key("Tab",true,1);key("Tab",false,3);};
  try{
    step(100);
    if(clip)swap();
    phase("press");point(tool.p,24);key("KeyE",true,60);
    point(tool.p,18);point(tool.p,6);button("down",120);
    phase("return");key("KeyE",false,90);
    assert.equal(w.hands[actor].holds,tool.id);
    if(clip){
      phase("turn");
      point([name==="left"?.035:.05,config.seat.tableHeightM,.344],40);
      send({type:"wheel",shift:true,dy:100});step(75);
    }else{
      if(name==="beside"){
        phase("focus");
        send({type:"key",code:"KeyE",down:true,focused:true});step(20);
        assert(dist(w.hands.head.p,home)<.000003);key("KeyE",false,2);
        phase("arrows");
        const base=tool.p[1];
        key("ArrowUp",true,1);key("ArrowUp",false,60);
        const lifted=tool.p[1];
        key("ArrowDown",true,1);key("ArrowDown",false,60);
        log("keys",{base,lifted,lowered:tool.p[1]});
        assert(lifted>base+.01&&lifted>tool.p[1]+.01);
      }
      phase("open");key("KeyT",true,8);key("KeyT",false,18);
      move(.47,-.51,24);swap();button("up",9);
      if(name==="beside"){
        phase("beside");
        const parked=tool.p;
        point([.04,.76,.36],30);step(45);
        log("parked",{delta:dist(parked,tool.p),other:w.hands[free].wrist,tool:tool.p});
        assert.equal(m.active(),free);assert.equal(w.hands[free].holds,null);
        assert.equal(w.hands[actor].holds,tool.id);
      }
      move(-.96,.45,20);button("down",2);move(-.72,.95,20);button("up",8);
      swap();button("down",4);
      phase("aim");move(.54,.57,30);
      phase("lean");key("KeyE",true,name==="short"?30:185);
      if(name==="side"){move(.58,.56,42);step(30);}
      if(name==="escape"){move(.5,.59,45);step(30);}
      if(name==="keyboard"){
        key("ArrowUp",true,2);key("ArrowUp",false,25);
        key("ArrowDown",true,2);key("ArrowDown",false,25);
        move(.49,.48,32);move(.54,.57,32);
      }
      phase("sit");key("KeyE",false,120);
      log("exit",{retreat,peakTravel,peakPreview,peakRaw,peakClay,postCut,edgeChecks,p:tool.p,eye:w.hands.head.p});
      assert.equal(retreat,120);
      assert(peakPreview<1e-6);
      assert(peakTravel<.075);
      assert(postCut<1e-5&&edgeChecks>0);
      assert(dist(w.hands.head.p,home)<.000003&&tool.p[2]>.22&&tool.p[1]<1);
    }
    phase("release");atUp=w.tick;button("up",60);
    phase("home");step(130);
    assert.equal(takes,1);assert.equal(releases,1);
    assert.equal(w.things.list.find(t=>t.id===tool.id),tool);
    assert(!w.hands[actor].holds&&!w.hands[free].holds&&!w.hands.more[actor].thingInHand);
    assert.equal(tool.where,"table");
    assert(dist(w.hands.head.p,home)<.000003);
    assert(firstRelease>=atUp);
    assert.equal(firstRelease-atUp,15);
    if(!clip)assert(closest<.4);
    if(!clip&&name!=="short")assert(closest<.25&&rows.lean.lean>.42);
    for(const [label,r] of Object.entries(rows)){
      if(label==="idle")continue;
      assert(r.lean<=MOUSE_LEAN.mostM+.000003&&r.leanStep<=MOUSE_LEAN.mPerSecond/hz+.000003);
      assert(r.depth<=.004&&r.shift<=1e-5&&r.local<=1e-5&&r.table<=1e-5,label+" grip");
      assert(Math.max(r.clay,r.raw,r.freeClay,r.freeRaw)<=arm+.000003,label+" reach");
      assert(r.step<=2.2/hz+.000003,label+" step");
      assert(r.sourceStep<=2.2/hz+.000003,label+" source step");
      assert(r.rotation<.00001,label+" rotation");
    }
  }finally{log("summary",{takes,releases,firstRelease,atUp,closest,grip,rows,first,p:tool.p,q:tool.q,where:tool.where});}
};
for(const name of ["left","offset"])it("turned clipper placement "+name,()=>route("clippers",name),30000);
for(const name of ["short","long","keyboard","beside","side","escape"])it("tonic hold "+name,()=>route("tonic",name),30000);

// Pure-query differential tests. Only these unit fixtures supply prior
// carry history; the desktop routes above never inject a hold or history.
it("matches table carry around either side and leaves the history untouched",()=>{
  const [x,z]=SEATS.Donnie.at;
  const exits:number[]=[];
  for(const side of [-1,1]){
    const world=emptyWorld(config,904,"live");
    const start:Vec3=[x-.25,.95,z],goal:Vec3=[x+.04,.95,z+.01];
    const t=makeThing(world.things,"tonic",start,{id:"bought.side",data:{
      roundX:start[0],roundZ:start[2],roundHx:goal[0],roundHy:goal[1],roundHz:goal[2],roundSide:side}});
    t.heldBy="right";
    const before=JSON.stringify(world.things);
    const predicted=tablePort.clearTonic!(world,tablePort.shape(world,t.id)!,goal);
    assert.equal(JSON.stringify(world.things),before);
    carry(world.things,t.id,"right",{p:goal,q:t.q},headsOf(world.men));
    assert(dist(predicted,t.p)<1e-8);
    exits.push(t.p[2]-z);
    console.log("SIDE "+JSON.stringify({side,start,goal,predicted,result:t.p,history:t.data}));
  }
  assert(exits[0]*exits[1]<0);
});
