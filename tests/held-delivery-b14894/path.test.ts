// Evidence branch only. Both sets of original assertions and controls run verbatim.
import { afterEach, expect, vi } from "vitest";
import { MeshBasicMaterial } from "three";
import * as pour from "../../src/scenes/table/pour";
import { makePourDraw, type DrawnStream } from "../../src/scenes/table/pourdraw";
import { qTurn, qUnit } from "../../src/scenes/table/kinds";
import type { Quat, Vec3 } from "../../src/core/world";

const draw=makePourDraw(new MeshBasicMaterial());
const previous=new Map<string,Quat>();
const actual=pour.stepPours;
const ticks:Record<string,unknown>[]=[];
vi.spyOn(pour,"stepPours").mockImplementation((things,tick,hz,w)=>{
  actual(things,tick,hz,w);
  if (!w) return;
  for (const t of things.list) {
    if(!t.heldBy || !t.kind.endsWith("_bottle")) continue;
    const last=previous.get(t.id), q=qUnit(t.q);
    previous.set(t.id,q);
    if(t.data.pourTick!==tick) continue;
    const label=expect.getState().currentTestName??"";
    const name=label.includes("Sal,")?"Sal":label.includes("Donnie")?"Donnie":"Vince";
    const h=w.men[name].headDrawn!;
    const pose=h.next??h;
    const [x,y,z,s]=pose.q;
    const omega=last?2*hz*Math.acos(Math.min(1,Math.abs(last.reduce((sum,a,i)=>sum+a*q[i],0)))):null;
    const axis=qTurn(q,[0,1,0]);
    draw.draw(things,tick+1);
    const row=(draw.mesh.userData.streams as DrawnStream[]).find(r=>r.id===t.id&&!r.over);
    expect(row).toBeDefined();
    if(!row) continue;
    const {from,to}=row;
    const diff=(v:Vec3):Vec3=>[v[0]-pose.p[0],v[1]-pose.p[1],v[2]-pose.p[2]];
    const d=diff(from), local=qTurn(qUnit([-x,-y,-z,s]),diff(to));
    const jet=Math.hypot(to[0]-from[0],to[2]-from[2]);
    const off=(axis[0]*(to[2]-from[2])-axis[2]*(to[0]-from[0]))/Math.hypot(axis[0],axis[2]);
    const target=-(d[0]*axis[0]+d[2]*axis[2])/Math.hypot(d[0],d[2])/Math.hypot(axis[0],axis[2]);
    const ellipsoid=Math.hypot(...local.map((v,i)=>v/h.halfM[i]));
    const man=t.data.deliveryMan;
    if (man) {
      expect(row.into).toBe(man);
      expect([t.data.deliveryX,t.data.deliveryY,t.data.deliveryZ]).toEqual(to);
      expect(t.data.wetTick).not.toBe(tick);
    }
    ticks.push({tick,id:t.id,side:t.heldBy,kind:t.kind,name,axis,omega,center:[...t.p],
      head:[...pose.p],from:[...from],to:[...to],man,jet,off,target,ellipsoid,local,
      spill:things.happened.some(e=>e.id===t.id&&e.what==="spill"),litres:t.data.deliveryL,
      ground:t.data.wetTick===tick?t.data.wetOn:null});
  }
});
afterEach(()=>{
  for (const t of ticks) console.log("PATH94",JSON.stringify(t));
  ticks.length=0;
  previous.clear();
});
await import("../hands.mouse-pour.test");
await import("../pour-episodes/pour.test");
