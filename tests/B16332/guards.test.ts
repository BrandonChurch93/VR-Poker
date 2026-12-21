import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { newNoiseMemory, noisesHeard } from "../../src/shop/hears";
import { CAMERA_RECHARGE_SECONDS, createShopEngine, secondsToTicks } from "../../src/shop";

// Constructed boundaries only. print.test.ts exercises the real held sheet.
const wave = (i:number) => .065*Math.sin(i*2*Math.PI/14);
function room() {
  const w = emptyWorld(config,37,"live","night.later");
  const mem = newNoiseMemory();
  const make = (id:string) => makeThing(w.things,"print",[0,1,.4],{id,owner:"You",where:"hand",data:{made:id}});
  const first = make("made.2");
  function hold(i:number, side:HandSide="right", t=first, p:Vec3=[wave(i),1,.4], grab=0) {
    t.p = p;
    t.heldBy = side;
    t.where = "hand";
    const h = w.hands[side], m = w.hands.more[side];
    Object.assign(h,{tracked:true,holds:t.id,grip:"pinch",gripBlend:1});
    Object.assign(m,{thing:{p,q:t.q},thingInHand:h.wrist,grabbedAt:grab,recoveryStep:false,recovering:false,awaitingOpen:false});
  }
  const hear = (tick:number) => noisesHeard(w,tick,60,mem);
  return {w,first,make,hold,hear};
}

it("no print at a scripted snap, a blocked shutter, or a second exposure", () => {
  const shop = createShopEngine();
  const snap = () => shop.useItem({item:"camera",kind:"snap",centerMan:"Vince"});
  for (let i=0; i<2; i++) {
    const r = snap();
    expect(r.effect.sounds.map(s => s.id)).toEqual(["camera.shot","camera.charge"]);
    expect(r.resolutions[0].event).toBe("use.camera.shot.vince");
    expect(snap().effect.sounds).toEqual([]);
    shop.advanceTicks(secondsToTicks(CAMERA_RECHARGE_SECONDS));
  }
});

it("one sustained bout per print, simultaneous independent hands and exact identities", () => {
  const {hold,hear,make} = room();
  const other = make("made.15");
  const heard = [];
  for (let i=0; i<180; i++) {
    hold(i);
    hold(i,"left",other,[-.2,1,wave(i)+.4]);
    heard.push(...hear(i));
  }
  expect(heard).toEqual([
    {id:"camera.print",source:"thing:made.2",thing:"made.2"},
    {id:"camera.print",source:"thing:made.15",thing:"made.15"},
  ]);
});

it("release cannot bypass the full piece, but a later new gesture can play again", () => {
  const {hold,hear,first} = room();
  const ticks:number[] = [];
  for (let i=0; i<135; i++) {
    hold(i<26 ? i : i<55 ? i-27 : i<92 ? 0 : i-92,"right",first,undefined,i<27 ? 0 : 27);
    if (i===26) first.heldBy=null;
    if (hear(i).length) ticks.push(i);
  }
  expect(ticks).toHaveLength(2);
  expect(ticks[0]).toBeLessThan(26);
  expect(ticks[1]).toBeGreaterThan(92);
});

it.each(["still","slow","jitter","turning","one sweep","two turns","teleport","air","landed","eject","stale","path","grip","lost","wrong id","not made","unseated","owner"])("no sound: %s", (mode) => {
  const {w,first:t,hold,hear} = room();
  for (let i=0; i<90; i++) {
    const p:Vec3 = [wave(i),1,.4];
    if (mode==="still") p[0]=0;
    if (mode==="slow") p[0]=.07*Math.sin(i*Math.PI/30);
    if (mode==="jitter") p[0]=i%2 ? .011 : -.011;
    if (mode==="turning") p[2]+=.065*Math.cos(i*2*Math.PI/14);
    if (mode==="one sweep") p[0]=Math.min(i,20)*.021;
    if (mode==="two turns") p[0]=wave(Math.min(i,16));
    if (mode==="teleport") p[0]=i%2 ? .19 : -.19;
    hold(i,"right",t,p);
    switch(mode) {
      case "air": t.where="air"; break;
      case "landed":
        t.heldBy=null; t.where="table";
        w.things.happened=[{what:"landed",id:t.id,at:t.p,speed:3,on:"felt"}]; break;
      case "eject": Object.assign(w.shop,{printOut:[{id:t.id,from:"bought.1",since:0,outTick:100}]}); break;
      case "stale": w.shop.gone=[t.id]; break;
      case "path": t.data.path=true; break;
      case "grip": w.hands.right.grip=null; break;
      case "lost": w.hands.right.tracked=false; break;
      case "wrong id": w.hands.right.holds="made.10"; break;
      case "not made": t.data.made="made.15"; break;
      case "unseated": w.hands.right.gripBlend=.5; break;
      case "owner": t.owner="Sal"; break;
    }
    expect(hear(i)).toEqual([]);
  }
});

it.each(["switch","new grab","gap","release","untracked","recovering","recoveryStep","awaitingOpen","missing pose","wrong pose","missing grip","gone","jump","NaN","infinite","sparse"])("cannot splice partial gestures across %s", (mode) => {
  const {w,hold,first:t,hear} = room();
  for (let i=0; i<=24; i++) {
    const switched = mode==="switch" && i>=12;
    if (switched) w.hands.right.holds=null;
    hold(i,switched?"left":"right",t,undefined,mode==="new grab" && i>=12 ? 12 : 0);
    if (i===12) {
      const m = w.hands.more.right;
      switch(mode) {
        case "gap": continue;
        case "release": t.heldBy=null; break;
        case "untracked": w.hands.right.tracked=false; break;
        case "recovering": m.recovering=true; break;
        case "recoveryStep": m.recoveryStep=true; break;
        case "awaitingOpen": m.awaitingOpen=true; break;
        case "missing pose": m.thing=null; break;
        case "wrong pose": m.thing={p:[1,1,1],q:t.q}; break;
        case "missing grip": m.thingInHand=null; break;
        case "gone": t.where="away"; break;
        case "jump": t.p[0]+=.4; break;
        case "NaN": t.p[0]=NaN; break;
        case "infinite": t.p[1]=Infinity; break;
        case "sparse": delete (t.p as number[])[2]; break;
      }
    }
    expect(hear(i)).toEqual([]);
  }
});
