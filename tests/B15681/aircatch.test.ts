// B15681: one unbroken column, even during a brief airborne catch.
// B15674's paid controller purchase, aim, geometry and reach checks. No world edits.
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

it("one uninterrupted pour reaches Vince once despite an airborne release and catch",()=>{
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
  const epoch=()=>({flow:[] as number[],hits:[] as number[],lost:0,});
  const episodes=[epoch(),epoch()], samples:unknown[]=[], debits:number[]=[], errors:string[]=[];
  const turn=()=>JSON.stringify([w.game.pending,w.game.stepNumber,w.game.view?.potDollars,w.game.view?.seats.You.dollars]);
  let beer:Thing|undefined, locked=-1, pending="", arm=0, maxLean=0, speed=0, which=0, continuous=false, peak=0;
  let last:Vec3|undefined;
  let released=-1, caught=-1, lastPose:Vec3|undefined, mostJump=0, minTilt=Infinity;
  const air:number[]=[], flight:unknown[]=[], stream:number[]=[];
  const throws=()=>shop.heardByHands().filter(e=>e.by==="throw");
  const grips:number[]=[];
  const check=(ok:boolean,why:string,tick:number)=>{if(!ok && errors.length<10) errors.push(tick+":"+why);};
  const step=(n:number)=>{
    for(let i=0;i<n;i++){
      const tick=w.tick, prev=beer ? volume(beer):0;
      engine.step(1);
      for(const e of w.game.happenings) if(e.kind==="money_spent") debits.push(e.dollars);
      if(engine.lastInputs!.presses.length || w.hands.autoplay) throw Error("not controller-only");
      if(!beer || locked<0) continue;
      const t=beer, h=w.hands.left, d=t.data, e=episodes[which]!;
      const held=h.holds===t.id && t.heldBy==="left" && t.where==="hand";
      const airborne=h.holds===null && t.heldBy===null && t.where==="air";
      const start=w.hands.more.left.grabbedAt;
      const raw=engine.lastInputs!.hands.left;
      check(raw.tracked && h.tracked && raw.holds===undefined && raw.sentTo===undefined &&
        w.hands.right.holds===null && turn()===pending && !t.data.broken,"input/turn",tick);
      if(held && grips.at(-1)!==start) grips.push(start);
      if(released<0) check(held && start===locked,"lost before release",tick);
      else if(caught<0 && airborne) {
        air.push(tick);
        check(!t.data.path,"scripted path",tick);
      } else {
        if(caught<0 && held) caught=tick;
        check(held && start===caught && caught>released,"not caught",tick);
      }
      if(continuous){
        check(d.pourTick===tick,"interrupted",tick);
        stream.push(tick);
        minTilt=Math.min(minTilt,tiltOf(t));
        if(lastPose) mostJump=Math.max(mostJump,dist(t.p,lastPose));
        lastPose=[...t.p];
        check(!w.things.happened.some(r=>r.what==="spill" && r.id===t.id),"fresh spill",tick);
      }
      if(released>=0 && tick<released+12) flight.push({tick,where:t.where,heldBy:t.heldBy,
        squeeze:squeeze.left,start,p:[...t.p],tilt:tiltOf(t),flow:d.pourTick,loss:prev-volume(t)});
      arm=Math.max(arm,dist(wrist.left.p,add(shoulderOf("left",config),lean)));
      maxLean=Math.max(maxLean,len(lean));
      if(last) speed=Math.max(speed,dist(last,wrist.left.p)*config.clock.tickHz);
      last=[...wrist.left.p];
      peak=Math.max(peak,w.shop.temper.Vince);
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
    for(let i=1;i<=48;i++) move("left",tip(i),1);
    step(6);
    continuous=true;
    const aimAtVince=()=>{
      const aimed=add(w.men.Vince.headDrawn!.p,[.076,.223,.068]);
      const shift=sub(aimed,mouthPointOf(beer!));
      move("left",{...tip(48),p:add(tip(48).p,shift)},36);
      step(18);
    };
    aimAtVince();
    move("left",tip(48),36);
    step(48); // stay tipped away from Vince, well beyond the identical-event debounce
    const first=episodes[0]!.hits[0]!;
    expect(w.tick-first).toBeGreaterThan(config.clock.tickHz*config.talk.betweenCausesSeconds);
    expect(pours()).toEqual([first]);
    expect(shots()).toEqual([["hands.drink.vince",first]]);
    expect(w.shop.temper.Vince).toBe(1);
    // Relax then close the fingers again without moving the wrist. Gravity
    // is the only aid to the catch, and the entire free flight must be wet.
    squeeze.left=.65;step(1);
    squeeze.left=.35;step(1);
    released=w.tick;
    which=1;
    for(const force of [.1,0,.4,.8,1]){squeeze.left=force;step(1);}
    step(14);
    const turnBack=w.tick;
    aimAtVince();
    expect(errors).toEqual([]);
    expect(arm).toBeLessThanOrEqual(.56);
    expect(maxLean).toBeLessThanOrEqual(.45);
    expect(speed).toBeLessThanOrEqual(2.2);
    expect(xr.kinds()).toEqual({left:"controller",right:"controller"});
    expect(stock-volume(beer)).toBeCloseTo(episodes.reduce((n,e)=>n+e.lost,0),7);
    for(const e of episodes){
      expect(e.lost).toBeGreaterThan(.025);
      expect(e.hits.length).toBeGreaterThan(3);
    }
    expect(air.length).toBeGreaterThan(0);
    expect(air[0]).toBe(released);
    expect(air.at(-1)).toBe(caught-1);
    expect(grips).toEqual([locked,caught]);
    expect(caught).toBeGreaterThan(released);
    expect(stream.length).toBeGreaterThan(90);
    expect(stream[0]).toBeLessThanOrEqual(first);
    expect(stream.at(-1)).toBe(w.tick-1);
    expect(mostJump).toBeLessThan(.045);
    expect(episodes[1]!.hits[0]).toBeGreaterThanOrEqual(turnBack);
    expect(episodes[1]!.hits[0]!-first).toBeGreaterThan(config.clock.tickHz*config.talk.betweenCausesSeconds);
    expect(throws()).toEqual([]);
    expect(debits).toEqual([10]);
    expect(w.shop.bought.map(b=>b.item)).toEqual(["beer"]);
    expect(pours()).toEqual([first]);
    expect(shots()).toEqual([["hands.drink.vince",first]]);
    expect(peak).toBe(1);
    expect(w.shop.marks.Vince.wetUntil).toBe(first+config.shop.dryOffSeconds*config.clock.tickHz);
    expect([w.shop.temper.Sal,w.shop.temper.Donnie]).toEqual([0,0]);
  } finally {
    const span=(a:number[])=>[a[0],a.at(-1),a.length];
    console.log("B15681",JSON.stringify({tick:w.tick,uid:beer.id,bought:beer.data.bought,grips,released,caught,air,flight,stream:span(stream),minTilt,mostJump,throws:throws(),wet:w.shop.marks.Vince.wetUntil,debits,locked,pending,arm,maxLean,speed,stock,remaining:volume(beer),
      episodes:episodes.map(e=>({...e,flow:span(e.flow),hits:span(e.hits)})),errors,samples,peak,contacts:pours(),shots:shots()}));
  }
},80000);
