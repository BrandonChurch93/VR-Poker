import assert from "node:assert/strict";
import { it } from "vitest";
import { Euler, Frustum, Matrix4, PerspectiveCamera, Quaternion, Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { emptyWorld, stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { tablePort } from "../../src/hands/table-port";
import { cashWhatOf } from "../../src/scenes/table/cashkept";
import { bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { layAt, makeThing } from "../../src/scenes/table/things";

// Measured by two displaced perspective cameras. The previous pair is a
// rendered frame, not another reading of the current simulated head.
export function sample(head: Pose) {
  const eye = (dx: number) => {
    const camera = new PerspectiveCamera(76, 1, .03, 12);
    camera.quaternion.fromArray(head.q);
    camera.position.fromArray(head.p).add(new Vector3(dx,0,0).applyQuaternion(camera.quaternion));
    camera.updateMatrixWorld();
    const planes = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)).planes;
    const row = (i: number): [number,number,number,number] => {
      const { normal: n, constant: d } = planes[i];
      return [n.x,n.y,n.z,d];
    };
    return [row(0),row(1),row(2),row(3)] as [ReturnType<typeof row>,ReturnType<typeof row>,ReturnType<typeof row>,ReturnType<typeof row>];
  };
  return {head, left:eye(-.032), right:eye(.032)};
}
const gaze = (yaw: number, pitch: number): Pose => ({
  p:[0,1.2,.9], q:new Quaternion().setFromEuler(new Euler(pitch,yaw,0,"YXZ")).toArray(),
});
const forward = gaze(0,-.6), right = gaze(-1.52,0), back = gaze(-2.78,-.9);
function setup(p: Vec3 = [.347,.003,1.837]) {
  const w = emptyWorld(config,79,"live");
  const lost = makeThing(w.things,"stack",p,{owner:"You",where:"floor",data:{spot:"pile",pile:1,keptBy:"Vince",keptTick:18}});
  const home = homeOf(w.things,lost)!;
  const support = makeThing(w.things,"stack",[0,0,0],{owner:"You",data:{spot:"pile",pile:1}});
  layAt(w.things,support,...home.at,home.q);
  w.tick = 211;
  const sweep = (now = right, last = right) => {
    const inputs = {...stillInputs(w.tick,config), head:now,
      stereoView:{...sample(now),tick:w.tick,previous:sample(last)}};
    w.hands.head = structuredClone(now);
    w.things.happened = [];
    const ids = bringBackStrays(w.things,w.tick,clockNumbers(),"floor",w.men.Vince,{world:w,inputs});
    console.log(w.tick++,ids,lost.where,lost.p,w.things.happened.map(e=>[e.what,e.on]));
    return ids;
  };
  return {w,lost,home,support,sweep};
}

it("a stationary supported ten prices immediately after the last drawn pair clears", () => {
  const {w,lost,support,sweep} = setup();
  const away = () => tablePort.keyPaymentAway!(w,2);
  assert(away());
  assert.deepEqual(sweep(right,forward),[]);
  assert.deepEqual(sweep(right,back),[]);
  assert.deepEqual(sweep(back,right),[]);
  assert.deepEqual(sweep(forward,right),[]);
  assert.deepEqual(sweep(),[lost.id]);
  assert.deepEqual(w.things.list,[lost,support]);
  assert.equal(lost.where,"table");
  assert(Math.abs(lost.p[1]-support.p[1]-.006)<1e-7);
  assert.equal(lost.data.keptBy,"Vince");
  assert(!lost.data.path && lost.asleep && !lost.heldBy && lost.owner==="You");
  assert.deepEqual(w.things.happened.map(e=>[e.what,e.id,e.speed]),[["landed",lost.id,0]]);
  assert(away());
  assert.deepEqual(sweep(),[]);
  assert(!away());
});

it("a real obstruction, unstable support, fresh claim and duplicated identity each defer the same recovery", () => {
  const {w,lost,support,sweep} = setup();
  const other = makeThing(w.things,"glass",[support.p[0],support.p[1]+.01,support.p[2]]);
  assert.deepEqual(sweep(),[]);
  other.where = "away";
  support.asleep = false;
  assert.deepEqual(sweep(),[]);
  support.asleep = true;
  w.shop.spends.push({what:cashWhatOf(lost.id),to:"Donnie",stacks:1});
  assert.deepEqual(sweep(),[]);
  w.shop.spends.pop();
  w.hands.left.holds = lost.id;
  assert.deepEqual(sweep(),[]);
  w.hands.left.holds = null;
  w.things.list.push(structuredClone(lost));
  assert.deepEqual(sweep(),[]);
  w.things.list.pop();
  assert.deepEqual(sweep(),[lost.id]);
});

it("a floor ten beside Donnie is still his ordinary lift", () => {
  const {w,lost,sweep} = setup([.75,.003,.295]);
  assert.deepEqual(sweep(),[lost.id]);
  assert.equal(lost.where,"man");
  assert.deepEqual(w.things.happened.map(e=>[e.what,e.on]),[["came_back","Donnie"]]);
});
