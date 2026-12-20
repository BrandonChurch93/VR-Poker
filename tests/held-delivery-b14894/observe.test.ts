// Run only on request. Observe original frozen input tests, preserving all their assertions.
import { expect, it, vi } from "vitest";
import * as pour from "../../src/scenes/table/pour";
import { qTurn } from "../../src/scenes/table/kinds";
import { config } from "../../src/core/config";
import { emptyWorld, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { stepLiquids } from "../../src/scenes/table/glass";
import { makePourDraw, type DrawnStream } from "../../src/scenes/table/pourdraw";
import { mouthOf } from "../../src/scenes/table/peanut";
import { MeshBasicMaterial } from "three";

const setup = () => {
  const w = emptyWorld(config, 1987);
  const t = makeThing(w.things, "glass", [0, 1.35, .2], { id:"bought.1", where:"hand", data:{fill:.5, bought:"bought.1"} });
  t.heldBy = "left";
  w.hands.left.holds = t.id;
  t.q = [0,0,Math.SQRT1_2,Math.SQRT1_2];
  const head = w.men.Vince.headDrawn = {p:[-.255,1.31,.2], q:[0,0,0,1], radiusM:.12, halfM:[.13,.17,.12]} as NonNullable<typeof w.men.Vince.headDrawn>;
  const step = () => {
    stepLiquids(w.things, pour.lostByLean);
    pour.stepPours(w.things, 23, 60, w);
  };
  return {w,t,head,step};
};
it("one real outflow, one receiver; the drawn arc ends on the turned skin and expires", () => {
  const {w,t,head,step} = setup();
  head.q = [0, Math.SQRT1_2, 0, Math.SQRT1_2];
  step();
  expect(t.data).toMatchObject({deliveryTick:23,deliveryMan:"Vince",deliveryL:.005,pourTick:23});
  expect(t.data.wetTick).toBeUndefined();
  expect(Number(t.data.neck)+Number(t.data.fill)*.24+Number(t.data.deliveryL)).toBeCloseTo(.12,12);
  const draw = makePourDraw(new MeshBasicMaterial());
  draw.draw(w.things,24);
  const rows:DrawnStream[] = draw.mesh.userData.streams;
  expect(rows).toHaveLength(1);
  const row = rows[0];
  expect(row).toMatchObject({id:t.id,into:"Vince",from:pour.mouthPointOf(t),to:[t.data.deliveryX,t.data.deliveryY,t.data.deliveryZ]});
  expect(Math.hypot((row.to[0]-head.p[0])/.12,(row.to[1]-head.p[1])/.17)).toBeCloseTo(1,2);
  const pos = draw.mesh.geometry.getAttribute("position");
  const count = draw.mesh.geometry.drawRange.count;
  expect(count).toBeGreaterThan(36);
  for (let k=0;k<3;k++) {
    let avg=0;
    for (let j=count-36; j<count; j+=6) avg+=pos.getComponent(j+2,k)/6;
    expect(avg).toBeCloseTo(row.to[k],6);
  }
  draw.draw(w.things,25);
  expect(draw.mesh.visible).toBe(false);
});
it.each(["low","away","remote","sip","receiver","unheld","no discharge","new pose"])("%s: no face diversion", mode => {
  const {w,t,head,step} = setup();
  if (mode==="low") t.p[1]=1.08;
  if (mode==="away") t.q[2]*=-1;
  if (mode==="remote") head.p[0]=-.68;
  if (mode==="new pose") head.next={p:[-.68,1.31,.2],q:head.q};
  if (mode==="unheld") { t.where="air"; t.heldBy=null; w.hands.left.holds=null; }
  if (mode==="sip") {
    const m=mouthOf(w);
    t.p=[m[0]+.0425,m[1]+.033,m[2]];
    head.p=[m[0]-.21,m[1],m[2]];
  }
  if (mode==="receiver") {
    const m:Vec3=pour.mouthPointOf(t);
    makeThing(w.things,"glass",[m[0],.8,m[2]],{id:"glass.You",data:{fill:0}});
  }
  if (mode==="no discharge") {
    t.q=[0,0,0,1];
    w.things.happened.push({what:"spill",at:t.p,speed:.02,id:t.id,on:"felt"});
  }
  step();
  if (mode==="unheld") expect(t.data.deliveryTick).toBeUndefined();
  else expect(t.data).toMatchObject({deliveryTick:23,deliveryMan:"",deliveryL:0});
  if (mode==="sip") expect(t.data.sipTick).toBe(23);
  else if (mode==="receiver") expect(t.data.pourTo).toBe("glass.You");
  else if (mode==="no discharge") expect(t.data.pourTick).toBeUndefined();
  else expect(t.data.wetL).toBeCloseTo(.005,12);
});
if (process.env.B14894_TRACE) {
  const original = pour.stepPours;
  vi.spyOn(pour, "stepPours").mockImplementation((things, tick, hz, w) => {
    original(things, tick, hz, w);
    if (!w) return;
    for (const t of things.list) {
      if (!t.heldBy || t.data.pourTick !== tick) continue;
      const m = pour.mouthPointOf(t);
      const man = m[0] < 0 ? "Vince" : "Donnie";
      const head = w.men[man]?.headDrawn;
      if (!head) continue;
      console.log("FLOW94", JSON.stringify({tick,man,kind:t.kind, m, p:t.p, axis:qTurn(t.q,[0,1,0]), head,
        spill:things.happened.some(e => e.id === t.id && e.what === "spill"),dest:t.data.deliveryMan}));
    }
  });
  await import("../hands.mouse-pour.test");
  await import("../paid-glass-b14881/pour.test");
}
