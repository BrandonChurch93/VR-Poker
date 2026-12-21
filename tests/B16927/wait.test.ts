import { expect, it } from "vitest";
import { HAND_SIDES,type Vec3 } from "../../src/core/world";
import { dist } from "../../src/hands/math";
import { BOUND,HOVER } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { bench,farPlace,hz,ownThings } from "../hands.mouse-reach.bench";

// Same bench, pointer trajectory, press and waits as the stock failing
// group, but give each item its own case so no early failure hides another.
for(const side of HAND_SIDES)for(const [i,label] of ["house","ranking","glass"].entries()){
  it("B16927 "+side+" "+label,()=>{
    const bound=BOUND.on,hover=HOVER.onArm;
    try{
      BOUND.on=false;HOVER.onArm=true;
      const b=bench(side),w=b.world,id=ownThings(b)[3+i];
      const pos=(id:string):Vec3=>[...tablePort.shape(w,id)!.p];
      const start=pos(id),bottle=pos("whiskey_bottle");
      let down=-1,up=-1,pick=-1,release=-1,early=0;
      let phase="aim",tall=0,big=0,peerHigh=0;
      const log=(event:string,row:object)=>console.log("WAIT "+JSON.stringify({side,label,id,event,t:w.tick,phase,...row}));
      const push=b.mouse.push.bind(b.mouse);
      b.mouse.push=(tick,event)=>{
        if(event.type==="down"){down=tick;phase="take";log("down",{start,at:pos(id),screen:b.mouse.screenOf(pos(id))});}
        if(event.type==="up"){up=tick;phase="release";log("up",{at:pos(id)});}
        push(tick,event);
      };
      const sample=()=>HAND_SIDES.map(hand=>({hand,held:w.hands[hand].holds,
        raw:w.hands.more[hand].real.p,p:w.hands[hand].wrist.p,q:w.hands[hand].wrist.q,
        lag:w.hands.more[hand].lag,pinch:w.hands[hand].pinch}));
      const step=b.engine.step.bind(b.engine);
      let prev=sample();
      b.engine.step=n=>{
        const result=step(n),now=sample();
        for(const [k,h] of now.entries()){
          const old=prev[k];
          if(down<0&&h.held)early++;
          if(h.held!==old.held){
            if(h.held===id)pick=w.tick;
            if(old.held===id)release=w.tick;
            log("transition",{old,h,object:pos(id),eye:w.hands.head.p});
          }
          if(phase==="aim"||phase==="take")continue;
          const mm=dist(old.p,h.p)*1000,high=h.held===null?h.p[1]:0;
          if(h.hand!==side)peerHigh=Math.max(peerHigh,high);
          if((high>.9&&high>tall)||(mm>36.677&&mm>big))
            log("peak",{old,h,mm,object:pos(id),eye:w.hands.head.p,glass:pos("glass.You"),bottle:pos("whiskey_bottle")});
          big=Math.max(big,mm);tall=Math.max(tall,high);
        }
        prev=now;
        return result;
      };
      const by=b.take(id);
      log("picked",{down,pick,early,by,now:sample(),object:pos(id)});
      expect(by).not.toBeNull();
      b.mark();phase="carry";
      expect(b.to(farPlace(b),1.4)).toBe(true);
      phase="wait";b.step(2*hz);
      b.mouse.push(w.tick,{type:"up"});b.step(200);
      const peak=b.bigStep(),stroke=b.strokeStep(),height=b.emptyTop();
      const moved=dist(pos("whiskey_bottle"),bottle)*1000,glass=b.glassPushedMm();
      log("summary",{by,down,pick,early,up,release,peak,stroke,height,moved,glass,peerHigh,now:sample(),object:pos(id)});
      expect(early).toBe(0);expect(pick).toBeGreaterThan(down);
      expect(release).toBeGreaterThan(up);
      expect(peak.mm).toBeLessThanOrEqual(2200/hz+.01);
      expect(stroke).toBeLessThanOrEqual(55);
      expect(height).toBeLessThanOrEqual(.9);
      expect(moved).toBe(0);expect(glass).toBe(0);
    }finally{BOUND.on=bound;HOVER.onArm=hover;}
  },120000);
}
