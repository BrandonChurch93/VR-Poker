import assert from "node:assert/strict";
import { it } from "vitest";
import { Euler, Quaternion } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Inputs, type Pose } from "../../src/core/world";
import { bringBackStrays } from "../../src/scenes/table/queries";
import { makeThing } from "../../src/scenes/table/things";

const gaze = (yaw: number, pitch: number): Pose => ({
  p: [0,1.2,.9], q: new Quaternion().setFromEuler(new Euler(pitch,yaw,0,"YXZ")).toArray(),
});
const clear = gaze(-.53,-.011);
const home = gaze(.4,-.6);
const floor = gaze(-2.7,-.95);
it("the current and last submitted desktop must independently exclude both locations", () => {
  const w = emptyWorld(config, 552, "live");
  const t = makeThing(w.things,"stack",[.53,.003,1.675],{where:"floor",owner:"You",data:{spot:"pile",pile:0}});
  w.tick=75;
  const check = (label:string, edit:(i:Inputs)=>void, allowed=false) => {
    const sample:Inputs = {
      ...stillInputs(w.tick,config),head:structuredClone(clear),desktopFovXDegrees:105,desktopFovYDegrees:70,
      desktopView:{tick:w.tick,previous:{head:structuredClone(clear),fovXDegrees:96,fovYDegrees:70}},
    };
    edit(sample);
    w.hands.head=structuredClone(sample.head);
    if(label==="hands still old") w.hands.head=home;
    w.things.happened=[];
    const ids=bringBackStrays(w.things,w.tick,clockNumbers(),"floor",w.men.Vince,{world:w,inputs:sample});
    console.log(label,w.tick++,ids,t.where);
    assert.deepEqual(ids,allowed?[t.id]:[],label);
    assert.equal(t.where,allowed?"table":"floor");
    assert.deepEqual(w.things.happened.map(e=>e.what),allowed?["landed"]:[]);
  };
  check("previous saw support",i=>i.desktopView!.previous.head=home);
  check("previous saw floor",i=>i.desktopView!.previous.head=floor);
  check("current saw support",i=>i.head=home);
  check("current saw floor",i=>i.head=floor);
  check("first frame",i=>i.desktopView=null);
  check("mixed",i=>i.stereoView=null);
  check("break",i=>i.xrHandoverAt=w.tick);
  check("old",i=>i.desktopView!.tick--);
  check("hands still old",()=>{});
  check("no aspect",i=>delete i.desktopFovXDegrees);
  check("bad head",i=>i.desktopView!.previous.head.q[3]=NaN);
  check("bad aspect",i=>i.desktopView!.previous.fovXDegrees=Infinity);
  check("bad field",i=>i.desktopView!.previous.fovYDegrees=0);
  check("wider prior projection",i=>{
    i.desktopView!.previous.fovYDegrees=130;
    i.desktopView!.previous.fovXDegrees=153;
  });
  check("safe pair",()=>{},true);
});

it("a serialized input without desktop history keeps the older head and projection checks",()=>{
  const w=emptyWorld(config,553,"live");
  const t=makeThing(w.things,"stack",[-.45,.003,1.68],{owner:"You",where:"floor",data:{spot:"pile",pile:1}});
  const replay=(head:Pose,observed:Pose,vertical?:number)=>{
    const wire=JSON.stringify({...stillInputs(w.tick,config),head,desktopFovYDegrees:vertical});
    const inputs:Inputs=JSON.parse(wire);
    assert(!("desktopView" in inputs || "desktopFovXDegrees" in inputs || "stereoView" in inputs));
    w.hands.head=observed;
    const result=bringBackStrays(w.things,w.tick,clockNumbers(),"floor",w.men.Vince,{world:w,inputs});
    console.log("legacy",w.tick++,vertical,result,t.where);
    return result;
  };
  assert.deepEqual(replay(home,home,70),[]);
  assert.deepEqual(replay(clear,home,70),[]);
  assert.deepEqual(replay(clear,clear),[]);
  assert.deepEqual(replay(clear,clear,70),[t.id]);
  assert.equal(t.where,"table");
});
