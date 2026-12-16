// SAL'S HAND IS AT THE MONEY HE PAYS WITH (the lead's B8339 and B8342, Dec 16, 2026: "own Sal payment touch,
// including his ante, and any recovery over 60 mm a step"; "no relaxation of the contact bar").
// src/scenes/sal/built/pay.ts has the mend; the bars here are the table's own and are not this file's to move:
//   STEPS.touchMostM, 30 mm: the hold his giver says at the touch, from the stack where it lies;
//   60 mm: the nearest bone of his right hand, drawn, from the stack's middle on the touch tick
//          (tests/table.topuppay of the table's builder, BONE_MOST_M);
//   60 mm: his right wrist's way from one tick to the next (src/scenes/men/nightwrists.tool, BAR_MM).
//
// What it reads: night.first played by the engine alone with the list read, the three men seated as on the
// page (seatThree, rough) and Sal's own giver registered (registerSalHandSteps). Sal is drawn on every tick
// from the tick before a payment's action begins until his hand is back in the pose. For every stack he pays
// with (the table's stamp: ante, call, bet, raise): the two distances at the touch; on his body's whole
// steps of the carry, the ends of his fingers (pay.ts, makePayTips) against the giver's place (a reading: the
// clear of his standing money has the last word and lifts his hand off other piles); his right wrist's step on
// every tick drawn; the first night's payment and recovery steps have a 60 mm limit. His arm's two lengths, how straight
// his elbow is and the turn of his wrist.
// Ticks are counted; nothing waits on wall time. Env: SEED (1987), MOST_TICKS (20000).
// MEASURED before the mend (tests/table.topuppay, the same night to tick 9,000): his 4 stacks' hold 76.9 to
// 98.0 mm from the stack, the nearest bone 107.4 to 186.0 mm.
// NOT READ HERE: whether a point of his hand stands in a stack (tests/scene.sal.body-wholestep reads that). A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { makePayTips, PAY, payHoldAt } from "../src/scenes/sal/built/pay";
import { REACH } from "../src/scenes/men/reach";
import { STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });
const PUSHES = new Set(["ante", "call", "bet", "raise"]);
const BONE_MOST_MM = 60;
const K = config.clock.tickHz / config.clock.puppetStepHz;
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
type Row = { id: string; kind: string; action: string; since: number; touch: number; end: number; top: boolean; holdMm: number; boneMm: number; bone: string; carryMm: number; carryAt: number; done: boolean };

describe("Sal pays with his hand on the stack", () => {
  it(`night.first, seed ${process.env.SEED ?? 1987}: the hold and the drawn hand at the touch, the hold through the carry, the wrist's step`, async () => {
    const seed = Number(process.env.SEED ?? 1987);
    const MOST = Number(process.env.MOST_TICKS ?? 20000);
    await readTheList();
    const seated = await seatThree("rough");
    const sal = seated.men.Sal;
    const off = registerSalHandSteps(sal as never, config);
    const bones: THREE.Object3D[] = [];
    seated.bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
    const tipsAt = (o: THREE.Vector3) => payTips.at(o); const payTips = makePayTips(sal.root)!;
    const [upper, fore, hand] = ["upper_arm_R", "forearm_R", "hand_R"].map((n) => sal.root.getObjectByName(n)!) as [THREE.Object3D, THREE.Object3D, THREE.Object3D];
    const arm = { l1: [Infinity, -Infinity], l2: [Infinity, -Infinity], reach: 0, wrist: 0, wristAt: "" };
    const pS = new THREE.Vector3(), pE = new THREE.Vector3(), pW = new THREE.Vector3(), qF = new THREE.Quaternion(), qH = new THREE.Quaternion();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
    const world = night.engine.world as World;
    const rows = new Map<string, Row>();
    const v = new THREE.Vector3();
    const wristWas = new THREE.Vector3();
    let wasDrawn = -2;
    let drawUntil = -1;
    let wristMost = 0, wristAt = "", drawnTicks = 0, paymentMost = 0, paymentAt = "";
    let paidLastTick = false;
    const paidOrders: string[] = [];
    for (let n = 0; n < MOST && !(world.game as { over?: boolean }).over; n++) {
      night.engine.step(1);
      // Drawn as the page draws him: the world after its step, at the world's tick.
      const tick = world.tick;
      const list = world.things.list as Thing[];
      for (const t of list) {
        if (!t || t.kind !== "stack" || !t.data || t.data.mvSeat !== "Sal" || !PUSHES.has(String(t.data.mvKind)) || t.data.mvFromHand === true) continue;
        const key = `${t.id}@${String(t.data.mvFirst)}`;
        if (rows.has(key)) continue;
        const sm = stepsOnMove(list, t);
        if (!sm || sm.alone) continue;
        const end = sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo ? sm.move.cutAt : sm.steps.letGo;
        const top = dist(sm.move.from, sm.move.top ?? sm.move.from) < 1e-9;
        rows.set(key, { id: t.id, kind: sm.move.kind, action: `${sm.move.action}.${sm.move.variant}`, since: sm.move.actionSince, touch: sm.steps.touch, end, top, holdMm: NaN, boneMm: NaN, bone: "", carryMm: 0, carryAt: -1, done: false });
        drawUntil = Math.max(drawUntil, sm.steps.letGo + PAY.outTicks + 8);
        if (top) paidOrders.push(`${sm.move.kind} ${sm.move.action}.${sm.move.variant} of ${sm.move.of} since ${sm.move.actionSince}`);
      }
      // His payments are ordered a few ticks before their action begins (the stamp gets the action when it is written): drawn from the order on.
      const ordered = world.men.Sal.queue.length > 0 || PUSHES.has(world.men.Sal.action) || world.men.Sal.action === "ante" || world.men.Sal.action === "push a bet";
      if (ordered) drawUntil = Math.max(drawUntil, tick + 8);
      if (tick > drawUntil) continue;
      sal.drawAt(world, tick);
      sal.root.updateMatrixWorld(true);
      drawnTicks++;
      seated.bones.Sal.R.getWorldPosition(v);
      const paid = payHoldAt(list, tick - (tick - world.men.Sal.actionSince) % K, K);
      if (process.env.PAY_TRACE && (tick % K === world.men.Sal.actionSince % K || v.distanceTo(wristWas) > 0.060)) {
        const mm = (p: readonly number[]) => p.map((n) => (n * 1000).toFixed(1)).join(",");
        console.log("PAYSTEP", tick, world.men.Sal.action, world.men.Sal.variant, (v.distanceTo(wristWas) * 1000).toFixed(1),
          mm(v.toArray()), paid ? mm(paid.hold) : "off", paid?.share.toFixed(2), paid?.ids.join(","), paid?.under.length);
      }
      if (wasDrawn === tick - 1) {
        const mm = v.distanceTo(wristWas) * 1000;
        if (mm > wristMost) { wristMost = mm; wristAt = `tick ${tick}, ${world.men.Sal.action}.${world.men.Sal.variant} since ${world.men.Sal.actionSince}`; }
        if ((paid || paidLastTick) && mm > paymentMost) {
          paymentMost = mm;
          paymentAt = `tick ${tick}, ${world.men.Sal.action}.${world.men.Sal.variant} since ${world.men.Sal.actionSince}`;
        }
      }
      paidLastTick = !!paid;
      wristWas.copy(v);
      wasDrawn = tick;
      // His arm's own measures on every tick drawn: the two bones' lengths, how straight the elbow is, the wrist's turn from the forearm.
      upper.getWorldPosition(pS); fore.getWorldPosition(pE); hand.getWorldPosition(pW);
      const l1 = pS.distanceTo(pE) * 1000, l2 = pE.distanceTo(pW) * 1000;
      arm.l1 = [Math.min(arm.l1[0]!, l1), Math.max(arm.l1[1]!, l1)];
      arm.l2 = [Math.min(arm.l2[0]!, l2), Math.max(arm.l2[1]!, l2)];
      arm.reach = Math.max(arm.reach, (pS.distanceTo(pW) * 1000) / (l1 + l2));
      const bend = (fore.getWorldQuaternion(qF).angleTo(hand.getWorldQuaternion(qH)) * 180) / Math.PI;
      if (bend > arm.wrist) { arm.wrist = bend; arm.wristAt = `tick ${tick}, ${world.men.Sal.action}.${world.men.Sal.variant} since ${world.men.Sal.actionSince}`; }
      for (const r of rows.values()) {
        if (r.done) continue;
        const t = list.find((x) => x && x.id === r.id);
        const sm = t ? stepsOnMove(list, t) : null;
        if (!t || !sm || sm.alone || sm.steps.touch !== r.touch) { r.done = true; continue; }
        r.end = sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo ? sm.move.cutAt : sm.steps.letGo;
        if (tick > r.end) { r.done = true; continue; }
        if (tick === r.touch) {
          const d = drawnOnMove(world, t, tick);
          const at: Vec3 = d ? d.p : t.p;
          r.holdMm = dist(sm.steps.holdAt(tick), at) * 1000;
          let best = Infinity, name = "";
          for (const b of bones) { b.getWorldPosition(v); const dd = dist([v.x, v.y, v.z], at); if (dd < best) { best = dd; name = b.name; } }
          r.boneMm = best * 1000;
          r.bone = name;
        }
        // The carry, by the highest stack of the move: his drawn hold against the hold his giver says for it.
        if (r.top && tick >= r.touch && tick <= r.end) {
          // On his body's whole steps (he moves on no tick between; the stack goes by ticks): the ends of his fingers against the place his arm was asked for.
          const asked = (tick - sm.move.actionSince) % K === 0 && tick < (sm.move.actionUntil ?? Infinity) ? payHoldAt(list, tick, K) : null;
          const mm = asked && asked.share >= 1 && tipsAt(v) ? dist([v.x, v.y, v.z], asked.hold) * 1000 : 0;
          if (mm > r.carryMm) { r.carryMm = mm; r.carryAt = tick; }
        }
      }
    }
    off();
    seated.leave();
    const all = [...rows.values()].filter((r) => Number.isFinite(r.holdMm));
    const most = (xs: number[]) => (xs.length ? Math.max(...xs) : NaN);
    const tops = all.filter((r) => r.top);
    console.log(`MEASURED seed ${seed} to tick ${world.tick}, rough: Sal's stacks paid with a hand's steps ${all.length} in ${tops.length} payments (${[...new Set(tops.map((r) => r.action))].sort().join(", ")}); ticks drawn ${drawnTicks}`);
    console.log(`MEASURED at the touch: hold from the stack most ${most(all.map((r) => r.holdMm)).toFixed(1)} mm (bar ${STEPS.touchMostM * 1000}); nearest bone of his right hand most ${most(all.map((r) => r.boneMm)).toFixed(1)} mm (bar ${BONE_MOST_MM}); over a bar ${all.filter((r) => !(r.holdMm <= STEPS.touchMostM * 1000) || !(r.boneMm <= BONE_MOST_MM)).length} of ${all.length}`);
    const worstCarry = tops.slice().sort((a, b) => b.carryMm - a.carryMm)[0];
    console.log(`MEASURED in the carry (touch to the let go or the cut): the ends of his fingers from the place asked most ${most(tops.map((r) => r.carryMm)).toFixed(1)} mm${worstCarry ? ` (${worstCarry.action} since ${worstCarry.since}, tick ${worstCarry.carryAt})` : ""}`);
    console.log(`MEASURED his right wrist's longest step on a tick drawn: ${wristMost.toFixed(1)} mm (${wristAt}); bar ${BAR_MM}`);
    for (const r of all.filter((x) => !(x.holdMm <= STEPS.touchMostM * 1000) || !(x.boneMm <= BONE_MOST_MM)).slice(0, 12)) console.log(`FAR ${r.kind} ${r.action} since ${r.since} ${r.id}${r.top ? " (the highest)" : ""}: touch +${r.touch - r.since}, hold ${r.holdMm.toFixed(1)} mm, bone ${r.bone} ${r.boneMm.toFixed(1)} mm`);
    expect(all.length, "stacks of his paid with a hand's steps").toBeGreaterThan(3);
    expect(paymentMost, "the hand was drawn carrying money").toBeGreaterThan(0);
    expect(paymentMost, `payment or recovery over the wrist limit at ${paymentAt}`).toBeLessThanOrEqual(BAR_MM);
    expect(all.filter((r) => !(r.holdMm <= STEPS.touchMostM * 1000)).map((r) => `${r.id} since ${r.since} ${r.holdMm.toFixed(1)}`), "holds over the bar at the touch").toEqual([]);
    expect(all.filter((r) => !(r.boneMm <= BONE_MOST_MM)).map((r) => `${r.id} since ${r.since} ${r.bone} ${r.boneMm.toFixed(1)}`), "stacks with no bone of his hand at them on the touch tick").toEqual([]);
    console.log(`MEASURED his right arm on the ticks drawn (body file public/assets/men/sal-body.rough.glb): upper arm ${arm.l1[0]!.toFixed(3)} to ${arm.l1[1]!.toFixed(3)} mm, forearm ${arm.l2[0]!.toFixed(3)} to ${arm.l2[1]!.toFixed(3)} mm; the wrist from the shoulder at most ${(arm.reach * 100).toFixed(2)} % of the two (REACH.stretchMost ${REACH.stretchMost * 100} %); the hand's turn from the forearm at most ${arm.wrist.toFixed(1)} degrees (${arm.wristAt})`);
    // No bone of his arm is made longer and his elbow is never straight.
    expect(arm.l1[1]! - arm.l1[0]!, "his upper arm's length changed, mm").toBeLessThanOrEqual(0.01);
    expect(arm.l2[1]! - arm.l2[0]!, "his forearm's length changed, mm").toBeLessThanOrEqual(0.01);
    expect(arm.reach, "his wrist from his shoulder, of the two bones").toBeLessThanOrEqual(REACH.stretchMost + 1e-6);
  });
});
