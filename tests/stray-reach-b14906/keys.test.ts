// §7, measurement only. No changes to world, callbacks, scene geometry or deadlines.
import { expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { headLean, shoulderFor, SLEEVE } from "../../src/hands/sleeve";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { seatThree, MEN } from "../../src/scenes/men/nightwrists.tool";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { alwaysComesBack, homeOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

const V=(p: Vec3)=>new THREE.Vector3(...p);
const pos=(bone: THREE.Object3D)=>bone.getWorldPosition(new THREE.Vector3());
const aspect=16/9;
const camera=new THREE.PerspectiveCamera(eyesFovDegrees(config,aspect),aspect,.05,60);
const radius=.075; // stack bounding sphere, half-diagonal including full depth and thickness

// The first instrument (57fff01a) threw keys. Their separate let-go rule never reached
// the floor. dbb6ef26's cross-body cash gesture proved the floor route, but its
// initial wrist exceeded arm length. This independent same-side visit uses XR
// joint decoding and an ordinary seated lean, then looks away from the pile.
it("cash leaves the player's seat: measure both arms of every seated man at the physical return",async()=>{
  await readTheList();
  const seated=await seatThree("rough");
  try {
    const {engine,setSource}=startNight({preset:"night.later",seed:1987,mode:"live",byHands:true,autoplay:false});
    const w=engine.world;
    const hands=scriptedHands(config,tablePort,engine.ctx.random,[],{fingersOnly:true});
    let visit=-1;
    const ease=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
    const watch=new THREE.Quaternion();
    const rightward=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.26,-1.46,0,"YXZ"));
    setSource({name:"seat and joints",at(tick,world){
      const input=hands.at(tick,world);
      if(input.presses.length || input.hands.left.holds!==undefined || input.hands.right.holds!==undefined)
        throw Error("not a finger-only input");
      if(visit<0)return input;
      const dt=tick-visit;
      const {left,right}=input.hands;
      // The first turn looks down at the money. Keep looking there through
      // release, then turn right (no game feedback and no hold/place names).
      if(dt<=36)watch.set(...input.head.q);
      const lean=.145*ease(dt/30)*(1-ease((dt-57)/36));
      const p:Vec3=[0,config.seat.eyeHeightM,.9-lean];
      const q=watch.clone().slerp(rightward,ease((dt-168)/70)).toArray();
      return {...input,head:{p,q},hands:{left:trackedHand("left",left.joints,left),right:trackedHand("right",right.joints,right)}};
    }});
    const wait=(ready:()=>boolean)=>{
      const end=w.tick+5000;
      while(w.tick<end && !ready()) engine.step(1);
      expect(ready()).toBe(true);
    };
    wait(()=>w.game.pending?.actor==="You"&&w.game.pending.what==="ante");
    hands.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:config.game.anteStacks},false)!);
    wait(()=>hands.idle()&&w.game.pending?.actor==="You"&&w.game.pending.what==="turn");
    const t=moneyOf(w.things,"You").filter(t=>t.kind==="stack"&&t.where==="table"&&t.asleep)
      .sort((a,b)=>b.p[1]-a.p[1])[0]!;
    expect(alwaysComesBack(t)).toBe(true);
    const [x,z]=homeOf(w.things,t)!.at;
    const home:Vec3=[x,t.p[1],z];
    const start=w.tick, limit=Math.round(config.shop.returnSeconds*config.clock.tickHz);
    const poker=()=>JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.potDollars,
      worthOf(potOf(w.things)),worthOf(moneyOf(w.things,"You"))]);
    const before=poker();
    const points:Record<string,unknown>[]=[];
    let grip=-1,release=-1,edge=-1,reach=-1,floor=-1,pickup=-1,launch=-1,returnTick=-1;
    let largest=0,actor="",peakPlayer=0,firstOutside=-1,firstVisible=-1,uninterrupted=true;
    const view=()=>{
      const h=w.hands.head;
      camera.position.set(...h.p);
      if(h.q[0]||h.q[1]||h.q[2])camera.quaternion.set(...h.q);
      else {
        const v=gameViews["room.v1"];
        camera.lookAt(V(h.p).add(V(v.aim).sub(V(v.from))));
      }
      camera.updateMatrixWorld(true);
      const bounds=new THREE.Frustum().setFromProjectionMatrix(
        new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      const clearance=Math.min(...bounds.planes.map(p=>p.distanceToPoint(V(home))));
      return {ndc:V(home).project(camera).toArray(),clearance,inside:clearance>radius,out:clearance< -radius};
    };
    const arms=(point:Vec3)=>{
      const loss=V(point);
      return MEN.flatMap(man=>{
        const rig=seated.men[man];
        rig.drawAt(w,w.tick);
        rig.root.updateMatrixWorld(true);
        return (["L","R"] as const).map(side=>{
          const shoulder=pos(rig.root.getObjectByName("upper_arm_"+side)!);
          const elbow=pos(rig.root.getObjectByName("forearm_"+side)!);
          const hand=seated.bones[man][side],wrist=pos(hand);
          let palm=0,nearest=wrist.distanceTo(loss);
          function chain(node:THREE.Object3D,length:number) {
            const p=pos(node);
            nearest=Math.min(nearest,p.distanceTo(loss));
            palm=Math.max(palm,length);
            for(const child of node.children) if((child as THREE.Bone).isBone)
              chain(child,length+p.distanceTo(pos(child)));
          }
          chain(hand,0);
          // Give even a straight arm its longest finger chain, an extra
          // 100 mm of soft tissue/grip, and any point of the stack's bounding ball.
          const full=shoulder.distanceTo(elbow)+elbow.distanceTo(wrist)+palm;
          return {man,side,shoulder:shoulder.toArray(),wrist:wrist.toArray(),palm,full,
            shoulderM:shoulder.distanceTo(loss),wristM:wrist.distanceTo(loss),nearest,
            shortM:shoulder.distanceTo(loss)-full-.1-radius,
            handback:w.men[man].handback?.id??null,look:w.men[man].lookAt};
        });
      });
    };
    const toward:[number,number]=[-.35,1.36];
    visit=start;
    hands.add([{do:"take",hand:"left",thing:t.id},{do:"toss",hand:"left",toward},{do:"rest",hand:"left"}]);
    let state="",minShort=Infinity,nearestWrist=Infinity,nearestPlayer=Infinity;
    for(let i=0;i<620;i++){
      const tick=w.tick, last:Vec3=[...t.p];
      engine.step(1);
      const v=view(), step=V(last).distanceTo(V(t.p)),events=w.things.happened.filter(e=>e.id===t.id);
      const player=(["left","right"] as const).map(side=>{
        const wrist=V(w.hands[side].wrist.p);
        const lean=headLean(w);
        const shoulder=V(shoulderFor(side,{...w.hands[side].wrist,lean:lean??undefined,withHead:!!lean},config));
        return {side,shoulder:shoulder.toArray(),wrist:wrist.toArray(),arm:wrist.distanceTo(shoulder),gap:wrist.distanceTo(V(t.p))};
      });
      const note=(what:string,extra:object={})=>points.push({tick,what,where:t.where,p:[...t.p],step,
        v:[...t.v],owner:t.owner,held:t.heldBy,eye:[...w.hands.head.p],view:v,player,...extra});
      peakPlayer=Math.max(peakPlayer,...player.map(r=>r.arm));
      if(grip<0&&t.heldBy==="left"&&w.hands.left.holds===t.id){grip=tick;note("grip");}
      if(grip<0)continue;
      if(edge<0&&Math.hypot(t.p[0],t.p[2])>TABLE.radius){edge=tick;note("edge");}
      if(reach<0&&!insideReach([t.p[0],t.p[2]])){reach=tick;note("reach");}
      if(edge>=0||reach>=0){
        const now=v.inside?"in":v.out?"out":"partial";
        if(now!==state){state=now;note("home-"+state);}
        if(firstOutside<0&&v.out)firstOutside=tick;
        if(firstVisible<0&&v.inside)firstVisible=tick;
      }
      if(release<0&&!t.heldBy){release=tick;note("release");}
      if(release<0)continue;
      if(t.where==="floor"||events.some(e=>e.what==="landed"&&e.on==="floor")){
        const a=arms([...t.p]);
        minShort=Math.min(minShort,...a.map(r=>r.shortM));
        nearestWrist=Math.min(nearestWrist,...a.map(r=>r.wristM));
        nearestPlayer=Math.min(nearestPlayer,...player.map(r=>r.gap));
        if(floor<0){floor=tick;note("floor",{arms:a,events});}
      }
      if(floor>=0&&returnTick<0&&!v.inside)uninterrupted=false;
      if(step>largest)largest=step;
      const e=events.find(e=>e.what==="came_back");
      if(e){
        pickup=tick;actor=e.on??"";
        note("came_back",{last,event:e,arms:arms(e.at),playerAtExit:player.map(p=>V(p.wrist as Vec3).distanceTo(V(e.at))),
          pathStart:t.data.pathT0});
      }
      if(pickup>=0&&launch<0&&t.where==="air"){
        launch=tick;note("launch",{arms:arms([...t.p])});
      }
      if(pickup>=0&&returnTick<0&&t.where==="table"&&t.asleep&&V(t.p).distanceTo(V(home))<.002){
        returnTick=tick;note("rest");break;
      }
    }
    const exit=Math.min(...[edge,reach].filter(n=>n>=0));
    console.log("LEFT06",JSON.stringify({start,id:t.id,home,toward,limit,grip,release,edge,reach,exit,floor,minShort,nearestWrist,nearestPlayer,
      pickup,actor,launch,returnTick,elapsed:returnTick-exit,fromPickup:returnTick-pickup,peakPlayer,
      armM:SLEEVE.upperArmM+SLEEVE.forearmM,largest,firstVisible,firstOutside,uninterrupted,
      final:[...t.p],where:t.where,skipped:hands.skipped,before,after:poker(),points}));
    expect(hands.skipped).toEqual([]);
    expect(poker()).toBe(before);
    expect(grip>=0&&grip<release&&release<floor&&floor<=pickup&&pickup<returnTick).toBe(true);
    expect(t.owner).toBe("You");
  } finally { seated.leave(); }
},120000);
