import { expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { add, lerp3, qSlerp, rot, sub } from "../../src/hands/math";
import { graspPose, restPose } from "../../src/hands/poses";
import { controllerHands, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// Follow the physical route of hands.camera-lens but also buy through fingertip
// contact. No named shop press, print placement, injected grip or world write.
it("the shutter and recharge are not the sound of shaking the sheet", async () => {
  await readTheList();
  const n = startNight({ seed:37, preset:"night.later", mode:"live", byHands:true, autoplay:false });
  const e = n.engine, w = e.world, room = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect:16/9, fovDegrees:eyesFovDegrees(config,16/9), ahead:sub(room.aim,room.from) });
  n.setSource(mouse);
  const camera = () => w.things.list.find(t => t.kind === "camera");
  const paper = () => w.things.list.find(t => t.kind === "print");
  const sounds = () => w.sound.events.filter(s => s.id.startsWith("camera."));
  const frames = new Map<number,Vec3>();
  const taps: string[] = [];
  let flash = -1;
  const log = (label:string) => {
    const t = paper(), h = w.hands.right, m = w.hands.more.right;
    console.log(label, JSON.stringify({ tick:w.tick-1, flash, camera:camera()?.p, paper:t && [t.id,t.where,t.p,t.heldBy,t.data.made],
      grip:[h.holds,h.grip,h.gripBlend,h.pinch,m.grabbedAt,m.thing?.p], history:w.things.handWas.right.holds,
      prints:w.shop.prints, taps, sounds:sounds(), response:n.set.shop.dispatchedEvents().map(r => r.event) }));
  };
  function step(ticks:number) {
    for (let i=0; i<ticks; i++) {
      const tick = w.tick;
      e.step(1);
      if (w.hands.autoplay || e.lastInputs!.presses.length) throw Error("not physical");
      for (const p of n.set.shop.cardTouch().presses) if (!p.startsWith("shop.hover")) taps.push(p);
      const t = paper();
      if (t?.heldBy === "right") frames.set(tick,[...t.p]);
      if (flash < 0 && w.shop.prints.length) { flash=tick; log("flash"); }
    }
  }
  function wait(ok:()=>boolean, cap=4500) {
    while (!ok() && cap-- > 0) step(1);
    if (!ok()) log("timeout");
    expect(ok()).toBe(true);
  }
  const key = (code:string,down:boolean) => mouse.push(w.tick,{type:"key",code,down});
  const button = (type:"up"|"down") => mouse.push(w.tick,{type});
  const aim = (p:Vec3,ticks:number) => {
    const xy = mouse.screenOf(p);
    if (!xy || xy.some(c => Math.abs(c)>1)) throw Error(JSON.stringify({p,xy}));
    mouse.push(w.tick,{type:"move",x:xy[0],y:xy[1]}); step(ticks);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  step(120);
  const tab = "shop.category:Fun and games";
  for (const press of [tab,tab,"shop.tile:camera","shop.buy"]) {
    const [x,y,u,v] = getHouseCardLayout(cardStateOfWorld(w)).regions.find(r => r.press === press)!.uv;
    aim(cardPointOfUv(cardPoseOfWorld(w)!, (x+u)/2,(y+v)/2),40);
    button("down"); step(8); button("up"); step(120);
  }
  log("order");
  expect(taps).toEqual(["shop.card.pick",tab,"shop.tile:camera","shop.buy"]);
  wait(() => !!camera()?.asleep && camera()?.where === "table" && w.shop.bought.length === 1);
  step(120);
  const cam = camera()!;
  aim(cam.p,32); key("KeyE",true); step(65); aim(cam.p,26);
  button("down"); step(110); key("KeyE",false); step(95);
  log("camera grip");
  expect(w.hands.right.holds).toBe(cam.id);
  aim(w.men.Sal.headDrawn!.p,95);
  key("KeyT",true); step(3); key("KeyT",false); step(15);
  aim([-.18,config.seat.tableHeightM,.29],32);
  button("up"); step(10);
  wait(() => !!paper()?.asleep && paper()?.where === "table" && !w.hands.right.holds,360);
  log("landed");
  const sheet = paper()!;
  expect(w.shop.prints).toMatchObject([{subject:"Sal"}]);
  const initial = stillInputs(w.tick,config);
  let wrist = w.hands.right.wrist, trigger = 0;
  const grip = ({p,q}:Pose) => ({p:sub(p,rot(q,GRIP_TO_WRIST)),q});
  n.setSource(controllerHands(() => ({ head:initial.head,
    left:{grip:grip(restPose("left",config)),squeeze:0,trigger:0},
    right:{grip:grip(wrist),squeeze:0,trigger} }),initial));
  const go = (to:Pose,count:number) => {
    const start = wrist;
    for (let i=1; i<=count; i++) {
      wrist={ p:lerp3(start.p,to.p,i/count), q:qSlerp(start.q,to.q,i/count) };
      step(1);
    }
  };
  const pick = graspPose("right",config,tablePort.shape(w,sheet.id)!);
  go({p:add(pick.p,[0,.10,0]),q:pick.q},20); go(pick,14);
  trigger=1; step(25);
  log("paper grip");
  expect(w.hands.right.holds).toBe(sheet.id);
  const center:Pose={p:[.16,1.03,.52],q:pick.q};
  go(center,20); step(4); log("lift");
  const shake = (ticks:number) => {
    const start = w.tick;
    for (let i=1; i<=ticks; i++) {
      wrist={p:add(center.p,[.065*Math.sin(i*2*Math.PI/14),0,0]),q:center.q};
      step(1);
      if (e.lastInputs!.hands.right.holds !== undefined || sheet.heldBy !== "right" || !w.hands.right.tracked)
        throw Error("lost live grip at "+w.tick);
    }
    log("shake");
    console.log("travel", JSON.stringify({ start, x:[...frames].filter(([k]) => k>=start).map(([,p]) => Math.round(p[0]*1000)) }));
    return start;
  };
  const first = shake(56); step(85);
  const second = shake(42); step(30);
  trigger=0; step(160); log("dropped");
  expect(sheet.heldBy).toBeNull();
  expect(w.shop.prints).toHaveLength(1);
  expect(n.set.shop.dispatchedEvents().filter(r => r.event.startsWith("use.camera.")).map(r => r.event)).toEqual(["use.camera.shot.sal"]);
  const rows = sounds();
  expect.soft(rows.filter(r => r.tick === flash).map(r => r.id)).toEqual(["camera.shot","camera.charge"]);
  const flaps = rows.filter(r => r.id === "camera.print");
  expect(flaps.map(r => r.source)).toEqual(["thing:"+sheet.id,"thing:"+sheet.id]);
  for (const [i,start] of [first,second].entries()) {
    const f = flaps[i];
    expect(f.tick).toBeGreaterThan(start+8);
    expect(f.tick).toBeLessThan(start+42);
    expect(f.at).toEqual(frames.get(f.tick));
    expect(f.action).toBe("play");
    expect(f.loop).toBe(false);
    expect([0,1]).toContain(f.take);
  }
  expect(flaps[0].take).not.toBe(flaps[1].take);
},120000);
