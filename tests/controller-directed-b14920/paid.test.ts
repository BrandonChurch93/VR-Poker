import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, cross, dist, len, lerp3, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, closedFor, CURLS, graspPose, restPose, wristFor, type HandPose } from "../../src/hands/poses";
import { HAND } from "../../src/hands/skeleton";
import { shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import { mouthPointOf } from "../../src/scenes/table/pour";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, fingerOnCard, indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

it.each(["away","continuous","retake"])("controller glass on live turn: %s", mode => {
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
  const events = (name:string) => night.set.shop.dispatchedEvents().filter(e => e.event === name);
  const limits = { arm:0, lean:0, speed:0 };
  const past = { left:hands.left.p, right:hands.right.p };
  const paid: unknown[] = [], flow: unknown[] = [], contacts: number[] = [], taken: unknown[] = [];
  let glass: Thing | undefined, turn = "", armed = false, release = -1, retake = -1, dodge = -1;
  const report = () => JSON.stringify({ mode,tick:w.tick,limits,paid,turn,now:poker(),temper:w.shop.temper.Vince,
    holds:w.hands.left.holds,where:glass?.where,release,retake,dodge,taken,flow,contacts,
    drinks:events("hands.drink.vince").map(e => e.raisedTick),answers:events("temper.vince.3").map(e => e.answerTo?.tick) });
  const step = (count=1) => {
    for (let i=0;i<count;i++) {
      const tick = w.tick;
      engine.step(1);
      const input = engine.lastInputs!;
      if (input.presses.length || w.hands.autoplay) throw Error("non-controller command");
      limits.lean = Math.max(limits.lean,len(lean));
      for (const s of ["left","right"] as const) {
        const h = input.hands[s];
        if (!h.tracked || h.joints || h.holds !== undefined) throw Error("not controller-only");
        limits.arm = Math.max(limits.arm,dist(h.wrist.p,add(shoulderOf(s,config),lean)));
        limits.speed = Math.max(limits.speed,dist(h.wrist.p,past[s])*config.clock.tickHz);
        past[s] = [...h.wrist.p];
      }
      for (const e of w.game.happenings) if (e.kind==="money_spent") paid.push(e);
      if (turn && poker()!==turn) throw Error(report());
      if (!glass || !armed) continue;
      const {data:d,id} = glass;
      if (d.pourTick===tick) {
        flow.push([tick,d.deliveryMan,d.deliveryL,d.wetOn,d.fill,mouthPointOf(glass),rot(glass.q,[0,1,0])]);
        expect(d.deliveryTick).toBe(tick);
        expect(glass.heldBy).toBe("left");
        if (d.deliveryMan==="Vince") {
          expect(d.deliveryL).toBeGreaterThan(0);
          contacts.push(tick);
        } else expect([d.deliveryMan,d.deliveryL]).toEqual(["",0]);
      }
      for (const uid of w.shop.taken ?? []) taken.push([tick,uid]);
      if (w.shop.vinceDodging && dodge<0) dodge=tick;
      if (!taken.length && release<0 && !glass.heldBy && !w.hands.left.holds) release=tick;
      if (release>=0 && retake<0 && glass.heldBy==="left" && w.hands.left.holds===id) retake=tick;
    }
  };
  const body = (s:HandSide,p:Vec3) => {
    const d=sub(p,shoulderOf(s,config));
    return scale(norm(d),Math.max(0,len(d)-.555));
  };
  const go = (s:HandSide,to:HandPose,n:number,b=body(s,to.p)) => {
    const start=hands[s], base=lean;
    n=Math.max(n,Math.ceil(dist(start.p,to.p)/.0365));
    for(let i=1;i<=n;i++) {
      lean=lerp3(base,b,i/n);
      hands[s]={ ...to,p:lerp3(start.p,to.p,i/n),q:qSlerp(start.q,to.q,i/n) };
      step();
    }
  };
  const left = (p:HandPose,n:number,b?:Vec3) => go("left",p,n,b);
  const up = (h:HandPose,y:number) => ({ ...h,p:add(h.p,[0,y,0]) });
  const take = (t:Thing) => {
    const shape=tablePort.shape(w,t.id)!, down=graspPose("left",config,shape);
    left(up(down,.16),42);
    left(down,18);
    step(6);
    hands.left={ ...down,...closedFor(gripFor("left",shape)) };
    step(28);
    expect(w.hands.left.holds,report()).toBe(t.id);
    left(up(hands.left,.16),18);
    return { shape,down };
  };
  try {
    step(268);
    const initial=cash();
    // Relaxed controller index stroke as in controller-pour/served.
    for (const goal of ["open","Buy it again","glass","buy","back"]) {
      const face=cardPoseOfWorld(w)!, state=cardStateOfWorld(w);
      const uv=goal==="open" ? [.5,.5,.5,.5] : getHouseCardLayout(state).regions.find(r=>r.id===goal||r.kind===goal)!.uv;
      const center=cardPointOfUv(face,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2);
      const q=qMul(qAxis([0,0,1],.63),qAxis([1,0,0],-.70));
      const tip=indexTipOf("right",{p:[0,0,0],q},0,[.3,.25,.3,.3,.3]);
      const at=(y:number)=>({ ...hands.right,p:sub(add(center,rot(face.q,[0,HAND.tipRadius+y,0])),tip),q });
      go("right",at(.055),Math.max(10,Math.ceil(dist(hands.right.p,at(.055).p)/.02)),[0,0,-.26]);
      go("right",at(.0002),8,[0,0,-.26]);
      expect(fingerOnCard(w,"right",face,state).touching,goal).toBe(true);
      go("right",at(.055),8,[0,0,-.26]);
    }
    go("right",up(restPose("right",config),.16),42);
    for(let i=0;i<2400 && !w.shop.bought.length;i++) step();
    step(90);
    expect(w.shop.bought.map(b=>b.item)).toEqual(["glass"]);
    const uid=w.shop.bought[0].uid;
    glass=w.things.list.find(t=>t.id===uid)!;
    expect(glass.data.bought).toBe(uid);
    expect(uid).not.toBe("glass.You");
    expect(paid).toMatchObject([{what:"glass"}]);
    expect(cash()).toBeLessThan(initial);
    const balance=cash();
    const stack=w.things.list.filter(t=>t.kind==="stack" && t.owner==="You" && t.data.spot==="pile").sort((a,b)=>b.p[1]-a.p[1])[0];
    const stake=take(stack);
    const put=carryPose("left",config,stake.shape,[0,config.seat.tableHeightM+.045,.09]);
    left(up(put,.15),35);
    left(put,18);
    step(15);
    hands.left={ ...put,pinch:0,curl:CURLS.open };
    step(10);
    left(up(hands.left,.15),28);
    left(restPose("left",config),30);
    for(let i=0;i<4000 && !(w.game.pending?.what==="turn" && w.game.pending.actor==="You" && glass.asleep);i++) step();
    expect(w.game.pending).toMatchObject({what:"turn",actor:"You"});
    turn=poker();
    console.log({initial,balance,uid,turn,limits:{...limits}});
    // Reach with the near arm. Lean before, not during, the short fast stroke.
    const mid=w.men.Vince.headDrawn!.p;
    const out=norm(sub(shoulderOf("left",config),mid));
    const fist={ ...hands.left,curl:CURLS.fist,p:add(mid,scale(out,.16)) };
    const ready={ ...fist,p:add(fist.p,scale(out,.32)) };
    const base=body("left",fist.p);
    left(ready,45,base);
    left(fist,9,base);
    left(ready,12,base);
    expect(w.shop.temper.Vince).toBe(2);
    expect(events("hands.fist.vince")).toHaveLength(1);
    const {down}=take(glass);
    armed=true;
    const start=hands.left, head=w.men.Vince.headDrawn!.p;
    const outward=norm([-.2-head[0],0,init.head.p[2]-head[2]]);
    const center=add(add(head,scale(outward,.25)),[0,.09,0]);
    const offset=rot(qConj(start.q),sub(glass.p,start.p));
    const axis=cross([0,1,0],scale(outward,mode==="away"?1:-1));
    const tilt=(i:number)=>{
      const q=qMul(qAxis(axis,i*Math.PI/24),start.q);
      return { ...start,q,p:wristFor(q,offset,center) };
    };
    left(tilt(0),55);
    step(15);
    expect(flow).toEqual([]);
    for(let i=1;i<=16;i++) left(tilt(i),1);
    for(let i=15;i>=0;i--) left(tilt(i),1);
    left({ ...start,p:down.p },45);
    step(8);
    if(mode==="retake") {
      hands.left={ ...down,pinch:0,curl:CURLS.open };
      step(12);
      expect(w.hands.left.holds).toBeNull();
      const pick=graspPose("left",config,tablePort.shape(w,uid)!);
      left(pick,8);
      hands.left={ ...pick,pinch:start.pinch,curl:start.curl };
      step(24);
      expect(w.hands.left.holds).toBe(uid);
    }
    step(900);
    expect(src.kinds()).toEqual({left:"controller",right:"controller"});
    expect(limits.arm).toBeLessThanOrEqual(.56);
    expect(limits.speed).toBeLessThanOrEqual(2.2);
    expect(limits.lean).toBeLessThanOrEqual(.45);
    expect(flow.length).toBeGreaterThan(0);
    expect(w.things.list.find(t=>t.id==="glass.You")!.where).toBe("table");
    const sounds=w.sound.events.filter(e=>e.id==="liquid.poured").map(e=>[e.tick,e.source]);
    const hit=contacts[0];
    const away=mode==="away";
    expect(events("hands.drink.vince").map(e=>e.raisedTick)).toEqual(away?[]:[hit]);
    expect(sounds).toEqual(away?[]:[[hit,"Vince"]]);
    if (away) {
      expect(contacts).toEqual([]);
      expect(glass.data.wetL).toBeGreaterThan(0);
      expect(w.shop.temper.Vince).toBe(2);
    } else expect(contacts.length).toBeGreaterThan(0);
    if(mode==="continuous") {
      expect(taken).toEqual([[expect.any(Number),uid]]);
      expect(w.shop.kept).toMatchObject([{id:uid,away:true}]);
      expect(glass.where).toBe("away");
      expect(events("temper.vince.3").map(e=>e.answerTo?.tick)).toEqual([hit]);
      expect([release,dodge]).toEqual([-1,-1]);
    } else {
      expect(taken).toEqual([]);
      expect(events("temper.vince.3")).toEqual([]);
      expect(w.hands.left.holds).toBe(uid);
      if (away) expect(dodge).toBe(-1);
      else {
        expect(release).toBeGreaterThan(hit);
        expect(retake).toBeGreaterThan(release);
        expect(dodge).toBeGreaterThan(retake);
      }
    }
  } finally { console.log(report()); }
},120_000);
