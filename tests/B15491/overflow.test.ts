// B15491. B15347's two-controller approach, with an extra fresh tilt over a
// full glass. Overflow is ground contact, not a hit on a nearby man's face.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../../src/core/world";
import { gripFor } from "../../src/hands/grips";
import { add, cross, dist, len, lerp3, norm, qAxis, qMul, qSlerp, rot, sub } from "../../src/hands/math";
import { closedFor, graspPose, restPose, type HandPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { tablePort } from "../../src/hands/table-port";
import { groundAt } from "../../src/scenes/table/things";
import { litresOf, mouthPointOf, rimOf } from "../../src/scenes/table/pour";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";

beforeAll(async () => { await readTheList(); });

it("overflows a full glass beside Donnie without using up the same grip's direct pour", () => {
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
  let phase: "fill" | "top" | "direct" = "fill";
  const overflow:number[] = [], direct:number[] = [], invalid:number[] = [], premature:number[] = [];
  const samples:unknown[] = [], cues:string[] = [];
  const step = (count=1) => {
    for (let i=0;i<count;i++) {
      const tick = w.tick;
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
      if (phase !== "direct" && (w.shop.marks.Donnie.wetUntil !== null || w.shop.temper.Donnie !== 0)) premature.push(tick);
      const d = bottle.data;
      const rows = w.things.happened.filter(h => h.id === bottle.id);
      const spill = rows.some(h => h.what === "spill" && h.speed > 0);
      for (const row of rows) if (row.what === "activity") cues.push(row.cue ?? "unnamed");
      if (d.pourTick !== tick) continue;
      const head = w.men.Donnie.headDrawn!.p;
      const center = w.hands.more.right.thing?.p ?? bottle.p;
      const distance = dist(center, head);
      const inGlass = d.pourInTick === tick && d.pourTo === glass.id;
      const mouth = mouthPointOf(bottle);
      if (phase === "direct") {
        if (inGlass || dist(mouth, head) >= distance) invalid.push(tick);
        if (!direct.length) samples.push({phase,tick,head,center,mouth,distance,spill});
        direct.push(tick);
        continue;
      }
      if (!inGlass) invalid.push(tick);
      if (phase !== "top") continue;
      const [x,,z] = glass.p;
      const ground = groundAt(x,z);
      if (Number(glass.data.fill) < .999999 || d.wetTick !== tick || !(Number(d.wetL) > 0) ||
          d.wetOn !== ground.name || d.wetY !== ground.y || d.wetX !== x || d.wetZ !== z) invalid.push(tick);
      if (spill && inGlass && d.wetTick === tick && distance <= .4) {
        if (!overflow.length) samples.push({phase,tick,head,center,mouth,distance,glass:[...glass.p],ground,wetL:d.wetL});
        overflow.push(tick);
      }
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
    const volume=(t:Thing)=>Number(t.data.fill)*litresOf(t.kind)+Number(t.data.neck??0);
    const stock=volume(bottle), own=volume(glass);
    take("right",bottle);
    go("right",{...hands.right,p:[.55,1.16,.45]},35,[.13,0,-.225]);
    take("left",glass);
    locked=grip();
    const leanIn:Vec3=[.302,.03,-.32];
    const offset=sub(hands.left.p,glass.p);
    go("left",{...hands.left,p:add([.482,1.022,.2],offset)},38,leanIn);
    step(12);
    const upright=hands.right, lip=sub(mouthPointOf(bottle),upright.p);
    const tilt=(a:number)=>{
      const delta=qAxis([0,0,1],a*Math.PI*.56);
      const at=add(rimOf(glass),[0,.425-a*.27,0]);
      return {...upright,q:qMul(delta,upright.q),p:sub(at,rot(delta,lip))};
    };
    go("right",tilt(0),42);
    const tip = (ticks:number) => {
      for(let i=1;i<=48;i++) go("right",tilt(i/48),1);
      step(ticks);
      for(let i=47;i>=0;i--) go("right",tilt(i/48),1);
      step(96);
    };
    tip(142);
    const full = volume(glass), rest = volume(bottle);
    const firstLoss = stock - rest;
    const firstWet = Number(bottle.data.wetL ?? 0);
    phase = "top";
    tip(18);
    const topLoss = rest - volume(bottle), topWet = Number(bottle.data.wetL ?? 0);
    const afterTop = volume(glass);
    const before = { shots:shots(), contacts:contacts(), wet:w.shop.marks.Donnie.wetUntil, anger:w.shop.temper.Donnie };
    phase = "direct";
    // Now rotate towards Donnie, not over the glass. Leave the previous pourTo intact.
    const dir:Vec3=norm([.72,0,-.69]), center:Vec3=[.602,1.29,.23];
    const wrist=sub(hands.right.p,bottle.p);
    for(let i=1;i<=52;i++){
      const delta=qAxis(cross([0,1,0],dir),i/52*1.67);
      const at=lerp3([.482,1.35,.20],center,i/52);
      go("right",{...upright,q:qMul(delta,upright.q),p:add(at,rot(delta,wrist))},1);
    }
    step(24);
    expect(limits.arm).toBeLessThanOrEqual(.56);
    expect(limits.speed).toBeLessThanOrEqual(2.2);
    expect(limits.lean).toBeLessThanOrEqual(.45);
    expect(src.kinds()).toEqual({left:"controller",right:"controller"});
    console.log("B15491 overflow", JSON.stringify({firstLoss,firstWet,full,topLoss,topWet,afterTop,before}));
    expect(full).toBeCloseTo(litresOf(glass.kind), 8);
    expect(firstLoss).toBeCloseTo(full - own + firstWet, 8);
    expect(afterTop).toBeCloseTo(full, 8);
    expect(topLoss).toBeGreaterThan(.005);
    expect(topWet).toBeCloseTo(topLoss, 8);
    expect(cues).toEqual(["bottle.pickup","pour.own","pour.overfill","pour.overfill"]);
    expect(overflow.length, "fresh spill into full glass within 400 mm of Donnie").toBeGreaterThan(0);
    expect(invalid).toEqual([]);
    expect(direct.length).toBeGreaterThan(0);
    expect(before).toEqual({ shots:[], contacts:[], wet:null, anger:0 });
    expect(premature).toEqual([]);
    expect(contacts()).toEqual([direct[0]]);
    expect(shots()).toEqual([["hands.drink.donnie", direct[0]]]);
    expect(w.shop.marks.Donnie.wetUntil).toBeGreaterThan(w.tick);
    expect(w.shop.temper.Donnie).toBe(1);
  } finally {
    console.log("B15491 controller", JSON.stringify({limits,cues,samples,overflow,invalid:invalid.slice(0,8),
      premature:premature[0],direct:direct[0],contacts:contacts(),shots:shots(),turn,locked,tick:w.tick}));
  }
},60000);
