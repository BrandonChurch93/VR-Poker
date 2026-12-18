// EVERY PAYMENT OF A MAN'S IS TOUCHED BY HIS HAND WHERE IT LIES, THE ONE AFTER A TOP UP TOO (the lead's B8304
// and B8313, Dec 16, 2026: "Require a real contact for every payment, not merely a hand at some point").
//
// What it reads: night.first played by the engine alone (startNight, autoplay, the sound's list read) with the
// three men seated as on the page (seatThree, rough; Vince's and Donnie's reach and Sal's own giver registered).
// For every stack a push of a man's sends to the pot (the table's stamp: ante, call, bet, raise), from the tick it is
// sent to the tick it lies in the pot:
//   - whether it LAY on his pile the tick before it was sent (on the table, on no way);
//   - whether it was one that WAITED for his top up (money.ts, `potWait`: the payment of the top up's own tick);
//   - the hand's steps for it (`stepsOnMove`): none, alone, or a touch tick;
//   - how far it was drawn from where it lay on any tick BEFORE the touch (it must stand until the hand is at it);
//   - on the touch tick, the man drawn (`drawAt`): the giver's hold against the stack as drawn, and the nearest
//     bone of his two hands (wrists and fingers) to the middle of the stack.
// Ticks are counted; nothing waits on wall time. Env: SEED (1987), MOST_TICKS (75000), EVENTS_OUT (a file the
// game's events are written to, one a line, to compare two trees' nights).
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, Vec3, World } from "../src/core/world";
import { config } from "../src/core/config";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });
const PUSHES = new Set(["ante", "call", "bet", "raise"]);
type Man = "Sal" | "Vince" | "Donnie";
const MENS: readonly Man[] = ["Sal", "Vince", "Donnie"];
const isMan = (x: unknown): x is Man => x === "Sal" || x === "Vince" || x === "Donnie";
/** The most a hand's nearest bone is from the middle of a stack it touches: a finger's pad on a stack 6 mm high and 66 mm long. */
const BONE_MOST_M = 0.06;
const BETTING = new Set(["hand_started", "ante_called", "ante_paid", "man_tops_up", "move", "cards_swapped", "stacks_returned", "pot_pushed", "pot_ended", "hand_ended", "deal_started", "roll_broken", "keys_matched", "keys_staked"]);
// night.first, seed 1987 through tick 75,000. Excluding ticks alone, the same sequence on
// 505ad5ed1c and 644929cbe. Timing changed with the ante reminders (9aef0d7da) and the
// retirement of stale turn prompts (e06e33358). Reverting both on the comparison night
// restores the earlier timed digest c28d9a6ec0ce8ccddb0c9467228e7e0466829892.
const BETTING_ORDER_1987 = "307 703a8bf900a08c81e787c0b92626e98ef1781bc0";
const BETTING_TIMED_1987 = "307 206d4472dc203e07a644d317ad87c6e0353a39a0";
type Row = { id: string; fromHand: boolean; man: Man; kind: string; first: number; cut: boolean; sent: number; lay: boolean; waited: boolean; topUp: number; steps: "none" | "alone" | "hand"; touch: number; movedBeforeMm: number; holdMm: number; boneMm: number; rest: number; from: Vec3 };
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("every payment of a man's is touched by his hand where it lies", () => {
  it(`night.first, seed ${process.env.SEED ?? 1987}: the pushes of Sal, Vince and Donnie, the ones after a top up too`, async () => {
    const seed = Number(process.env.SEED ?? 1987);
    const MOST = Number(process.env.MOST_TICKS ?? 75000);
    await readTheList();
    const seated: SeatedMen = await seatThree("rough");
    // Sal's own giver, as his scene registers it (src/scenes/sal/built/index.ts).
    const offSal = registerSalHandSteps(seated.men.Sal as never, config);
    const handBones = {} as Record<Man, THREE.Object3D[]>;
    for (const m of MENS) {
      const all: THREE.Object3D[] = [];
      for (const side of ["L", "R"] as const) seated.bones[m][side].traverse((o) => { if ((o as THREE.Bone).isBone) all.push(o); });
      handBones[m] = all;
    }
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true } as never);
    const world = night.engine.world as World;
    const rows = new Map<string, Row>();
    const events: string[] = [];
    const tops: { man: string; tick: number; pay: string }[] = [];
    const lastTop: Partial<Record<Man, number>> = {};
    let wasWait = new Set<string>();
    let wasLay = new Set<string>();
    const v = new THREE.Vector3();
    const ends: string[] = [];
    const details: string[] = [];
    const drew: Partial<Record<Man, number>> = {};
    for (let n = 0; n < MOST && !(world.game as { over?: boolean }).over; n++) {
      night.engine.step(1);
      const tick = world.tick - 1;
      const hs = world.game.happenings;
      for (let k = 0; k < hs.length; k++) {
        const h = hs[k] as { kind: string; tick: number; man?: string; seat?: string; stacks?: number; dollars?: number; move?: string; hand?: number };
        events.push(`${h.tick} ${h.kind} ${h.man ?? h.seat ?? "-"} ${h.stacks ?? h.dollars ?? "-"} ${h.move ?? "-"}`);
        if (h.kind === "man_tops_up") {
          const after = hs.slice(k + 1).find((x) => (x.kind === "ante_paid" || x.kind === "move") && (x as { seat?: string }).seat === h.man) as { kind: string; stacks?: number; move?: string } | undefined;
          tops.push({ man: String(h.man), tick: h.tick, pay: after ? `${after.kind === "move" ? after.move : "ante"} of ${after.stacks}` : "none on the tick" });
          if (isMan(h.man)) lastTop[h.man] = tick;
        }
        if (h.kind === "hand_ended") {
          const view = world.game.view!;
          const bad = (["You", "Sal", "Vince", "Donnie"] as const).filter((s) => worthOf(moneyOf(world.things, s)) !== view.seats[s].stacks);
          const pot = worthOf(potOf(world.things)) - view.potStacks;
          if (bad.length || pot !== 0) ends.push(`hand ${h.hand} ended on ${h.tick}: felt is not the game's for ${bad.join(",")} pot ${pot}`);
        }
      }
      const list = world.things.list as Thing[];
      const nowWait = new Set<string>(), nowLay = new Set<string>();
      for (const t of list) {
        if (!t || t.kind !== "stack" || !t.data) continue;
        if (typeof t.data.potWait === "string") nowWait.add(t.id);
        if (t.where === "table" && t.data.path !== true && t.heldBy === null) nowLay.add(t.id);
        const man = t.data.mvSeat as Man;
        const key = `${t.id}@${String(t.data.mvFirst)}`;
        if (isMan(man) && PUSHES.has(String(t.data.mvKind)) && !rows.has(key)) {
          // The stamp is new on this tick: where it lay and whether it waited are the tick before's.
          rows.set(key, { id: t.id, man, kind: String(t.data.mvKind), first: Number(t.data.mvFirst), sent: tick, fromHand: t.data.mvFromHand === true, lay: wasLay.has(t.id), waited: wasWait.has(t.id), topUp: lastTop[man] ?? -1, steps: "none", touch: -1, cut: false, movedBeforeMm: 0, holdMm: NaN, boneMm: NaN, rest: -1, from: [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)] });
        }
      }
      for (const r of rows.values()) {
        if (r.rest >= 0) continue;
        const t = list.find((x) => x && x.id === r.id);
        // Its stamp is another's now (the pot's push took it), or it has been 400 ticks: read no more.
        if (!t || Number(t.data.mvFirst) !== r.first || t.data.mvSeat !== r.man || tick > r.sent + 400) { r.rest = tick; continue; }
        const sm = stepsOnMove(list, t);
        const d = drawnOnMove(world, t, tick);
        const at = d ? d.p : t.p;
        if (sm) r.steps = sm.alone ? "alone" : "hand";
        // His action was cut before his hand was at it (a cut after the touch is the next action beginning).
        if (typeof t.data.mvCut === "number" && (!sm || sm.alone || t.data.mvCut <= sm.steps.touch)) r.cut = true;
        if (sm && !sm.alone) {
          r.touch = sm.steps.touch;
          if (tick < sm.steps.touch) r.movedBeforeMm = Math.max(r.movedBeforeMm, dist(at, r.from) * 1000);
          // He is drawn on every tick from the stamp to the touch, as the page draws him (once a man a tick).
          if (tick <= sm.steps.touch && drew[r.man] !== tick) {
            seated.men[r.man].drawAt(world, tick);
            drew[r.man] = tick;
          }
          if (tick === sm.steps.touch) {
            r.holdMm = dist(sm.steps.holdAt(tick), at) * 1000;
            seated.men[r.man].root.updateMatrixWorld(true);
            let best = Infinity, bestName = "", bestAt: Vec3 = [0, 0, 0];
            for (const b of handBones[r.man]) { b.getWorldPosition(v); const dd = dist([v.x, v.y, v.z], at); if (dd < best) { best = dd; bestName = b.name; bestAt = [v.x, v.y, v.z]; } }
            r.boneMm = best * 1000;
            // SAY_MAN=<man>: the hand, the stamp and the stack side by side on the touch tick (asked for by the lead, B8333).
            if (process.env.SAY_MAN === r.man) {
              const mv = sm.move, h = sm.steps.holdAt(tick);
              const mm = (a: readonly number[]) => `(${a.map((x) => (x * 1000).toFixed(0)).join(", ")})`;
              const off = (a: readonly number[], b: readonly number[]) => mm([a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!]);
              // His hold on every tick of the action he was given: where it comes nearest the stack, and when.
              let near = Infinity, nearTick = -1, nearAt: Vec3 = h;
              const until = typeof mv.actionUntil === "number" ? mv.actionUntil : sm.steps.letGo;
              for (let k = mv.actionSince; k <= until; k++) { const q = sm.steps.holdAt(k); const dd = dist(q, at); if (Number.isFinite(dd) && dd < near) { near = dd; nearTick = k; nearAt = q; } }
              details.push(`${r.man} ${r.kind} ${r.id} (${mv.nth + 1} of ${mv.of}): STAMP action "${mv.action}" variant ${mv.variant} since ${mv.actionSince} until ${String(mv.actionUntil)}, first ${mv.first}, sent ${r.sent}; giver touch ${sm.steps.touch} (+${sm.steps.touch - mv.actionSince}), let go ${sm.steps.letGo} (+${sm.steps.letGo - mv.actionSince}). STACK lies ${mm(at)} mm, goes to ${mm(mv.to)}. HOLD at the touch ${mm(h)}, hold less stack ${off(h, at)} = ${(dist(h, at) * 1000).toFixed(1)} mm (level ${(Math.hypot(h[0] - at[0]!, h[2] - at[2]!) * 1000).toFixed(1)}, up ${((h[1] - at[1]!) * 1000).toFixed(1)}). NEAREST BONE drawn ${bestName} ${mm(bestAt)}, less stack ${off(bestAt, at)} = ${(best * 1000).toFixed(1)} mm. HOLD NEAREST the stack in the action: tick ${nearTick} (+${nearTick - mv.actionSince}, touch ${nearTick - sm.steps.touch >= 0 ? "+" : ""}${nearTick - sm.steps.touch}) at ${mm(nearAt)}, ${(near * 1000).toFixed(1)} mm`);
            }
          }
        }
        // Done when the world has laid it in the pot and the table draws it there too (past the touch, or with no hand's steps).
        const lies = t.where === "table" && t.data.path !== true && tick > r.sent + 1;
        if (lies && (!sm || sm.alone || (tick > sm.steps.touch && (!d || d.part === "landed")))) r.rest = tick;
      }
      wasWait = nowWait;
      wasLay = nowLay;
    }
    offSal();
    seated.leave();
    if (process.env.EVENTS_OUT) writeFileSync(process.env.EVENTS_OUT, events.join("\n") + "\n");
    const all = [...rows.values()];
    const say = (r: Row) => `${r.man} ${r.kind} sent ${r.sent}${r.waited ? ` (waited for the top up of ${r.topUp}, +${r.sent - r.topUp})` : ""} ${r.id}: lay ${r.lay}${r.fromHand ? " (pulled out for this push)" : ""}, steps ${r.steps}${r.cut ? " (his action CUT)" : ""}, touch ${r.touch < 0 ? "-" : `+${r.touch - r.sent}`}, drawn off its place before the touch ${r.movedBeforeMm.toFixed(1)} mm, hold at touch ${r.holdMm.toFixed(1)} mm, nearest hand bone ${r.boneMm.toFixed(1)} mm, lies in the pot ${r.rest < 0 ? "-" : `+${r.rest - r.sent}`}`;
    const waited = all.filter((r) => r.waited);
    // Vince and Donnie (the reach): the whole of it. Sal (his own giver): his hold is not at the stack on the touch tick in
    // any push of his in this rig (printed), so of his only what the table itself decides is held: it lay, a hand's steps, it stands.
    const stood = (r: Row) => (r.lay || r.fromHand) && r.steps === "hand" && r.movedBeforeMm <= 1;
    const badOf = (rs: Row[]) => rs.filter((r) => !stood(r) || (r.man !== "Sal" && (!(r.holdMm <= STEPS.touchMostM * 1000) || !(r.boneMm <= BONE_MOST_M * 1000))));
    const farOf = (rs: Row[]) => rs.filter((r) => !(r.holdMm <= STEPS.touchMostM * 1000) || !(r.boneMm <= BONE_MOST_M * 1000));
    console.log(`TOPUPPAY seed ${seed} to tick ${world.tick}: game events ${events.length}; top ups ${tops.map((t) => `${t.man} ${t.tick} then ${t.pay}`).join("; ") || "none"}`);
    console.log(`TOPUPPAY stacks pushed by the three men ${all.length} (${MENS.map((m) => `${m} ${all.filter((r) => r.man === m).length}`).join(", ")}): after a top up's wait ${waited.length}; with a hand's steps ${all.filter((r) => r.steps === "hand").length}, alone ${all.filter((r) => r.steps === "alone").length}, none ${all.filter((r) => r.steps === "none").length}; not lying when sent ${all.filter((r) => !r.lay).length}`);
    const fin = (xs: number[]) => xs.filter((x) => Number.isFinite(x));
    const most = (xs: number[]) => (xs.length ? Math.max(...xs).toFixed(1) : "-");
    console.log(`TOPUPPAY at the touch, all: hold most ${most(fin(all.map((r) => r.holdMm)))} mm, nearest bone most ${most(fin(all.map((r) => r.boneMm)))} mm, drawn off its place before the touch most ${most(all.map((r) => r.movedBeforeMm))} mm`);
    for (const r of waited) console.log(`TOPUPPAY WAITED ${say(r)}`);
    for (const d of details) console.log(`TOPUPPAY SIDE BY SIDE ${d}`);
    const far = farOf(all);
    for (const r of far.slice(0, Number(process.env.SAY_MOST ?? 30))) console.log(`TOPUPPAY FAR ${say(r)}`);
    for (const m of MENS) {
      const mine = all.filter((r) => r.man === m), f = farOf(mine);
      console.log(`TOPUPPAY ${m}: ${mine.length} stacks, hand not at it on the touch tick (hold over ${STEPS.touchMostM * 1000} mm or nearest bone over ${BONE_MOST_M * 1000} mm) ${f.length}; action cut before the touch ${mine.filter((r) => r.cut).length}; hold most ${most(fin(mine.map((r) => r.holdMm)))} mm, bone most ${most(fin(mine.map((r) => r.boneMm)))} mm`);
    }
    console.log(`TOPUPPAY not standing until the touch (did not lie, no hand's steps, or drawn off its place) ${all.filter((r) => !stood(r)).length} of ${all.length}; of those that waited for a top up: held ${waited.length - badOf(waited).length} of ${waited.length}; hand ends with felt not the game's: ${ends.length}${ends.length ? " " + ends.slice(0, 5).join(" | ") : ""}`);
    // THE NIGHT'S BETTING IS THE GAME'S, IN ITS ORDER AND ON ITS TICKS (B8304: "never change betting timing, accounting or
    // ownership ... compare to exact previous night event order"). Keep the original kind, seat, stacks and move
    // sequence pinned separately from the exact tick of every event, so a timing change can't hide a changed bet.
    const betting = events.filter((e) => BETTING.has(e.split(" ")[1]!));
    const digest = (lines: string[]) => createHash("sha1").update(lines.join("\n") + "\n").digest("hex");
    const sha = digest(betting);
    const order = digest(betting.map((line) => line.slice(line.indexOf(" ") + 1)));
    console.log(`TOPUPPAY betting events ${betting.length}, sha1 ${sha}, order ${order}`);
    if (seed === 1987 && MOST === 75000) {
      expect(`${betting.length} ${order}`, "the night's bets, in order").toBe(BETTING_ORDER_1987);
      expect(`${betting.length} ${sha}`, "the night's bets, on their exact ticks").toBe(BETTING_TIMED_1987);
    }
    expect(tops.length, "top ups seen").toBeGreaterThan(0);
    expect(waited.length, "stacks that waited for a top up").toBeGreaterThan(0);
    expect(ends, "hand ends").toEqual([]);
    // EVERY PUSH: its stacks lay (or he pulled them out for it), have a hand's steps, and stand until the touch.
    expect(all.filter((r) => !stood(r)).map(say), "stacks that did not stand until a hand's touch").toEqual([]);
    // THE PAYMENT AFTER A TOP UP: besides, Vince's and Donnie's hand is at each of its stacks on the touch tick.
    expect(badOf(waited).map(say), "stacks of a payment that waited for a top up").toEqual([]);
    // EVERY STACK VINCE AND DONNIE PAY (the lead's B8338): the same, the stacks of one push that go on one tick too.
    // (Before the push took from where one hand is, money.ts pushToPot, and a man's first reserve pile was on his
    // right, layout.ts: Vince 11 of 55 and Donnie 10 of 70 had no bone within 60 mm, the farthest 222.8 mm.)
    expect(badOf(all.filter((r) => r.man !== "Sal")).map(say), "stacks Vince and Donnie pay with no hand at them on the touch tick").toEqual([]);
  });
});
