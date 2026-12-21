import assert from "node:assert/strict";
import { it } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { stereoSample } from "../../src/core/stereo";
import { emptyWorld, stillInputs, type Pose, type Vec3 } from "../../src/core/world";
import { Game } from "../../src/game/game";
import { tablePort } from "../../src/hands/table-port";
import { stepBroken } from "../../src/scenes/table/acts";
import { beyondSeats } from "../../src/scenes/table/hidden-cash";
import { TABLE } from "../../src/scenes/table/layout";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { bringBackStrays, homeOf } from "../../src/scenes/table/queries";
import { halfOf, isFree, letFly, makeThing, stepFreeThings } from "../../src/scenes/table/things";

// Two projected eye samples, not recorded images. Only the chosen target
// changes; the previous sample must clear both places independently.
function gaze(target: Vec3) {
  const camera = new PerspectiveCamera(76, 1, .03, 12);
  camera.position.set(0, 1.2, .9);
  camera.lookAt(...target);
  const head: Pose = { p: camera.position.toArray(), q: camera.quaternion.toArray() };
  const [x,y,z,w] = head.q;
  const transform = (dx: number) => ({
    position: new Vector3(dx,0,0).applyQuaternion(camera.quaternion).add(camera.position),
    orientation: { x,y,z,w },
  });
  const pair = stereoSample({ transform: transform(0), views: ["left","right"].map((eye,i) => ({
    eye, transform: transform(i ? .032 : -.032), projectionMatrix: camera.projectionMatrix.elements,
  })) });
  assert(pair);
  return pair;
}

const clear = gaze([1,1.2,.9]);
const clock = clockNumbers();

// Component fixture. A rules-level spend leaves a real pending ante. Only
// the last player stack and the conflicting vessel are represented spatially.
// The rear location and incident velocity are supplied, not played gestures.
function fixture() {
  const w = emptyWorld(config, 95, "live");
  const game = new Game({seed:w.seed});
  game.startNight();
  for (let i=0; i<5 && game.pending()?.actor!=="You"; ++i) game.advance();
  assert(game.player({do:"spend", stacks:19, to:"house", what:"fixture"}));
  w.game.view = game.view();
  w.game.pending = game.pending();
  assert.deepEqual(w.game.pending, {actor:"You", what:"ante"});
  assert.equal(w.game.view.seats.You.dollars,10);
  assert.equal(w.game.view.player.rolls,0);
  const ten = makeThing(w.things,"stack",[.347,.003,1.837],{
    owner:"You", where:"floor", data:{spot:"pile",pile:1},
  });
  assert(beyondSeats(ten.p));
  const [x,z] = homeOf(w.things,ten)!.at;
  const destination: Vec3 = [x,TABLE.feltY + halfOf(ten),z];
  const origin = gaze(ten.p), home = gaze(destination);
  const glass = makeThing(w.things,"glass",[x,TABLE.feltY+.0425,z],{id:"glass.You",owner:"You"});
  const away = () => tablePort.keyPaymentAway!(w,1);
  const sweep = (now = clear, previous = clear) => {
    w.tick++;
    w.things.happened = [];
    w.hands.head = structuredClone(now.head);
    const inputs = {...stillInputs(w.tick,config),head:now.head,stereoView:{...now,tick:w.tick,previous}};
    return bringBackStrays(w.things,w.tick,clock,"floor",w.men.Vince,{world:w,inputs});
  };
  return {w,ten,glass,away,sweep,destination,origin,home};
}

it("an intact glass or a vessel still in flight blocks the same empty pile", () => {
  const {w,ten,glass,away,sweep} = fixture();
  assert(isFree(glass) && glass.asleep);
  assert.deepEqual(sweep(),[]);
  letFly(glass,[0,1,0]);
  assert.equal(glass.where,"air");
  assert.deepEqual(sweep(),[]);
  // Explicit transient state: a broken flag alone does not prove rest.
  glass.data.broken = true;
  assert.deepEqual(sweep(),[]);
  assert(away() && ten.where==="floor" && moneyOf(w.things,"You")[0]===ten);
});

it("a settled non-solid smash during ante cannot strand the sole ten after both views clear", () => {
  const {w,ten,glass,away,sweep,destination,origin,home} = fixture();
  glass.p[1] += .05;
  letFly(glass,[0,-6,0]);
  let smashed = 0;
  for (let i=0;i<240;i++) {
    w.tick++;
    w.things.happened = [];
    stepFreeThings(w.things,clock,w.tick);
    stepBroken(w,clear.head,w.tick,clock);
    smashed += w.things.happened.filter(e=>e.id===glass.id && e.what==="activity" && e.cue==="glass.smash").length;
  }
  console.log("after impact",smashed,glass.where,glass.p,ten.p,destination,w.game.pending,away());
  assert.equal(smashed,1);
  assert(glass.where==="shards" && glass.data.broken && glass.asleep && !isFree(glass));
  assert(Math.abs(glass.p[1]-halfOf(glass)-TABLE.feltY)<1e-7);
  assert(Math.hypot(glass.p[0]-destination[0],glass.p[2]-destination[2])<.005);
  const debris = structuredClone(glass);
  for (const seen of [origin,home]) {
    assert.deepEqual(sweep(seen,clear),[]);
    assert.deepEqual(sweep(clear,seen),[]);
    assert(away());
    assert.equal(ten.where,"floor");
  }
  const restored = sweep();
  console.log("concealed",restored,ten.p,w.things.happened,away());
  assert.deepEqual(restored,[ten.id]);
  assert.deepEqual(ten.p,destination);
  assert.equal(ten.where,"table");
  assert.equal(ten.owner,"You");
  assert(ten.asleep && !ten.data.path && !ten.heldBy);
  assert(away(),"not available during the landing tick");
  assert.equal(w.things.happened.filter(e=>e.id===ten.id && e.what==="landed" && e.speed===0).length,1);
  assert.deepEqual(sweep(),[]);
  assert(!away(),"one ante stack available next tick");
  assert.equal(w.things.happened.length,0);
  assert.deepEqual(glass,debris);
  assert.equal(w.things.list.filter(t=>t.id===ten.id).length,1);
  assert.equal(moneyOf(w.things,"You")[0],ten);
  assert.equal(worthOf(moneyOf(w.things,"You")),1);
  assert.equal(w.game.view!.seats.You.dollars,10);
  console.log("next tick",ten.id,away(),w.game.view!.seats.You.dollars,glass.where);
});
