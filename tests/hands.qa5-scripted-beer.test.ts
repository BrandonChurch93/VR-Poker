// B13914. Scripted input layer only. No named holds, presses, or object/world writes.
import { expect,it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { seatEyes } from "../src/core/headset";
import type { Vec3, FiveFingers, SpokenLine, Inputs } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { jointsOf,qFacing } from "../src/hands/skeleton";
import { bodied } from "../src/hands/reach";
import { PUSH, BEER_OUT, MEET, MOUSE_LEAN } from "../src/hands/sources/mouse";
import { mouthPose, USE, carryPose, graspPose, CURLS, sideTurn, wristFor, type HandPose } from "../src/hands/poses";
import { dist, sub, add, norm, lerp3, qSlerp, smooth, rot, len } from "../src/hands/math";
import { tablePort } from "../src/hands/table-port";
import { moreOf } from "../src/hands/system";
import { shoulderOf, shoulderFor, SLEEVE } from "../src/hands/sleeve";
import { clearances,underFelt } from "../src/hands/bench";
import { mouthOf } from "../src/scenes/table/peanut";
import { POUR, litresOf, mouthPointOf, wetSpotsOf } from "../src/scenes/table/pour";
import { BEER,capPointOf } from "../src/scenes/table/beer";
import { gripPointOf } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

it("case, sealed sip, opener and real drink with scripted fingers before the deal",async()=>{
  console.log((await readTheList()).said);
  const n=startNight({preset:"night.later",mode:"live",seed:1987,byHands:true,autoplay:false});
  const {engine}=n,w=engine.world,hz=config.clock.tickHz;
  const base=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
  const eyes=seatEyes(config), zero:Vec3=[0,0,0], lean:Vec3=[-.235,-.155,-.035];
  let pose:HandPose|undefined, head:Inputs["head"]|undefined;
  n.setSource({name:"scripted",at(tick,world){
    const a=base.at(tick,world);
    if(!pose||!head)return a;
    const {p,q,pinch,curl}=pose, wrist={p,q};
    return {...a,head,hands:{right:bodied(a.hands.right),left:bodied({
      tracked:true,wrist,pinch,curl,joints:jointsOf("left",wrist,pinch,curl)
    })}};
  }});
  while(w.tick<7200&&w.game.pending?.actor!=="You")engine.step(1);
  expect(w.game.pending).toMatchObject({actor:"You",what:"ante"});
  const wager=()=>JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.seats.You.dollars,w.game.view!.potDollars]);
  const before=wager(), item=(id:string)=>w.things.list.find(t=>t.id===id)!;
  const beer=()=>w.things.list.find(t=>t.kind==="beer_bottle");
  const shape=(id:string)=>tablePort.shape(w,id)!;
  const crate=shape("beer_case"), opener=item("bottle_opener");
  const at=add(crate.p,[0,crate.halfHeight+BEER_OUT.midOverM,0]);
  const q=sideTurn("left",config,at);
  const enter:HandPose={p:wristFor(q,PUSH.grip,at),q,pinch:0,curl:CURLS.open};
  const above={...enter,p:add(enter.p,[0,BEER_OUT.fromM,0])};
  const close=(v:HandPose)=>({...v,curl:CURLS.fist});
  const open=(v:HandPose)=>({...v,curl:CURLS.open,pinch:0});
  const initial=engine.lastInputs!, l=initial.hands.left;
  pose={...l.wrist,curl:l.curl,pinch:l.pinch};head=initial.head;
  const cues:[string,number][]=[],news:unknown[]=[],lines:SpokenLine[]=[],changes:unknown[]=[];
  const peaks:Record<string,[number,number,string]>={}, faults:Record<string,number>={};
  const speaking=new Set<string>(), drinks:number[]=[], transfers:number[]=[], missed:number[]=[];
  let cardsChecked=0, testingSip=false, sipGap=0;
  let phase="start", capMin=Infinity, dwell=0, longest=0;
  const arm=SLEEVE.upperArmM+SLEEVE.forearmM, prev=new Map<string,Vec3>();
  function test(key:string,v:number,max:number) {
    if(!peaks[key]||peaks[key][0]<v)peaks[key]=[v,w.tick,phase];
    if(!(v<=max))faults[key]??=w.tick;
  }
  function measure(label:string, a:Inputs|typeof w.hands) {
    const d=sub(a.head.p,eyes),hands="hands" in a?a.hands:a;
    test(label+" lean",len(d),MOUSE_LEAN.mostM);
    for(const side of ["head","left","right"] as const){
      const p=side==="head"?a.head.p:hands[side].wrist.p, old=prev.get(label+side);
      if(old)test(label+" "+side+" mps",dist(p,old)*hz,side==="head" ? .7 : 2.2);
      prev.set(label+side,[...p]);
      if(side==="head")continue;
      test(label+" reach",dist(p,add(shoulderOf(side,config),d)),arm);
      test(label+" sleeve",dist(p,shoulderFor(side,{...hands[side].wrist,lean:d,withHead:true})),arm);
    }
  }
  function step(){
    const t=w.tick, held=w.hands.left.holds;
    engine.step(1);
    const deck=w.things.list.filter(t=>t.kind==="card");
    if(deck.length!==52 || new Set(deck.map(t=>t.id)).size!==52 ||
       new Set(deck.map(t=>t.data.rank+":"+t.data.suit)).size!==52)throw Error("deck "+t);
    cardsChecked++;
    if(w.hands.autoplay || w.mode!=="live" || w.game.view?.totalDollars!==800)throw Error("not live or cash lost "+t);
    if(wager()!==before||w.game.happenings.some(e=>e.kind==="move"&&e.seat==="You"))throw Error("wager "+t);
    const a=engine.lastInputs!;
    if(a.hands.left.holds!==undefined||a.hands.right.holds!==undefined||a.presses.length)throw Error("named input");
    measure("raw",a); measure("solved",w.hands);
    const gaps=clearances(w);
    test("collision",-Math.min(gaps.head,gaps.hands),0);
    test("under",underFelt(w,{port:tablePort}),1e-6);
    const left=w.hands.left, b=beer();
    if(held!==left.holds)changes.push([t,phase,left.holds,gripPointOf(left.wrist),b?.p]);
    if(left.holds){
      const local=moreOf(w).left.thingInHand!;
      test("gap",dist(add(left.wrist.p,rot(left.wrist.q,local.p)),item(left.holds).p),1e-6);
    }
    if(b&&opener.heldBy==="left"){
      const gap=dist(opener.p,capPointOf(b));
      capMin=Math.min(capMin,gap);
      dwell=gap<=BEER.openerReachM?dwell+1:0;longest=Math.max(longest,dwell);
    }
    if(testingSip && b){
      if(left.holds!==b.id || b.heldBy!=="left")throw Error("dropped during sip "+t);
      sipGap=Math.max(sipGap,dist(mouthPointOf(b),mouthOf(w)));
    }
    for(const h of w.things.happened){
      if(h.what==="activity"&&h.cue?.startsWith("beer.")){
        if(!b||h.id!==b.id||h.on!=="You")throw Error("wrong beer "+t);
        cues.push([h.cue,t]);
        if(h.cue==="beer.drink"){
          if(!testingSip || b.data.sealed!==false || !(h.speed>0))throw Error("unexpected drink "+t);
          drinks.push(t);
        }
      }
      // glass.ts calls liquid transferred to the neck a "spill" before pour.ts
      // routes it. Only count as missed when held away, out of range or wet.
      if(h.what==="spill" && b && h.id===b.id){
        transfers.push(t);
        if(!testingSip || b.heldBy!=="left" || dist(mouthPointOf(b),mouthOf(w))>POUR.atMouthM)missed.push(t);
      }
    }
    if(b)wetSpotsOf(w.things,(_x,_y,_z,litres,_tick,_on,from)=>{
      if(from.id===b.id && litres>0)missed.push(t);
    });
    for(const line of w.talk.speaking)if(line.lineId.startsWith("C4."))speaking.add(line.lineId);
    for(const e of w.game.happenings)if(e.kind==="thing_done"&&e.name.startsWith("beer."))news.push([e.name,e.happenedTick,t]);
    for(const line of w.talk.started)if(line.lineId.startsWith("C4."))lines.push(line);
  }
  function go(name:string,count:number,to=pose!,body=sub(head!.p,eyes),look?:Vec3){
    phase=name;
    const f=pose!,start=head!,p=add(eyes,body);
    const turn=look?qFacing(norm(sub(look,p)),[0,-1,.0001]):start.q;
    for(let i=1;i<=count;i++){
      const u=smooth(i/count);
      pose={p:lerp3(f.p,to.p,u),q:qSlerp(f.q,to.q,u),pinch:f.pinch+(to.pinch-f.pinch)*u,
        curl:f.curl.map((v,j)=>v+(to.curl[j]-v)*u) as FiveFingers};
      head={p:lerp3(start.p,p,u),q:qSlerp(start.q,turn,u)};
      step();
    }
    if(["enter","place","tool","cap","regrasp"].includes(name))
      console.log(name,w.tick,gripPointOf(w.hands.left.wrist),w.hands.left.holds,beer()?.p);
  }
  try{
    go("look",38,pose,zero,at);
    go("lean",46,pose,lean,at);
    go("over",48,above);go("enter",14,enter);go("wait",20);
    expect([beer(),cues.length,lines.length]).toEqual([undefined,0,0]);
    expect(w.hands.left.holds).toBeNull();
    expect(dist(gripPointOf(w.hands.left.wrist),at)).toBeLessThan(1e-6);
    go("close",9,close(enter));go("wait",24);
    const b=beer()!;
    expect(b?.data.from).toBe(crate.id);expect(b.heldBy).toBe("left");expect(b.data.sealed).toBe(true);
    const carry=(p:Vec3)=>carryPose("left",config,shape(b.id),p);
    const set:Vec3=[-.15,config.seat.tableHeightM+shape(b.id).halfHeight+.001,.38];
    go("lift",25,carry([-.76,.99,.75]));
    go("look felt",30,pose,lean,set);
    go("across",28,carry([-.53,1.01,.52]));
    go("home",48,carry([-.15,1.01,.38]),zero,set);
    // Use the identical rim path twice. Righting the bottle returns neck liquid;
    // compare only the settled fill, not a transient reduction during the tip.
    const upright=()=>rot(b.q,[0,1,0])[1];
    const drink=(sealed:boolean)=>{
      const fill=Number(b.data.fill);
      expect(b.data.sealed).toBe(sealed);
      expect(fill).toBeGreaterThan(0);
      go("eyes up",32,pose,zero,[0,eyes[1],0]);
      const vessel=shape(b.id);
      const lip=(tip:number)=>{
        const v=mouthPose("left",config,vessel,head!,tip);
        // Keep the knuckles clear of the face, within the table's sip radius.
        return {...v,p:add(v.p,[0,0,-.032])};
      };
      go("to lips",36,lip(0));go("wait",12);
      sipGap=0;testingSip=true;
      const angle=85*Math.PI/180;
      const ticks=Math.ceil(angle*hz/USE.radPerSecond);
      for(let i=1;i<=ticks;i++)go("tip",1,lip(angle*i/ticks));
      go("sip",15);
      const dipped=upright();
      for(let i=ticks-1;i>=0;i--)go("right",1,lip(angle*i/ticks));
      go("wait",24);testingSip=false;
      const after=Number(b.data.fill),litres=(fill-after)*litresOf(b.kind);
      console.log(JSON.stringify({sealed,tick:w.tick,fill,after,litres,sipL:b.data.sipL,
        sipTick:b.data.sipTick,drinks,transfers:transfers.length,missed,sipGap,dipped,up:upright(),held:b.heldBy}));
      expect(dipped).toBeLessThan(.15);
      expect(sipGap).toBeLessThanOrEqual(POUR.atMouthM);
      expect(upright()).toBeGreaterThan(.999);
      expect(b.heldBy).toBe("left");
      expect(missed).toEqual([]);
      if(sealed){
        expect(transfers).toEqual([]);
        expect(after).toBe(fill);expect(drinks).toEqual([]);
        expect(b.data.sealed).toBe(true);
      }else{
        expect(transfers.length).toBeGreaterThan(0);
        expect(Number(b.data.neck??0)).toBeLessThan(1e-8);
        expect(after).toBeLessThan(fill);expect(after).toBeGreaterThan(0);
        expect(drinks).toHaveLength(1);
        expect(drinks[0]).toBeGreaterThan(Number(b.data.poppedTick));
        expect(Number(b.data.sipL)).toBeGreaterThan(.005);
        expect(litres).toBeCloseTo(Number(b.data.sipL),5);
      }
      go("away",36,carry([-.15,1.01,.38]));
      go("eyes down",32,pose,zero,set);
      expect(upright()).toBeGreaterThan(.999);
      expect(b.heldBy).toBe("left");
    };
    drink(true);
    go("place",22,carry(set));go("wait",10);go("release",10,open(pose));go("wait",90);
    expect(b.where).toBe("table");expect(b.asleep).toBe(true);expect(b.data.sealed).toBe(true);
    const standing:Vec3=[...b.p];
    go("clear vertically",22,{...pose,p:add(pose.p,[0,.215,0])});
    go("back",18,{...pose,p:add(pose.p,[0,0,.12])});
    go("look tool",38,pose,zero,opener.p);
    const g=graspPose("left",config,shape(opener.id));
    go("approach",50,{...g,p:add(g.p,[0,.42,0])},lean,opener.p);
    go("tool",30,g);go("grasp",10,close(g));go("wait",25);
    expect(opener.heldBy).toBe("left");
    const move=(p:Vec3)=>carryPose("left",config,shape(opener.id),p);
    go("raise",35,move([-.56,.915,.895]));
    const cap=capPointOf(b);
    go("look cap",35,pose,lean,cap);
    go("cross",28,move([-.46,1.04,.58]));
    go("near",48,move(add(cap,[0,.10,0])),zero,cap);go("wait",30);
    expect(b.data.sealed).toBe(true);
    expect(cues).toEqual([["beer.take",b.data.takenTick]]);
    go("cap",15,move(add(cap,[0,MEET.capM,0])));go("wait",40);
    expect(b.data.sealed).toBe(false);
    // Back off again instead of leaving the wrist pinned at the cap throughout the reply.
    go("off",18,move(add(cap,[0,.115,0])));
    go("rest tool",25,move([-.29,1.045,.545]));
    go("line",180);
    console.log("bottle drift",dist(standing,b.p),"made",b.data.madeAt,"cap",cap);
    expect(dist(standing,b.p)).toBeLessThan(1e-5);
    expect(opener.heldBy).toBe("left");
    expect(longest).toBeGreaterThanOrEqual(Math.round(BEER.popSeconds*hz));
    expect(cues).toEqual([["beer.take",b.data.takenTick],["beer.pop",b.data.poppedTick]]);
    expect(news).toEqual(cues.map(([k,t])=>[k,t,t]));
    expect(lines.map(l=>[l.lineId,l.speaker,l.setOffTick])).toEqual([["C4.03","Sal",b.data.takenTick],["C4.05","Donnie",b.data.poppedTick]]);
    for(const line of lines)expect(line.startTick).toBeGreaterThanOrEqual(line.setOffTick!);
    expect([...speaking]).toEqual(["C4.03","C4.05"]);
    // Return the opener to the crate, then approach the actual standing bottle.
    go("eyes crate",35,pose,zero,g.p);
    go("cross back",48,move([-.46,1.04,.58]),lean,g.p);
    go("above crate",28,move([-.56,.915,.895]));
    go("lay tool",35,close(g));go("wait",12);go("open",10,g);go("wait",25);
    expect(w.hands.left.holds).toBeNull();expect(opener.heldBy).toBeNull();
    go("retract",30,{...g,p:add(g.p,[0,.42,0])});
    go("eyes bottle",38,pose,lean,b.p);
    const take=graspPose("left",config,shape(b.id));
    go("above beer",50,{...take,p:add(take.p,[0,.215,0])},zero,b.p);
    go("touch",22,take);go("regrasp",10,close(take));go("wait",24);
    expect(b.heldBy).toBe("left");expect(b.data.sealed).toBe(false);
    expect(drinks).toEqual([]);
    go("lift again",22,carry([-.15,1.01,.38]));
    drink(false);
    expect(cues).toEqual([["beer.take",b.data.takenTick],["beer.pop",b.data.poppedTick],["beer.drink",drinks[0]]]);
    // Beer drinking is a table activity, not another spoken C4 trigger.
    expect(news).toHaveLength(2);
    expect(b.data.sealed).toBe(false);
    expect(b.data.broken).not.toBe(true);
    expect(w.things.list.filter(t=>t.kind==="beer_bottle")).toHaveLength(1);
    expect(lines).toHaveLength(2);
    expect(missed).toEqual([]);
    expect(w.hands.left.holds).toBe(b.id);
    expect(w.hands.right.holds).toBeNull();
    expect(faults).toEqual({});
  }finally{
    console.log(JSON.stringify({phase,tick:w.tick,cardsChecked,deck:52,wager:wager(),drinks,transfers:transfers.length,missed,speaking:[...speaking],changes,cues,news,lines:lines.map(l=>[l.lineId,l.speaker,l.setOffTick,l.startTick]),capMin,longest,peaks,faults}));
  }
},110000);
