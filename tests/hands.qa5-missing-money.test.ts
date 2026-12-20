// kit/09 #5, B9: the player's unpaid ante. No presses for poker moves,
// injected contacts, synthetic lines or changes to the table.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf } from "../src/hands/sleeve";
import { REACH } from "../src/hands/reach";
import { scriptFor } from "../src/hands/player-script";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { LINE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const seats = ["You","Vince","Sal","Donnie"] as const;
const home: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM/2+.3];
for (const mode of ["mouse","scripted"] as const)
  it.each(["Vince","Donnie","Sal","pot"] as const)("%s by "+mode, target => {
    const n = startNight({ preset:"night.later", seed:2, mode:"live", byHands:true, autoplay:false });
    const {engine} = n, w = engine.world, v = gameViews["room.v1"];
    const m = mouseHands(config,tablePort,{ aspect:16/9, fovDegrees:eyesFovDegrees(config,16/9), ahead:sub(v.aim,v.from) });
    const h = scriptedHands(config,tablePort,engine.ctx.random);
    n.setSource(mode==="mouse"?m:h);
    while(w.tick<1800 && w.game.pending?.actor!=="You")engine.step(1);
    engine.step(120);
    expect(w.game.pending).toEqual({actor:"You",what:"ante"});
    const side = target==="Vince" || target==="Sal"?"left":"right";
    const cash = () => [...seats.map(s=>worthOf(moneyOf(w.things,s))),worthOf(potOf(w.things))];
    const ledger = () => [...seats.map(s=>w.game.view!.seats[s].stacks),w.game.view!.potStacks];
    const before = [w.game.stepNumber,...ledger()];
    expect(cash()).toEqual(ledger());
    const pool = target==="pot"?potOf(w.things):moneyOf(w.things,target);
    const stacks = pool.filter(t=>t.kind==="stack"&&t.where==="table"&&!t.data.path)
      .sort((a,b)=>b.p[1]-a.p[1] || dist(a.p,shoulderOf(side))-dist(b.p,shoulderOf(side)));
    const item = stacks[0];
    if(!item)throw Error("empty "+target+" "+JSON.stringify(pool.map(t=>[t.id,t.where,t.data.spot])));
    const start: Vec3 = [...item.p];
    let arm = 0, peak = 0, held = 0, moved = 0, saw = false;
    let ante = false, paid = 0, wasHeld = false, returned = false, out = false;
    const trace: unknown[] = [];
    const record = (reason:string,tick=w.tick) => trace.push([reason,tick,item.p.map(x=>Number(x.toFixed(5))),item.owner,item.data.spot,item.where,item.heldBy,ledger()]);
    const show = (tick:number) => {
      const heldNow = item.heldBy!==null;
      if(heldNow!==wasHeld)record(heldNow?"gripped":"released",tick);
      wasHeld=heldNow;
      const radius = Math.hypot(item.p[0],item.p[2]);
      if(!out && radius>LINE.potDiscRadius){out=true;record("out",tick);}
      if(out && !returned && radius<=LINE.potDiscRadius){returned=true;record("returned",tick);}
      for(const e of w.game.happenings)if(e.kind==="ante_paid"&&e.seat==="You"){
        paid+=e.stacks;
        record("paid",tick);
      }
    };
    const facts:string[]=[], lines:string[]=[], rows:string[]=[];
    function step(ticks:number) {
      for(let i=0;i<ticks;i++) {
        const tick = w.tick;
        engine.step(1);
        if(target==="pot")show(tick);
        if(ante)continue;
        if(w.game.stepNumber!==before[0] || ledger().some((v,i)=>v!==before[i+1]) ||
          cash().some((v,i)=>v!==before[i+1]) || item.owner!==(target==="pot"?null:target))
          throw Error("Wager or owner changed at "+tick);
        const lean = sub(w.hands.head.p,home);
        arm=Math.max(arm,dist(w.hands[side].wrist.p,add(shoulderOf(side),lean)));
        peak=Math.max(peak,dist(home,w.hands.head.p));
        moved=Math.max(moved,dist(item.p,start));
        if(w.hands[side].holds){
          if(w.hands[side].holds!==item.id)throw Error("wrong grip "+tick);
          held++;
        }
        if(w.hands[side].pinch>.7)saw=true;
        for(const e of w.things.happened)if(e.what==="grabbed"||e.cue==="pot.take"||e.id===item.id)
          rows.push([tick,e.what,e.id,e.on,e.cue].join(" "));
        for(const e of w.game.happenings)if(e.kind==="thing_done")
          facts.push([e.happenedTick,e.tick,e.name].join(" "));
        for(const l of w.talk.started)if(l.lineId.startsWith("B9.")){
          lines.push([l.setOffTick,tick,l.speaker,l.lineId].join(" "));
          expect(l.notLoaded).not.toBe(true);
          expect(w.sound.events.filter(s=>s.kind==="line"&&s.action==="play"&&!s.silent&&s.tick===tick&&s.id===l.lineId)).toHaveLength(1);
        }
      }
    }
    const key=(code:string,down:boolean)=>m.push(w.tick,{type:"key",code,down});
    let x=0,y=-.2;
    function point(p:Vec3){
      const [u,v]=m.screenOf(p)!,a=x,b=y;
      if(Math.max(Math.abs(u),Math.abs(v))>1)throw Error("outside "+target+" "+u+" "+v);
      for(let j=1;j<=24;j++){
        x=a+(u-a)*j/24;y=b+(v-b)*j/24;
        m.push(w.tick,{type:"move",x,y});step(1);
      }
      step(10);
    }
    if(mode==="mouse"){
      if(side!==m.active()){key("Tab",true);step(1);key("Tab",false);step(20);}
      point(item.p);key("KeyE",true);step(60);point(item.p);
      m.push(w.tick,{type:"down"});step(90);
      if(target==="pot"){key("KeyE",false);step(65);point([.1,.74,.3]);}
      m.push(w.tick,{type:"up"});key("KeyE",false);
    } else {
      h.add([{do:"take",hand:side,thing:item.id}]);
      step(160);
      if(h.holding(side))h.add([{do:"put",hand:side,at:[.1,.3]}]);
      h.add([{do:"rest",hand:side}]);
    }
    step(400);
    console.log(JSON.stringify({target,mode,reach:REACH.on,id:item.id,start,end:item.p,arm,peak,held,moved,saw,rows:rows.slice(0,7),facts,lines,
      before,after:[w.game.stepNumber,...ledger()],cash:cash(),owner:item.owner,spot:item.data.spot,skipped:h.skipped}));
    expect(w.game.pending).toEqual({actor:"You",what:"ante"});
    expect([w.game.stepNumber,...ledger()]).toEqual(before);
    expect(cash()).toEqual(ledger());
    expect([w.hands.left.holds,w.hands.right.holds]).toEqual([null,null]);
    expect(lines).toHaveLength(1);
    expect(h.skipped).toEqual([]);
    const line = { Vince:"B9.07", Donnie:"B9.11", Sal:"B9.09", pot:"B9.01" }[target];
    const cause = Number(rows[0].split(" ")[0]);
    const name = target==="pot"?"money.take.pot":"hands.grab.money."+target.toLowerCase();
    const event = cause+(target==="pot"?0:1);
    expect(facts.filter(f=>/money.take.pot|hands.grab.money/.test(f))).toEqual([cause+" "+event+" "+name]);
    expect(lines).toEqual([[cause,event,target==="pot"?"Sal":target,line].join(" ")]);
    if(target!=="pot"){
      expect(rows).toEqual([cause+" grabbed "+item.id+" "+target+" "]);
      expect(held).toBe(0);
      expect(saw).toBe(true);
      expect([item.owner,item.where,item.data.spot]).toEqual([target,"table","pile"]);
      return;
    }
    expect(rows).toEqual([cause+" activity "+item.id+" pot pot.take"]);
    expect(held).toBeGreaterThan(0);
    expect(out).toBe(true);
    record("before ante");
    ante=true;
    if(mode==="mouse"){
      point(tablePort.shape(w,"stack.You.14")!.p);
      m.push(w.tick,{type:"down"});step(90);
      point([-.04,.74,.09]);m.push(w.tick,{type:"up"});
    }else{
      h.add(scriptFor(config,tablePort,w,{do:"push_stacks",stacks:1},false)!);
    }
    for(let i=0;i<3000;i++){
      step(1);
      if(w.game.pending?.actor==="You" && w.game.pending.what==="turn")break;
    }
    record("next prompt");
    console.log("RECOVERY",mode,JSON.stringify({trace,returned,paid,pending:w.game.pending,cash:cash()}));
    expect(paid).toBe(1);
    expect(w.game.pending).toEqual({actor:"You",what:"turn"});
    expect(cash()).toEqual(ledger());
    expect(ledger()[0]).toBe(before[1]-1);
    expect(item.owner).toBeNull();
    expect(item.data.spot).toBe("pot");
    // kit/02: "The man takes it back." Accounting alone is not recovery.
    expect(returned).toBe(true);
    expect(Math.hypot(item.p[0],item.p[2])).toBeLessThanOrEqual(LINE.potDiscRadius);
  },60000);
