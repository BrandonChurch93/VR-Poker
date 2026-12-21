// B15664. Use the stock two-controller pickup of B15491, not its overflow or
// fresh tilt. Once the glass is receiving whiskey, translate at fixed attitude.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, cross, dist, dot, len, qConj, scale, lerp3, norm, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { closedFor, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import { mouthOf } from "../../src/scenes/table/peanut";
import { groundAt } from "../../src/scenes/table/things";
import { litresOf, mouthPointOf, rimOf } from "../../src/scenes/table/pour";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

it("counts only the first uninterrupted neck stream through Donnie after sipping and filling a glass", () => {
  const night = startNight({ preset:"night.later", seed:1987, mode:"live", byHands:true, autoplay:false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const hands = { left: restPose("left",config), right: restPose("right",config) };
  const pad = (s: HandSide) => ({ ...emulatedController({ wrist:hands[s], pinch:hands[s].pinch, curl:hands[s].curl }), joints:null });
  let lean: Vec3 = [0,0,0];
  const src = headsetSource(() => ({
    head:{ ...init.head, p:add(init.head.p,lean) }, left:pad("left"), right:pad("right"),
  }), init);
  night.setSource(src);
  const cash = () => w.game.view!.seats.You.dollars;
  const poker = () => JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view!.potDollars,cash()]);

  const shop = night.set.shop;
  const shots = () => shop.dispatchedEvents().filter(e => e.event.startsWith("hands.drink.")).map(e => [e.event, e.raisedTick]);
  const contacts = () => shop.heardByHands().filter(e => e.by === "pour").map(e => e.tick);
  const limits = { arm:0, lean:0, speed:0 };
  const past = { left:hands.left.p, right:hands.right.p };
  const grip = () => JSON.stringify([w.hands.left.holds,w.hands.right.holds,w.hands.more.left.grabbedAt,w.hands.more.right.grabbedAt]);
  let bottle:Thing, glass:Thing, turn="", locked="";
  const volume=(t:Thing)=>Number(t.data.fill)*litresOf(t.kind)+Number(t.data.neck??0);
  const sip:number[]=[], caught:number[]=[], misses:number[]=[], near:number[]=[], hits:number[]=[];
  const errors:string[]=[], premature:number[]=[], samples:unknown[]=[];
  let sliding=false, attitude:Vec3 | undefined, peak=0, deep=0, out=0, received=0;
  let minLipY=Infinity, minC=Infinity, firstHeadY:number|undefined, peakRise=0;
  const check=(ok:boolean,tick:number,why:string)=>{if(!ok && errors.length<12) errors.push(tick+":"+why);};
  const step = (count=1) => {
    for (let i=0;i<count;i++) {
      const tick = w.tick;
      const was=bottle && volume(bottle), neck=Number(bottle?.data.neck??0), before=glass && volume(glass);
      engine.step(1);
      const input = engine.lastInputs!;
      if ((input.presses.length) || w.hands.autoplay) throw Error("non-controller command");
      limits.lean = Math.max(limits.lean,len(lean));
      for (const s of ["left","right"] as const) {
        const h = input.hands[s];
        if (!h.tracked || h.joints || h.holds !== undefined) throw Error("not controller-only");
        limits.arm = Math.max(limits.arm,dist(h.wrist.p,add(shoulderOf(s,config),lean)));
        limits.speed = Math.max(limits.speed,dist(h.wrist.p,past[s])*config.clock.tickHz);
        past[s] = [...h.wrist.p];
      }
      if(turn && turn!==poker()) throw Error("turn or cash changed");
      if(locked && grip()!==locked) throw Error("lost grip");
      if(!bottle) continue;
      const d=bottle.data;
      const wet=w.shop.marks.Donnie.wetUntil, anger=w.shop.temper.Donnie;
      peak=Math.max(peak,anger);
      if(!hits.length && (wet!==null || anger!==0) && d.pourTick!==tick) premature.push(tick);
      if(sliding && d.pourTick!==tick) check(false,tick,"flow stopped");
      if(d.pourTick!==tick) continue;
      const loss=was-volume(bottle), lip=mouthPointOf(bottle);
      const own=d.sipTick===tick, into=d.pourInTick===tick;
      const spill=w.things.happened.some(h=>h.id===bottle.id && h.what==="spill");
      check(loss>0 && bottle.where==="hand" && bottle.heldBy==="right" &&
        w.hands.right.holds===bottle.id,tick,"no real held outflow");
      if(sliding){
        const axis=rot(bottle.q,[0,1,0]);
        attitude??=axis;
        check(dist(axis,attitude)<1e-5 && !spill && neck>0 &&
          Math.abs(neck-Number(d.neck)-loss)<1e-8,tick,"tilt changed or fresh spill");
        out+=loss;
      }
      if(own){
        check(!sliding && !into && d.wetTick!==tick && dist(lip,mouthOf(w))<=.09,tick,"sip");
        sip.push(tick);
      } else if(into){
        check(d.pourTo===glass.id && d.wetTick!==tick && Math.abs(volume(glass)-before-loss)<1e-7,tick,"glass");
        received+=loss;
        caught.push(tick);
      } else {
        // The table reports a landing below the stream, not a head collider.
        // Intersect the segment lip -> ground with the oriented drawn ellipsoid
        // independently. Transform to unit sphere, then solve for first entry.
        const h=w.men.Donnie.headDrawn!, floor=groundAt(lip[0],lip[2]);
        const local=(v:Vec3):Vec3=>{
          const u=rot(qConj(h.q),v);
          return [u[0]/h.halfM[0],u[1]/h.halfM[1],u[2]/h.halfM[2]];
        };
        const p=local(sub(lip,h.p)), v=local([0,-1,0]);
        const A=dot(v,v), B=dot(p,v), C=dot(p,p)-1, disc=B*B-A*C;
        firstHeadY??=h.p[1];
        minLipY=Math.min(minLipY,lip[1]-h.p[1]);
        minC=Math.min(minC,C);
        peakRise=Math.max(peakRise,h.p[1]-firstHeadY);
        const entry=disc<0 ? Infinity : (-B-Math.sqrt(disc))/A;
        const through=entry>=0 && entry<lip[1]-floor.y;
        const distance=dist(bottle.p,h.p);
        const clearance=len(add(p,scale(v,Math.max(0,-B/A))));
        check(sliding && C>0 && lip[1]>h.p[1] && d.wetTick===tick &&
          Math.abs(Number(d.wetX)-lip[0])<1e-6 && Math.abs(Number(d.wetZ)-lip[2])<1e-6 &&
          d.wetOn===floor.name && d.wetY===floor.y,tick,"unverified free stream");
        const close=!through && distance<.4 && clearance>1.1;
        if((through && !hits.length) || (close && !near.length) || (!through && !misses.length))
          samples.push({tick,lip,head:[...h.p],half:[...h.halfM],q:[...h.q],neck,loss,spill,distance,clearance,entry,floor});
        if(through){
          hits.push(tick);
          if(clearance<.8) deep++;
        } else {
          misses.push(tick);
          if(close) near.push(tick);
        }
      }
      if(!hits.length && (wet!==null || anger!==0)) premature.push(tick);
    }
  };
  const go = (s:HandSide,to:HandPose,n:number,b=lean) => {
    const start=hands[s], base=lean;
    n=Math.max(n,Math.ceil(dist(start.p,to.p)/.0365));
    for(let i=1;i<=n;i++) {
      lean=lerp3(base,b,i/n);
      hands[s]={ ...to,p:lerp3(start.p,to.p,i/n),q:qSlerp(start.q,to.q,i/n) };
      step();
    }
  };
  const up = (h:HandPose,y:number) => ({ ...h,p:add(h.p,[0,y,0]) });

  const take=(s:HandSide,t:Thing)=>{
    const shape=tablePort.shape(w,t.id)!,down=graspPose(s,config,shape);
    const tall=t.kind==="whiskey_bottle";
    if(tall) go(s,up(hands[s],.35),24,[.06,-.02,-.24]);
    go(s,up(down,tall?.36:.16),42,tall?lean:[.19,-.055,-.235]);
    go(s,down,tall?34:18);step(6);
    hands[s]={...down,...closedFor(gripFor(s,shape))};
    step(28);
    expect(w.hands[s].holds,JSON.stringify([t.id,t.p,down.p,w.hands[s].wrist.p])).toBe(t.id);
    go(s,up(hands[s],.16),18);
  };
  try {
    step(268);
    turn=poker();
    expect(w.game.pending).toEqual({actor:"You",what:"ante"});
    bottle=w.things.list.find(t=>t.kind==="whiskey_bottle" && t.where==="table")!;
    glass=w.things.list.find(t=>t.id==="glass.You")!;
    take("right",bottle);
    go("right",{...hands.right,p:[.55,1.16,.45]},35,[.13,0,-.225]);
    const parked=hands.right;
    const uprightLip=sub(mouthPointOf(bottle),parked.p);
    const drink=(i:number)=>{
      const delta=qAxis(norm(cross([0,1,0],[-1,0,.45])),1.69*i/48);
      return {...parked,q:qMul(delta,parked.q),p:sub(add(mouthOf(w),[.045,0,-.035]),rot(delta,uprightLip))};
    };
    go("right",drink(0),36);
    for(let i=1;i<=48;i++) go("right",drink(i),1);
    step(8);
    for(let i=47;i>=0;i--) go("right",drink(i),1);
    go("right",parked,36);
    take("left",glass);
    locked=grip();
    const offset=sub(hands.left.p,glass.p);
    go("left",{...hands.left,p:add([.46,1.055,.265],offset)},40,[.24,.115,-.35]);
    step(12);
    const lip=sub(mouthPointOf(bottle),parked.p), aim:Vec3=[.65,0,-.76], axis=norm(cross([0,1,0],aim));
    // Turn the wrist under the bottle on the way up, not above the spout.
    const radial:Vec3=[lip[0],0,lip[2]], back=scale(aim,-1);
    const yaw=Math.atan2(cross(radial,back)[1],dot(radial,back));
    const wristTurn=qAxis([0,1,0],Math.max(-1.22,Math.min(1.22,yaw)));
    const tip=(a:number)=>{
      const delta=qMul(qAxis(axis,1.593*a),wristTurn);
      const at=add(rimOf(glass),[0,.405-.09*a,0]);
      return {...parked,q:qMul(delta,parked.q),p:sub(at,rot(delta,lip))};
    };
    go("right",tip(0),42);
    for(let i=1;i<=60;i++) go("right",tip(i/60),1);
    step(12);
    sliding=true;
    step(10);
    const fixed=hands.right, arm=sub(fixed.p,mouthPointOf(bottle));
    const move=(to:Vec3,n:number)=>go("right",{...fixed,p:add(to,arm)},n,[.211,.147,-.365]);
    move([.735,1.424,.108],36);
    // Lift 75 mm during the eight ticks over the miss, then keep that
    // clearance over the moving head. The tilt and horizontal path are fixed.
    move([.735,1.499,.108],8);
    move(add(w.men.Donnie.headDrawn!.p,[-.04,.235,.038]),24);
    step(30);
    expect(limits.arm).toBeLessThanOrEqual(.56);
    expect(limits.speed).toBeLessThanOrEqual(2.2);
    expect(limits.lean).toBeLessThanOrEqual(.45);
    expect(src.kinds()).toEqual({left:"controller",right:"controller"});
    expect(errors).toEqual([]);
    expect(sip.length).toBeGreaterThan(1);
    expect(received).toBeGreaterThan(.01);
    expect(caught.at(-1)!+1).toBe(misses[0]);
    expect(near.some(t=>t<hits[0]!)).toBe(true);
    expect(deep).toBeGreaterThan(3);
    expect(premature).toEqual([]);
    expect(contacts()).toEqual([hits[0]]);
    expect(shots()).toEqual([["hands.drink.donnie",hits[0]]]);
    expect([peak,w.shop.temper.Donnie]).toEqual([1,1]);
    expect(w.shop.marks.Donnie.wetUntil).toBeGreaterThan(w.tick);
  } finally {
    const span=(a:number[])=>[a[0],a.at(-1),a.length];
    console.log("B15664",JSON.stringify({limits,locked,turn,tick:w.tick,errors,sip:span(sip),glass:span(caught),
      misses:span(misses),near:span(near),hits:span(hits),deep,received,out,samples,premature:span(premature),
      minLipY,minC,firstHeadY,peakRise,peak,wet:w.shop.marks.Donnie.wetUntil,contacts:contacts(),shots:shots()}));
  }
},50000);
