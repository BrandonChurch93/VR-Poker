// B15682. Extend B15674's controller geometry to a third contact and a full hand.
import { pokerKeys } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { KEPT } from "../../src/shop/kept";
import { boughtUidOf } from "../../src/shop/things";
import { poursHeard, newWorkMemory } from "../../src/shop/hears";
// House card touch adapted from B15105; all motions are controller samples.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Pose, type Vec3 } from "../../src/core/world";
import { add, sub, len, cross, dot, qConj, dist, scale, norm, lerp3, qSlerp, rot, qMul, qAxis } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { cardPoseOfWorld, cardStateOfWorld, cardPointOfUv, indexTipOf, fingerOnCard } from "../../src/shop/touch";
import { getHouseCardLayout } from "../../src/shop/card";
import { graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";
import { litresOf, mouthPointOf } from "../../src/scenes/table/pour";
import { tiltOf } from "../../src/scenes/table/glass";
import { groundAt } from "../../src/scenes/table/things";

beforeAll(async()=>{ await readTheList(); });

it("Vince takes only the paid bottle still in hand on the third real pour and gives it back",()=>{
  const side = "right";
  const night = startNight({ preset: "night.later", seed: 1060, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  night.setSource(xr);
  const shop=night.set.shop;
  const shots=()=>shop.dispatchedEvents().filter(e=>e.event.startsWith("hands.drink.")).map(e=>[e.event,e.raisedTick]);
  const pours=()=>shop.heardByHands().filter(e=>e.by==="pour").map(e=>e.tick);
  const volume=(t:Thing)=>Number(t.data.fill)*litresOf(t.kind)+Number(t.data.neck??0);
  const epoch=()=>({flow:[] as number[],hits:[] as number[],lost:0,quiet:0,wet:null as number|null,temper:0});
  const episodes=[epoch(),epoch(),epoch()], samples:unknown[]=[], debits:number[]=[], errors:string[]=[];
  const turn=()=>JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view?.potDollars,w.game.view?.seats.You.dollars]);
  let beer:Thing|undefined, locked=-1, pending="", arm=0, maxLean=0, speed=0, which=0, quiet=false, peak=0;
  let last:Vec3|undefined;
  const check=(ok:boolean,why:string,tick:number)=>{if(!ok && errors.length<10) errors.push(tick+":"+why);};
  const taken:[number,string][]=[], back:[number,string][]=[], ends:number[]=[], h2:number[]=[];
  const replies=()=>shop.dispatchedEvents().filter(e=>e.event==="temper.vince.3").map(e=>[e.raisedTick,e.answerTo]);
  const loose=()=>shop.engine().buying.looseItems.filter(l=>l.uid==="bought.1");
  let away=-1, dodge=-1, poker=false;
  const controls:unknown[]=[];
  const step=(n:number)=>{
    for(let i=0;i<n;i++){
      const tick=w.tick, prev=beer ? volume(beer):0;
      engine.step(1);
      for(const e of w.game.happenings) if(e.kind==="money_spent") debits.push(e.dollars);
      for(const id of w.shop.taken??[]) taken.push([tick,id]);
      for(const b of (w.shop as {back?:{id:string}[]}).back??[]) back.push([tick,b.id]);
      for(const g of w.game.happenings) if(g.kind==="hand_ended") ends.push(tick);
      for(const l of w.talk.started) if(l.momentId==="H2.m04") h2.push(tick);
      if(w.shop.vinceDodging && dodge<0) dodge=tick;
      if(beer?.where==="away" && away<0) away=tick;
      if(poker) continue;
      if(engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("not controller-only");
      if(!beer || locked<0) continue;
      const t=beer, h=w.hands.left, d=t.data, e=episodes[which]!;
      check(turn()===pending,"poker",tick);
      if(taken.length) continue;
      check(h.holds===t.id && h.tracked && t.heldBy==="left" && t.where==="hand" &&
        w.hands.more.left.grabbedAt===locked && turn()===pending,"grip/turn",tick);
      arm=Math.max(arm,dist(wrist.left.p,add(shoulderOf("left",config),lean)));
      maxLean=Math.max(maxLean,len(lean));
      if(last) speed=Math.max(speed,dist(last,wrist.left.p)*config.clock.tickHz);
      last=[...wrist.left.p];
      peak=Math.max(peak,w.shop.temper.Vince);
      if(quiet){
        check(tiltOf(t)<.001 && d.pourTick!==tick && !(Number(d.neck)>0) &&
          Math.abs(volume(t)-prev)<1e-8 && volume(t)>0,"not actually stopped",tick);
        e.quiet++;
      }
      if(d.pourTick!==tick) continue;
      const lip=mouthPointOf(t), floor=groundAt(lip[0],lip[2]), face=w.men.Vince.headDrawn!;
      const loss=prev-volume(t);
      check(loss>0 && d.sipTick!==tick && d.pourInTick!==tick && d.wetTick===tick &&
        d.wetY===floor.y && d.wetOn===floor.name && Math.abs(Number(d.wetX)-lip[0])<1e-6 &&
        Math.abs(Number(d.wetZ)-lip[2])<1e-6,"not free outflow",tick);
      e.flow.push(tick); e.lost+=loss;
      const local=(v:Vec3):Vec3=>{
        const u=rot(qConj(face.q),v);
        return [u[0]/face.halfM[0],u[1]/face.halfM[1],u[2]/face.halfM[2]];
      };
      const origin=local(sub(lip,face.p)), down=local([0,-1,0]);
      const A=dot(down,down), B=dot(origin,down), C=dot(origin,origin)-1;
      const discriminant=B*B-A*C;
      check(C>0,"lip inside head",tick);
      if(discriminant<0) continue;
      const entry=(-B-Math.sqrt(discriminant))/A;
      if(entry<0 || entry>=lip[1]-floor.y) continue;
      if(!e.hits.length) samples.push({tick,lip,head:[...face.p],entry,loss,neck:d.neck,tilt:tiltOf(t),
        fresh:w.things.happened.some(r=>r.what==="spill" && r.id===t.id)});
      if(!e.hits.length){
        expect(boughtUidOf(t)).toBe(t.id);
        expect(loose()).toMatchObject([{uid:t.id,itemId:"beer",broken:false,confiscatedByVince:false}]);
        expect(volume(t)).toBeGreaterThan(.005);
        expect(d.broken).not.toBe(true);
        if(which===2){
          // Negative controls on copies of this very column only. A stocked,
          // dropped, damaged or mismatched bottle must not name an order.
          for(const [name,alt] of Object.entries({
            stock:{...t,id:"case.1",data:{...d,bought:undefined}},
            mismatch:{...t,data:{...d,bought:"bought.2"}},
            broken:{...t,data:{...d,broken:true}},
            released:{...t,where:"table" as const,heldBy:null},
          })){
            const copy={...w,tick,hands:{...w.hands,left:{...h,holds:name==="released"?null:alt.id}},
              things:{...w.things,list:[alt],happened:[]}};
            const rows=poursHeard(copy,newWorkMemory(),config);
            controls.push([name,rows]);
            expect(rows.every(r=>r.order===null && "hand" in r.act)).toBe(true);
          }
        }
      }
      e.hits.push(tick);
    }
  };
  const move = (s: HandSide, to: Pose, n: number, body = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, body, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  move(side, wrist[side], 30, [0, 0, -0.26]);
  for (const goal of ["open", "Buy it again", "beer", "buy", "back"]) {
    const face = cardPoseOfWorld(w)!, state = cardStateOfWorld(w);
    const uv = goal === "open" ? [0.5, 0.5, 0.5, 0.5] : getHouseCardLayout(state).regions.find(r => r.id === goal || r.kind === goal)!.uv;
    const point = cardPointOfUv(face, (uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2);
    const q = qMul(qAxis([0, 0, 1], 0.63), qAxis([1, 0, 0], -0.70));
    const tip = indexTipOf(side, { q, p: [0, 0, 0] }, 0, [0.3, 0.25, 0.3, 0.3, 0.3]);
    const at = (y: number) => ({ p: sub(add(point, rot(face.q, [0, HAND.tipRadius + y, 0])), tip), q });
    move(side, at(0.055), Math.max(10, Math.ceil(dist(wrist[side].p, at(0.055).p) / 0.02)));
    move(side, at(0.0002), 8);
    expect(fingerOnCard(w, side, face, state).touching).toBe(true);
    move(side, at(0.055), 8);
  }
  const delivery=()=>w.things.list.find(t=>t.kind==="beer_bottle" && t.data.bought==="bought.1");
  for(let i=0;i<2400 && !delivery()?.asleep;i++) step(1);
  expect(w.shop.bought.map(b=>b.item)).toEqual(["beer"]);
  expect(debits).toEqual([10]);
  beer=delivery()!;
  expect(beer).toMatchObject({id:"bought.1",asleep:true,where:"table",owner:"You",data:{fill:1}});
  expect(beer.data.sealed).not.toBe(true);
  move("right",restPose("right",config),36);
  const g=graspPose("left",config,tablePort.shape(w,beer.id)!);
  const delta=sub(g.p,shoulderOf("left",config)), approach=scale(norm(delta),Math.max(0,len(delta)-.49));
  expect(len(approach)).toBeLessThanOrEqual(.45);
  move("left",{...g,p:add(g.p,[0,.18,0])},48,approach);
  move("left",g,20); step(6);
  squeeze.left=1;step(28);
  expect(w.hands.left.holds,JSON.stringify({at:beer.p,g,approach})).toBe(beer.id);
  locked=w.hands.more.left.grabbedAt;
  expect(locked).toBeGreaterThan(0);
  pending=turn();
  const stock=volume(beer);
  try {
    move("left",{...g,p:add(g.p,[0,.21,0])},24);
    const parked:Pose={q:g.q,p:[-.26,1.18,.48]};
    move("left",parked,42,[-.21,.171,-.356]);step(12);
    const upright=sub(mouthPointOf(beer),parked.p), aim:Vec3=[-.66,0,-.75];
    const radial:Vec3=[upright[0],0,upright[2]], back=scale(aim,-1);
    const twist=Math.atan2(cross(radial,back)[1],dot(radial,back));
    const yaw=qAxis([0,1,0],Math.max(-1.45,Math.min(1.45,twist)));
    const axis=norm(cross([0,1,0],aim));
    const lipAt:Vec3=[-.455,1.46,.30];
    const tip=(i:number):Pose=>{
      const q=qMul(qAxis(axis,1.595*i/48),yaw);
      return {p:sub(lipAt,rot(q,upright)),q:qMul(q,parked.q)};
    };
    move("left",tip(0),40);step(8);
    for(const e of episodes){
      which=episodes.indexOf(e);
      for(let i=1;i<=48;i++) move("left",tip(i),1);
      step(6);
      const aimed=add(w.men.Vince.headDrawn!.p,[.076,.223,.068]);
      const shift=sub(aimed,mouthPointOf(beer));
      move("left",{...tip(48),p:add(tip(48).p,shift)},36);
      step(18);
      move("left",tip(48),36);
      for(let i=47;i>=0;i--) move("left",tip(i),1);
      step(8);
      if(which===2) break;
      e.temper=w.shop.temper.Vince;
      e.wet=w.shop.marks.Vince.wetUntil;
      quiet=true;step(120);quiet=false;
    }
    for(let k=0;k<1500 && dodge<0 && !taken.length;k++) step(1);
    step(480);
    expect(errors).toEqual([]);
    expect(arm).toBeLessThanOrEqual(.56);
    expect(maxLean).toBeLessThanOrEqual(.45);
    expect(speed).toBeLessThanOrEqual(2.2);
    expect(xr.kinds()).toEqual({left:"controller",right:"controller"});

    for(const e of episodes){
      expect(e.lost).toBeGreaterThan(.005);
      expect(e.hits.length).toBeGreaterThan(3);
      if(e!==episodes[2]) expect(e.quiet).toBe(120);
    }
    expect(episodes[2]!.flow[0]!-episodes[1]!.flow.at(-1)!-1).toBeGreaterThan(config.clock.tickHz*config.talk.betweenCausesSeconds);
    const gap=episodes[1]!.flow[0]!-episodes[0]!.flow.at(-1)!-1;
    expect(gap).toBeGreaterThan(config.clock.tickHz*config.talk.betweenCausesSeconds);
    const expected=episodes.map(e=>e.hits[0]!);
    expect(pours()).toEqual(expected);
    expect(shots()).toEqual(expected.map(t=>["hands.drink.vince",t]));
    expect(episodes.slice(0,2).map(e=>e.temper)).toEqual([1,2]);
    expect(peak).toBe(3);
    expect(episodes.slice(0,2).map(e=>e.wet)).toEqual(expected.slice(0,2).map(t=>t+config.shop.dryOffSeconds*config.clock.tickHz));
    expect([w.shop.temper.Sal,w.shop.temper.Donnie]).toEqual([0,0]);
    expect(volume(beer)).toBeGreaterThan(.005);
    expect(taken).toEqual([[expect.any(Number),beer.id]]);
    const when=taken[0]![0];
    expect(when).toBeGreaterThan(expected[2]!);
    expect(dodge).toBe(-1);
    expect(away).toBe(when+1);
    expect(w.hands.left.holds).toBeNull();
    expect(beer.where).toBe("away");
    expect(w.shop.kept).toMatchObject([{id:beer.id,since:when,away:true}]);
    expect(replies()).toEqual([[when+KEPT.catchTicks,{event:"hands.drink.vince",tick:expected[2]}]]);
    expect(h2).toHaveLength(1);
    expect(back).toEqual([]);
    // No more shop actions. Ordinary poker shortcuts only, after the answer.
    poker=true;
    const keys=pokerKeys(), idle=scriptedHands(config,tablePort,engine.ctx.random);
    const presses:string[]=[];
    night.setSource({name:idle.name,at(tick,world){
      const inputs=idle.at(tick,world);
      inputs.presses.push(...presses.splice(0));
      return inputs;
    }});
    const play=(what:string,key:string)=>{
      for(let i=0;i<7000 && !(w.game.pending?.actor==="You" && w.game.pending.what===what);i++) step(1);
      const choice=keys.press(w,key);
      if(!choice) throw Error("missing "+what);
      presses.push(choice);
      step(1);
    };
    play("ante","a");
    play("turn","x");
    for(let i=0;i<7000 && !ends.length;i++) step(1);
    step(8);
    expect(ends).toHaveLength(1);
    expect(back).toEqual([[expect.any(Number),beer.id]]);
    expect(back[0]![0]).toBeGreaterThanOrEqual(ends[0]!);
    expect(w.shop.kept??[]).toEqual([]);
    expect(w.things.list.filter(t=>t.data.bought===beer!.id)).toHaveLength(1);
    expect(w.things.list.find(t=>t.id===beer!.id)!.where).not.toBe("away");
    expect(taken).toHaveLength(1);
    expect(debits).toEqual([10]);
  } finally {
    const span=(a:number[])=>[a[0],a.at(-1),a.length];
    console.log("B15682",JSON.stringify({taken,away,dodge,controls,back,ends,h2,answers:replies(),loose:loose(),where:beer.where,tick:w.tick,debits,locked,pending,arm,maxLean,speed,stock,remaining:volume(beer),
      episodes:episodes.map(e=>({...e,flow:span(e.flow),hits:span(e.hits)})),errors,samples,peak,contacts:pours(),shots:shots()}));
  }
},45000);
