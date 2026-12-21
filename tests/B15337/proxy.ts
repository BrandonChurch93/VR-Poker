import { Quaternion, Vector3 } from "three";
import { expect } from "vitest";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { headDrawnAt, headDrawnNextAt } from "../../src/scenes/sal/built/headdrawn";
import { cigarRootOf, cigarTipNow } from "../../src/scenes/sal/built/measure";
import steps from "../../src/scenes/sal/built/headsteps.json";

const v = (p: readonly number[]) => new Vector3().fromArray(p);
const q = (p: readonly number[]) => new Quaternion().fromArray(p).normalize();
const mm = (x: Vector3, y: Vector3) => x.distanceTo(y) * 1000;
const deg = (x: Quaternion, y: Quaternion) => x.angleTo(y) * 180 / Math.PI;
const relative = (a: Quaternion, b: Quaternion) => a.clone().invert().multiply(b).normalize();

// Sample immediately after drawAt, copying the live lazy read before the
// engine advances. A take's explicit read is used for the no-impact control.
export const samplesOf = (man: BuiltSal) => {
  const root = cigarRootOf(man.head)!;
  return (world: World, live: boolean) => {
    const head = man.body.head;
    const slice = live ? world.men.Sal.headDrawn! : headDrawnAt(world, world.tick, config, { stepped: false });
    const next = live ? world.men.Sal.headDrawn!.next! : headDrawnNextAt(world, world.tick, config, { stepped: false });
    const reread = headDrawnNextAt(world, world.tick, config, { stepped: false });
    const point = (p: number[]) => v(p).applyMatrix4(head.matrixWorld);
    return {
      drawn: { q: head.getWorldQuaternion(new Quaternion()).normalize(), center: point(steps.middleOwn),
        mouth: point(steps.cigarRootOwn), cigar: v(cigarTipNow(man.head, root)) },
      proxy: { q: q(slice.q), center: v(slice.p), mouth: v(slice.mouth!), cigar: v(slice.cigar!.p) },
      atMouth: slice.cigar!.atMouth, size: [...slice.halfM, slice.radiusM],
      nextRead: Math.max(mm(v(next.p), v(reread.p)), mm(v(next.mouth!), v(reread.mouth)), deg(q(next.q), q(reread.q))),
    };
  };
};
type Sample = ReturnType<ReturnType<typeof samplesOf>>;

export const verifyProxy = (tier: string, hit: number, rows: { tick: number; on: Sample; off: Sample }[]) => {
  const delta = rows.map(({ tick, on, off }) => {
    const a = on.drawn, b = on.proxy;
    const draw = relative(off.drawn.q, a.q), slice = relative(off.proxy.q, b.q);
    const residual = (p: "center" | "mouth" | "cigar") =>
      mm(a[p].clone().sub(off.drawn[p]), b[p].clone().sub(off.proxy[p]));
    return { tick, drawnDeg: deg(a.q, off.drawn.q), proxyDeg: deg(b.q, off.proxy.q), localErrorDeg: deg(draw, slice),
      centerMM: mm(a.center, b.center), mouthMM: mm(a.mouth, b.mouth), cigarMM: mm(a.cigar, b.cigar),
      turnDeg: deg(a.q, b.q), centerErrorMM: residual("center"), mouthErrorMM: residual("mouth"),
      cigarErrorMM: residual("cigar"), nextRead: on.nextRead,
      atMouth: on.atMouth, size: JSON.stringify(on.size) === JSON.stringify([...steps.halfM, Math.min(...steps.halfM)]) };
  });
  const max = (k: keyof typeof delta[number]) => Math.max(...delta.map(d => Number(d[k])));
  const peak = Object.fromEntries(Object.keys(delta[0]!).slice(1, -2).map(k => [k, +max(k as keyof typeof delta[number]).toFixed(5)]));
  const active = delta.filter(d => d.proxyDeg > .01);
  console.log(JSON.stringify({ proxy: tier, hit, samples: rows.length, active: active.map(d => d.tick), peak,
    atMouth: delta.filter(d => d.atMouth).length, unchangedRadii: delta.every(d => d.size) }));
  expect(delta.every(d => d.size)).toBe(true);
  expect(max("localErrorDeg")).toBeLessThan(.001);
  expect(max("nextRead")).toBeLessThan(.001);
  expect(max("centerMM")).toBeLessThan(30); // scene.sal.head-slice
  expect(max("turnDeg")).toBeLessThan(Math.atan2(.02, steps.halfM[1]!) * 180 / Math.PI);
  expect(max("centerErrorMM")).toBeLessThan(1);
  expect(max("mouthErrorMM")).toBeLessThan(1);
  expect(max("cigarErrorMM")).toBeLessThan(2);
  expect(active.every(d => d.atMouth && d.tick > hit && d.tick < hit + 20)).toBe(true);
};
