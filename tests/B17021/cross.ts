// Independent two-endpoint measurement, including every clock tick inside the
// body step. No Vitest case or recorded position is used as an input.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { Vector3 } from "three";
import { config, clockNumbers } from "../../src/core/config";
import { emptyWorld, type Before } from "../../src/core/world";
import { createRandom } from "../../src/core/random";
import { beforesAfterStart } from "../../src/scenes/sal/puppet/system";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { seatSal } from "../../src/scenes/sal/built/man";
import { system } from "../../src/scenes/table";

const oldRoot = process.env.SAL_COMPARE_ROOT;
assert.ok(oldRoot);
const old: typeof import("../../src/scenes/sal/built/testing") =
  await import(pathToFileURL(resolve(oldRoot,"src/scenes/sal/built/testing.ts")).href);
const [baseline, joined, plain] = await Promise.all([
  old.joinFromDisk("rough"), joinFromDisk("rough"), joinFromDisk("rough")
]);
const rigs = [baseline, joined, plain];
for (const rig of rigs) seatSal(rig, config);
const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const start = (action: string, variant: number, since: number): Before =>
  ({ action, variant, since, line: null, lineSince: -1 });
for (const [variant, cut, look, end] of [[0,8,false,5], [0,8,true,5], [2,35,true,26]] as const) {
  const sip = start("sip", variant, 2000);
  const draw = start("deal the draw", 0, sip.since + cut*k);
  const first = start("deal", 1, sip.since - 72*k);
  const idle = start("idle", 0, draw.since + 20*k);
  const now = end < 20 ? draw : idle;
  const paths = rigs.map((rig, i) => {
    const w = emptyWorld(config, 2);
    system.init(w, { config, clock: clockNumbers(), random: createRandom(config.seed) });
    const interrupted = i !== 2;
    const actions = [...(now === idle ? [draw] : []), ...(interrupted ? [sip, first] : [])];
    Object.assign(w.men.Sal, {
      action: now.action, variant: 0, actionSince: now.since,
      actionUntil: idle.since + (now === idle ? 4000 : 0),
      cut: interrupted && now === draw, cutOf: interrupted && now === draw ? sip : null,
      before: actions[0] ?? null, befores: beforesAfterStart(actions, now.since, k),
      homing: interrupted ? { ...sip, cutAt: draw.since } : null,
      ...(look ? { lookPoint: [-0.8591,1.341,-0.0018] } : {})
    });
    return Array.from({ length: k + 1 }, (_, offset) => {
      w.tick = draw.since + (end-1)*k + offset;
      rig.drawAt(w, w.tick);
      const at = (side: string) => rig.root.getObjectByName("hand_"+side)!.getWorldPosition(new Vector3());
      return { l: at("L"), r: at("R") };
    });
  });
  const [was, nowMm, own] = paths.map(p => p[0]!.l.distanceTo(p[k]!.l)*1000) as [number,number,number];
  const right = paths[0]!.map((p,i) => p.r.distanceTo(paths[1]![i]!.r)*1000);
  const motion = paths.map(p => p.slice(1).map((v,i) => v.l.distanceTo(p[i]!.l)*1000));
  console.log(JSON.stringify({ variant, cut, look, end, was, nowMm, own, right, motion }));
  const excess = cut < 9 ? 60 : 30;
  assert.ok(was > 60 && was - own > excess);
  assert.ok(nowMm < was && (nowMm <= 60 || nowMm - own <= excess));
  assert.ok(right.every(mm => mm < 1e-7));
}
for (const rig of rigs) rig.dispose();
