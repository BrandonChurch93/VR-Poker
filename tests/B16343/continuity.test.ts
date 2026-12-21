// The hand reader in isolation. The companion repair.test.ts keeps the
// original B16337 controller samples, purchases, physics and reactions.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { eyesOf } from "../../src/scenes/table/layout";
import { makeThing } from "../../src/scenes/table/things";
import { newWorkMemory, worksHeard, type WorkedUse } from "../../src/shop/hears";

const near = (man:"Donnie"|"Vince", offset=.35):Vec3 => {
  const [x,y,z] = eyesOf(man);
  return [x,y+offset,z];
};
const away:Vec3 = [0,1,.4];
const vince = [{item:"tonic",kind:"shake_on_man",man:"Vince"}];
const donnie = [{item:"tonic",kind:"shake_on_man",man:"Donnie"}];

function bottle(side:HandSide) {
  const world = emptyWorld(config,41,"live");
  const id = "bought.2", mem = newWorkMemory();
  const t = makeThing(world.things,"tonic",away,{id,owner:"You",data:{bought:id}});
  let grab = 0;
  function read(p:Vec3, options:{pinch?:number;blend?:number;lost?:boolean;release?:boolean;gap?:boolean;newGrip?:boolean;switch?:boolean}={}) {
    if (options.gap) world.tick++;
    if (options.switch) {
      world.hands[side].holds = null;
      side = side === "left" ? "right" : "left";
    }
    if (options.newGrip) grab = world.tick;
    const input = stillInputs(world.tick++,config);
    const h = world.hands[side], more = world.hands.more[side];
    h.holds = options.release ? null : id;
    h.gripBlend = options.blend ?? 1;
    h.tracked = input.hands[side].tracked = !options.lost;
    h.grip = "fist";
    input.hands[side].pinch = options.pinch ?? 0;
    t.heldBy = options.release ? null : side;
    t.where = options.release ? "air" : "hand";
    t.p = [...p];
    more.thing = options.release ? null : {p:t.p,q:t.q};
    more.grabbedAt = grab;
    const orders = new Map<WorkedUse,string>();
    const heard = worksHeard(world,input,mem,config,orders);
    expect(heard.map(row=>orders.get(row))).toEqual(heard.map(()=>id));
    return heard;
  }
  expect(read(away)).toEqual([]);
  expect(read(away,{pinch:1})).toEqual([{item:"tonic",kind:"open"}]);
  expect(read(away)).toEqual([]);
  return {read,mem,id};
}

for (const side of ["left","right"] as const) {
  it(side+": partial pickup, changed hand, still seat, then a slow deliberate movement",()=>{
    const {read} = bottle(side);
    expect(read(near("Donnie"))).toEqual(donnie);
    expect(read(away)).toEqual([]);
    expect(read(near("Vince",.39),{switch:true,blend:1/7})).toEqual([]);
    expect(read(near("Vince",.36),{blend:.8})).toEqual([]);
    expect(read(near("Vince",.33))).toEqual([]);
    for(let i=0;i<20;i++) expect(read(near("Vince",.33))).toEqual([]);
    for(let i=1;i<=9;i++) expect(read(near("Vince",.33-i*.002))).toEqual([]);
    expect(read(near("Vince",.307))).toEqual(vince);
    expect(read(near("Vince",.26))).toEqual([]);
    expect(read(near("Donnie"))).toEqual(donnie);
  });
  for(const how of ["switch","newGrip","gap","lost","release","partial"] as const) {
    it(side+": "+how+" cannot spend an old low trigger or motion; one fresh click works",()=>{
      const {read} = bottle(side);
      const at = near("Vince");
      if (how==="release" || how==="lost") expect(read(at,{[how]:true})).toEqual([]);
      if (how==="partial") expect(read(at,{blend:.5})).toEqual([]);
      expect(read(at,{pinch:1,switch:how==="switch",gap:how==="gap",newGrip:how==="newGrip"})).toEqual([]);
      expect(read(at,{pinch:1})).toEqual([]);
      expect(read(at)).toEqual([]);
      expect(read(at,{pinch:1})).toEqual(vince);
      expect(read(at,{pinch:1})).toEqual([]);
    });
  }
  it(side+": no prior trail or pending travel survives release, but cap stays open",()=>{
    const {read,mem,id} = bottle(side);
    const p = near("Vince");
    expect(read(p,{switch:true})).toEqual([]);
    expect(read(near("Vince",.334))).toEqual([]);
    expect(mem.tonicWaited.has(id)).toBe(true);
    expect(read(p,{release:true})).toEqual([]);
    for (const map of [mem.tonicTrail,mem.tonicWaited,mem.tonicGone]) expect(map.has(id)).toBe(false);
    expect(mem.on.has(id)).toBe(true);
    expect(read(near("Vince",.31))).toEqual([]);
    expect(read(near("Vince",.294))).toEqual([]);
    expect(read(near("Vince",.287))).toEqual(vince);
  });
  it(side+": preserve the prior seam through an interrupted hold, then leave and return",()=>{
    const {read} = bottle(side);
    expect(read(near("Vince",.39))).toEqual(vince);
    expect(read(near("Vince",.42),{release:true})).toEqual([]);
    expect(read(near("Vince",.48),{blend:.1})).toEqual([]);
    expect(read(near("Vince",.42))).toEqual([]);
    expect(read(near("Vince",.38))).toEqual([]);
    expect(read(near("Vince",.47))).toEqual([]);
    expect(read(near("Vince",.39))).toEqual(vince);
  });
  it(side+": continuous settled approaches still answer on the first crossing, even back-to-back",()=>{
    const {read} = bottle(side);
    expect(read(near("Vince",.41))).toEqual([]);
    expect(read(near("Vince",.397))).toEqual(vince);
    expect(read(near("Donnie",.37))).toEqual(donnie);
    expect(read(near("Vince",.31))).toEqual(vince);
  });
}
