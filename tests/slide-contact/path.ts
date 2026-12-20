// Run from repo root: node --import tsx tests/slide-contact/path.ts
import { strict as assert } from "node:assert";
import { servePoseAt, serveWayOf } from "../../src/scenes/table/bought";
import { SERVE_PUSH_TICKS } from "../../src/shop/serveafter";
import { drawnThings } from "../../src/shop/things";
import { replay } from "./replay";

const { timing, night } = await replay();
const w = night.engine.world;
console.log(timing.said, "start", night.startTick);
const cuts: number[] = [];
for (const uid of ["bought.6", "bought.7"]) {
  let prev, way, first, maxStep = 0, maxError = 0;
  while (w.tick < 6300) {
    night.engine.step(1);
    const t = w.tick, s = w.shop.serve, sal = w.men.Sal;
    const starting = s?.uid === uid && s.phase === "sliding" && s.since === t;
    if (!starting && !prev) continue;
    const visible = drawnThings(w.things.list).filter(x => x.data.bought === uid);
    const o = visible.find(x => x.id === uid);
    if (starting) {
      assert.equal(visible.length,0);
      console.log(s, "visible", visible.length, sal.action);
      prev = [0,0,0];
      continue;
    }
    assert(o);
    assert.equal(visible.length,1);
    assert.equal(o.heldBy,null);
    if (uid === "bought.6") assert.equal(sal.action,"serve");
    first ??= o;
    assert.equal(o, first);
    if (!way) {
      way = serveWayOf(w.things.list,o);
      assert(way);
      console.log(way, "push through", way.downTick + SERVE_PUSH_TICKS);
      prev = way.from;
    }
    const delta = (p: number[]) => 1000*Math.hypot(...p.map((v,i) => v-o.p[i]));
    assert(prev);
    const step = delta(prev);
    maxStep = Math.max(maxStep,step);
    if (o.data.path === true) maxError = Math.max(maxError,delta(servePoseAt(w.things.list,o,t-1).p));
    if (t <= way.fromTick+2 || Math.abs(t-way.downTick)<2 || t === way.downTick+SERVE_PUSH_TICKS || t >= way.restTick-2 || (uid === "bought.7" && t >= 6279))
      console.log(t, sal.action, sal.args, sal.actionSince, o.where, o.heldBy, o.p, "mm/t", step);
    if (uid === "bought.7" && s?.uid === uid && (sal.action !== "serve" || sal.args[0] !== uid)) cuts.push(t);
    prev = [...o.p];
    if (t === way.restTick+2) {
      const delivered = w.shop.bought.find(x => x.uid === uid);
      console.log({delivered,maxStep,maxError,restError: delta(way.rest)});
      assert.equal(delivered?.tick,way.restTick);
      assert.equal(maxError,0);
      assert.equal(delta(way.rest),0);
      break;
    }
  }
  assert(way);
}
assert.deepEqual(cuts,[6280,6281,6282,6283,6284,6285,6286,6287]);
