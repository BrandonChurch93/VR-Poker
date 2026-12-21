import assert from "node:assert/strict";
import { it } from "vitest";
import { Frustum, Matrix4, PerspectiveCamera, Sphere, Vector3 } from "three";
import { desktopEyesInput, desktopSubmissions, eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { handOf } from "../../src/scenes/table/cards";
import { beyondSeats } from "../../src/scenes/table/hidden-cash";
import { kindOf } from "../../src/scenes/table/kinds";
import { TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { halfOf, layAt, letFly } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

it("after a glass falls through an empty pile's airspace, drag a recovered ten into the pot and deal", async () => {
  const timing = await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 15207, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"], aspect = 16/9;
  const fovDegrees = eyesFovDegrees(config, aspect), views = desktopSubmissions();
  const mouse = mouseHands(config, tablePort, { aspect, fovDegrees, ahead: sub(aim, from) });
  night.setSource({ name: "mouse", at(tick, world) {
    const input = desktopEyesInput(mouse.at(tick, world), tick, 1600, 900, true);
    return { ...input, desktopView: views.at(input, tick) };
  } });
  const seats = ["You", "Vince", "Sal", "Donnie"] as const;
  const mine = () => moneyOf(w.things, "You");
  const cash = () => [...potOf(w.things), ...seats.flatMap(s => moneyOf(w.things, s))];
  const frame = () => {
    engine.step(1);
    const input = engine.lastInputs!;
    views.submitted({ head: structuredClone(w.hands.head), fovXDegrees: input.desktopFovXDegrees!, fovYDegrees: input.desktopFovYDegrees! });
    assert(!input.presses.length && !w.hands.presses.length && !w.hands.autoplay);
  };
  while (w.tick < 4800 && w.game.pending?.actor !== "You") frame();
  for (let i=0; i<120; i++) frame();
  const ante = { actor: "You", what: "ante" };
  assert.deepEqual(w.game.pending, ante);
  const original = new Set(cash()), initial = w.game.view!, hand = initial.handNumber;
  const dollars = initial.totalDollars, unit = config.game.stackValue;
  const tens = mine().filter(t => t.kind === "stack");
  const pile = tens.filter(t => t.data.pile === 1);
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  assert(pile.length && glass.asleep && glass.where === "table" && !glass.heldBy);
  const [x,z] = homeOf(w.things,pile[0])!.at;
  // Fixture boundary: relocate existing loose tens; release the existing
  // glass from rest. No fake break, shard state, grant, spend or game move.
  for (const [k,t] of tens.entries()) {
    assert(t.where === "table" && t.asleep && !t.heldBy && !t.data.path);
    layAt(w.things,t,-.39+.195*(k%5),1.48+.19*Math.floor(k/5),t.q);
    assert(t.where as string === "floor" && beyondSeats(t.p));
  }
  const origins = new Map(tens.map(t => [t, [...t.p] as Vec3]));
  glass.p = [x,2.08,z];
  letFly(glass,[0,0,0]);
  const marks: Record<string,number> = { drop:w.tick }, restored = new Set<string>();
  const moves: unknown[] = [], paid: number[] = [];
  const camera = new PerspectiveCamera(fovDegrees,aspect,.01,15);
  const radius = Math.hypot(...kindOf("stack").size)/2;
  const unseen = (head: typeof w.hands.head, p: Vec3) => {
    camera.position.fromArray(head.p); camera.quaternion.fromArray(head.q); camera.updateMatrixWorld();
    const visible = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    return !visible.intersectsSphere(new Sphere(new Vector3(...p),radius));
  };
  const run = (count: number) => {
    for (let i=0; i<count; i++) {
      const tick = w.tick;
      frame();
      const view = w.game.view!, money = cash();
      assert.equal(view.handNumber, hand);
      assert.equal(view.totalDollars,dollars);
      assert.equal(view.potDollars + seats.reduce((s,k) => s+view.seats[k].dollars,0),dollars);
      assert.equal(unit*worthOf(money), dollars);
      assert.equal(money.length,original.size);
      assert.equal(new Set(money.map(t=>t.id)).size,money.length);
      assert(money.every(t=>original.has(t)));
      assert.equal(w.things.list.filter(t=>t.kind==="roll" || t.kind==="stack").length,original.size);
      for (const event of w.things.happened) {
        if (event.id===glass.id && event.what==="activity" && event.cue==="glass.smash") {
          assert.equal(marks.smash,undefined); marks.smash=tick;
        }
        const t = tens.find(t=>t.id===event.id);
        if (!t || marks.down!==undefined) continue;
        assert.notEqual(event.what,"came_back");
        if (event.what!=="landed") continue;
        assert.equal(event.speed,0);
        assert(!restored.has(t.id) && t.where==="table" && t.asleep && !t.heldBy && !t.data.path);
        const input = engine.lastInputs!;
        for (const head of [input.head,input.desktopView!.previous.head]) {
          assert(unseen(head,origins.get(t)!) && unseen(head,t.p));
        }
        restored.add(t.id);
        if (pile.includes(t)) marks.return ??= tick;
      }
      if (glass.where==="shards") marks.shards ??= tick;
      if (marks.shards!==undefined) {
        assert(glass.where==="shards" && glass.data.broken && glass.asleep && !glass.heldBy && !glass.data.path);
        assert(Math.hypot(glass.p[0]-x,glass.p[2]-z)<.005);
      }
      moves.push(...w.hands.moves);
      for (const e of w.game.happenings) {
        assert(!["move_refused","money_spent","roll_broken","keys_staked"].includes(e.kind));
        if (e.kind==="ante_paid" && e.seat==="You") { paid.push(e.dollars); marks.paid=tick;
          assert.equal(view.potDollars,initial.potDollars+unit); }
      }
      if (marks.up===undefined) {
        assert.deepEqual(w.game.pending,ante);
        assert(!paid.length && !moves.length);
      }
    }
  };
  run(200);
  console.log(timing.said, marks, glass.where, glass.p, tens.length, restored.size);
  assert(marks.smash>marks.drop && marks.shards>=marks.smash);
  assert(tens.every(t=>t.where==="floor") && restored.size===0);
  let mx=-.94, my=.91;
  const move = (x:number,y:number) => { mx=x; my=y; mouse.push(w.tick,{type:"move",x,y}); run(1); };
  const button = (type:"down"|"up") => { mouse.push(w.tick,{type}); run(1); };
  move(mx,my); button("down");
  for (let i=1;i<=25;i++) move(-.94+i*.04,my);
  run(12);
  console.log(marks, Array.from(restored), pile.map(t=>[t.id,t.p]));
  assert(marks.return>marks.shards && restored.size===tens.length);
  const top = pile.sort((a,b)=>b.p[1]-a.p[1])[0];
  assert(Math.abs(pile.at(-1)!.p[1]-TABLE.feltY-halfOf(top))<1e-6);
  for (const [k,t] of pile.entries()) {
    assert(Math.hypot(t.p[0]-x,t.p[2]-z)<1e-6);
    if (k) assert(Math.abs(pile[k-1].p[1]-t.p[1]-2*halfOf(t))<1e-6);
  }
  for (let i=24;i>=0;i--) move(-.94+i*.04,my);
  button("up"); run(30);
  const aimAt = (p: Vec3) => {
    const q=mouse.screenOf(p), a=mx,b=my;
    assert(q && q.every(v=>Math.abs(v)<=1));
    for (let j=1;j<=32;j++) move(a+(q[0]-a)*j/32,b+(q[1]-b)*j/32);
    run(20);
  };
  aimAt(top.p); marks.down=w.tick; button("down"); run(96);
  console.log(top.id,w.hands.left.holds,w.hands.right.holds);
  assert(w.hands.left.holds===top.id && top.heldBy==="left" && !w.hands.right.holds);
  aimAt([.115,TABLE.feltY,.19]); aimAt([-.04,TABLE.feltY,.09]);
  assert.equal(w.hands.left.holds,top.id);
  marks.up=w.tick; button("up");
  for (let i=0;i<5400 && !(w.game.pending?.actor==="You" && w.game.pending.what==="turn");i++) run(1);
  marks.turn=w.tick-1; run(45);
  const end=w.game.view!;
  console.log(marks, moves, paid, w.tick, w.game.pending, end.potDollars, end.seats.You.dollars, top.id, top.data.spot);
  assert.deepEqual(moves,[{do:"push_stacks",stacks:1}]);
  assert.deepEqual(paid,[unit]);
  assert(marks.paid>=marks.up && !w.hands.left.holds && !w.hands.right.holds);
  assert(potOf(w.things).includes(top) && !mine().includes(top));
  assert.equal(end.seats.You.dollars,initial.seats.You.dollars-unit);
  assert.equal(worthOf(mine())*unit,end.seats.You.dollars);
  assert.equal(worthOf(potOf(w.things))*unit,end.potDollars);
  assert.equal(end.potDollars,initial.potDollars+unit+initial.seats.Donnie.dollars-end.seats.Donnie.dollars);
  assert.equal(handOf(w.things,"You").length,5);
  assert.deepEqual(w.game.pending,{actor:"You",what:"turn"});
});
   163
