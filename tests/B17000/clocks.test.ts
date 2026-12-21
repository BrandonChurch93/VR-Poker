import { readFileSync } from "node:fs";
import { beforeEach, afterEach, describe, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { faceActsAt, forgetActFiles, giveActFile } from "../../src/faces/acts";
import { bodyActAt, bodyActClock } from "../../src/faces/body-act";
import { gestureOwners, gesturesAtTick } from "../../src/faces/gesture-cue";
import { readPerformance } from "../../src/faces/performance";
import type { FaceWorld } from "../../src/faces/types";
import { TELL_WORD } from "../../src/scenes/vince/built/played";
import { allowedGestures } from "../../src/sound/gesture-approval";
import { liveGestures } from "../../src/sound/wordless";

// Independent snapshots, not the evidence of actual occurrence (night.log).
// Never pass an acceptance, a synthetic recording or a new scripted event.
const rows=["F1.15","F1.17","F1.21","F1.28","F1.30"];
const read=(p:string)=>JSON.parse(readFileSync(p,"utf8"));
const start=200;
function action(what:string, span:number, variant=0) {
  const w=emptyWorld(config,1987);
  Object.assign(w.men[what==="shuffle"?"Sal":"Vince"],{action:what,actionSince:start,actionUntil:start+span,variant});
  return w;
}
function speech(w: FaceWorld, t:number, man:string): FaceWorld {
  return {...w,sound:{events:[{tick:t,source:man+".mouth",kind:"line",action:"play"}]}};
}

describe("B17000 existing clocks; no activation",()=>{
  beforeEach(()=>{
    forgetActFiles();
    for(const id of rows) giveActFile(readPerformance(read("public/faces/"+id+".json"),m=>{throw Error(m);})!);
  });
  afterEach(()=>forgetActFiles());
  it("no approved gesture reader or load request for the supplied manifest",()=>{
    const list=read("public/audio/manifest.json");
    expect(allowedGestures(list)).toEqual([]);
    expect(liveGestures(list,config,()=>{throw Error("unexpected request");})).toBeUndefined();
    for(const id of rows) expect(list.items[id]).toBeUndefined();
  });
  it("F1.17 belongs only to Vince's current pleased lean and is not a private gesture",()=>{
    const w=action("lean back",96), v=w.men.Vince;
    const on=(age:number)=>faceActsAt(w,"Vince",start+age,config).map(a=>a.id);
    expect(gestureOwners.has("F1.17")).toBe(false);
    Object.assign(v,{args:["pleased"]});
    expect([-1,0,71,72].map(on)).toEqual([[],["F1.17"],["F1.17"],[]]);
    Object.assign(v,{args:["quiet"]});
    expect(on(14)).toEqual([]);
    Object.assign(v,{args:["pleased"],action:"fold"});
    expect(on(14)).toEqual([]);
  });
  it("F1.21 is the shown losing hand, not the winner's strength or a private holding",()=>{
    const w=emptyWorld(config,2);
    function badBeat(kind="two_pair",seat="You",winners=["Donnie"],what="push_pot",endedBy="showdown",stage="pot"):FaceWorld {
      const shown=[{seat:"Donnie",handKind:"straight_flush"},{seat,handKind:kind}];
      return {...w,game:{waitingSince:start,pending:{actor:"Sal",what},view:{stage,showdown:{shown,winners,endedBy}}}};
    }
    const on=(v:FaceWorld,t=1)=>faceActsAt(v,"Vince",start+t,config).some(a=>a.id==="F1.21");
    expect([0,1,72,73].map(t=>on(badBeat(),t))).toEqual([false,true,true,false]);
    for(const v of [badBeat("pair"),badBeat("flush","Vince"),badBeat("two_pair","You",["Donnie","Vince"]),
      badBeat("flush","You",["Donnie","You"]),badBeat(undefined,undefined,undefined,"name_pot"),
      badBeat(undefined,undefined,undefined,undefined,"fold"),badBeat(undefined,undefined,undefined,undefined,undefined,"showdown")])
      expect(on(v)).toBe(false);
    const free=badBeat();
    expect(gesturesAtTick(free,"Vince",config,start+1).map(a=>a.id)).toContain("F1.21");
    const prior=speech(free,start,"Sal");
    expect(on(prior)).toBe(true);
    expect(gesturesAtTick(prior,"Vince",config,start+1)).toEqual([]);
  });
  it("F1.28 after settling, never on a stopped or recently stopped toothpick, busy hand or hit",()=>{
    const w=action("idle",16);
    const at=(v:FaceWorld,age=48)=>bodyActClock(v,"Vince",start+age,config)?.id ?? null;
    expect([32,33,103,104,180].map(t=>at(w,t))).toEqual([null,"F1.28","F1.28",null,null]);
    for(const patch of [{tells:[TELL_WORD]},{tellSince:{[TELL_WORD]:start}},
      {tellUntil:{[TELL_WORD]:{since:start,until:start+33}}},{lineId:"active"},{faceLineId:"active"},
      {gesture:{}},{counter:{}},{catchMotion:{}},{carried:["held"]},{startledAt:start+40},{lineUntil:start+34}]) {
      const copy=action("idle",16);
      Object.assign(copy.men.Vince,patch);
      expect(at(copy),JSON.stringify(patch)).toBeNull();
    }
    expect(at(speech(w,start+40,"Vince"))).toBeNull();
  });
  for(const variant of [0,1,2]) it("F1.30 lowering, not lift or glass return, variant "+(variant+1),()=>{
    const w=action("sip",256,variant);
    const at=(age:number)=>bodyActClock(w,"Vince",start+age,config);
    expect(at(111)).toBeNull();
    expect(at(112)).toMatchObject({id:"F1.30",phase:0,since:start+112});
    expect(bodyActAt(w,"Vince",start+112,config)).toBeNull();
    expect(bodyActAt(w,"Vince",start+128,config)?.id).toBe("F1.30");
    expect(at(183)?.id).toBe("F1.30");
    expect(at(184)).toBeNull();
    w.men.Vince.actionUntil=start+150;
    expect(at(150)).toBeNull();
  });
  it("F1.15 uses at most 72 ticks, stops with shuffle and releases after speech or hit",()=>{
    const w=action("shuffle",228);
    const at=(v:FaceWorld,age:number)=>bodyActClock(v,"Sal",start+age,config);
    expect(at(w,0)).toMatchObject({id:"F1.15",phase:0});
    expect(at(w,71)?.weight).toBe(1);
    expect(at(w,72)).toBeNull();
    const hit=action("shuffle",228);
    hit.men.Sal.startledAt=start+14;
    for(const interrupted of [speech(w,start+14,"Sal"),hit]) {
      expect(at(interrupted,20)).toMatchObject({cut:start+14,weight:.5});
      expect(at(interrupted,26)?.weight).toBe(0);
      expect(gesturesAtTick(interrupted,"Sal",config,start+20)).toEqual([]);
    }
    expect(at(action("shuffle",40),40)).toBeNull();
  });
});
