import { expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Vec3 } from "../src/core/world";
import { gripFor } from "../src/hands/grips";
import { add, dist, lerp3, qSlerp, toRoom } from "../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, wristFor, type HandPose } from "../src/hands/poses";
import { jointsOf, palmPointLocal } from "../src/hands/skeleton";
import { controllerHands } from "../src/hands/sources/controllers";
import { trackedHands } from "../src/hands/sources/tracked";
import { tablePort } from "../src/hands/table-port";
import { handsTuning } from "../src/hands/tuning";
import { emulatedController } from "../tools/emulator/controllers-map";

const hz = config.clock.tickHz;
const limit = handsTuning.catchUpMetresPerSecond / hz;
const shift = (h: HandPose, x: number, y = 0): HandPose => ({ ...h, p: add(h.p, [x,y,0]) });
const pad = (h: HandPose) => emulatedController({ wrist:h, curl:h.curl, pinch:h.pinch });
for (const input of ["controller","joints"]) for (const action of ["idle","push","slow","throw","lost"]) {
  it(input+" glass crossing a roll: "+action, () => {
    const night = startNight({ preset:"night.later", seed:2 });
    const {engine} = night, w = engine.world;
    const first = stillInputs(0, config), head = { ...first.head, p:add(first.head.p,[0,0,-.21]) };
    const left = restPose("left",config);
    let h = restPose("right",config), on = true;
    night.setSource(input === "controller"
      ? controllerHands(()=>({head,left:pad(left),right:on ? pad(h) : {grip:null,trigger:0,squeeze:0}}),first)
      : trackedHands(()=>({head,left:jointsOf("left",left,left.pinch,left.curl),right:on ? jointsOf("right",h,h.pinch,h.curl) : null}),first));
    const item = (id:string) => w.things.list.find(o=>o.id===id)!;
    const id = "glass.You", roll = "roll.You.0";
    const go = (dest:HandPose,n:number) => {
      const old = h;
      for(let j=1;j<=n;j++){
        h={...dest,p:lerp3(old.p,dest.p,j/n),q:qSlerp(old.q,dest.q,j/n)};
        engine.step(1);
      }
    };
    engine.step(20);
    const sh=tablePort.shape(w,id)!;
    const grip=graspPose("right",config,sh), palm=toRoom(grip,palmPointLocal("right"));
    const x=palm[0]-sh.p[0],z=palm[2]-sh.p[2],r=sh.radius/Math.hypot(x,z);
    grip.p=wristFor(grip.q,palmPointLocal("right"),add(sh.p,[x*r,sh.halfHeight,z*r]));
    go(shift(grip,0,.13),24);go(grip,15);engine.step(8);
    go({...grip,...closedFor(gripFor("right",sh))},1);engine.step(26);
    expect(w.hands.right.holds).toBe(id);
    go(shift(h,0,.165),17);
    const target=carryPose("right",config,sh,[-.108,.7865,.318]);
    const speed=action==="throw"||action==="lost"?3.6:action==="slow"?1.2:2.6;
    const dx=speed/hz;
    go(shift(target,4*dx,.14),30);go(shift(target,4*dx),18);engine.step(10);
    const home=[...item(roll).p] as Vec3, ash=[...item("ashtray").p] as Vec3;
    let peak=0;
    const measure=(pose:HandPose)=>{
      const p=[...w.hands.right.wrist.p] as Vec3;
      go(pose,1);
      peak=Math.max(peak,dist(p,w.hands.right.wrist.p));
    };
    for(let j=3;j>=0;j--){
      measure(shift(target,j*dx));
      expect(w.hands.right.holds).toBe(id);
    }
    expect(peak).toBeLessThanOrEqual(limit+1e-7);
    expect(item(roll).p).toEqual(home);
    if(action==="slow") {
      for(let j=0;j<10;j++) measure(target);
      expect(peak).toBeLessThanOrEqual(limit+1e-7);
      expect(item(id).p[1]).toBeCloseTo(.8365,5);
    }
    on=action!=="lost";
    const opened={...shift(target,action==="slow"?0:-dx),pinch:0,curl:CURLS.open};
    measure(opened);
    expect(w.hands.right.holds).toBeNull();
    if(action==="throw"){
      expect(item(id).data.path).toBeFalsy();
      expect(Math.hypot(...item(id).v)).toBeGreaterThan(1);
      engine.step(12);
      expect(item(id).data.fill).toBe(0);
      return;
    }
    const release = [...w.hands.right.wrist.p] as Vec3;
    measure(action==="push"?shift(opened,-.012):opened);
    expect(peak).toBeLessThanOrEqual(limit+1e-7);
    if(action==="push"){
      expect(w.hands.right.wrist.p[0]-release[0]).toBeCloseTo(-.012,6);
      expect(dist(home,item(roll).p)).toBeGreaterThan(.001);
      return;
    }
    engine.step(48);
    expect(item(roll).p).toEqual(home);
    expect(item("ashtray").p).toEqual(ash);
    expect(item(id).where).toBe("table");
    if(!on){
      on=true;go(target,1);engine.step(20);
      expect(w.hands.right.holds).toBeNull();
    }
  });
}
