// B14812: full registration; identify the payment rather than seeking
// to a tick. Neither the stamp nor a synthetic hand move drives this.
import { expect, it } from "vitest";
import { Quaternion, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing } from "../../src/core/world";
import { watchSeat } from "../../src/hands/watch-seat";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { REACH } from "../../src/scenes/men/reach";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { hasGiver, landingTickOf } from "../../src/scenes/table/handsteps";
import { kindOf } from "../../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { halfOf, tipped } from "../../src/scenes/table/things";
import { TABLE } from "../../src/scenes/table/layout";
import { readTheList } from "../../src/sound/testing/listread";
import { type Box, clearThrough, depth, height, outlinesMeet, overlap, skinOf, width } from "../donnie-rail-clear/geometry";

// The ordinary table-prop test from B14790, independent of GLB witnesses.
const contact = (a: Box, b: Box, o: Thing) => {
  if (Math.abs(a.center.y - b.center.y) >= height / 2 + halfOf(o) - 1e-9) return false;
  const { shape, size } = kindOf(o.kind);
  if (shape !== "disc" && !tipped(o)) return outlinesMeet(a, b, size[0], size[2]);
  const p = b.center.clone().sub(a.center).applyQuaternion(a.turn.clone().invert());
  const r = Math.hypot(Math.max(0, Math.abs(p.x) - width / 2), Math.max(0, Math.abs(p.z) - depth / 2));
  return r < (tipped(o) ? Math.hypot(size[1], size[2]) : size[0]) / 2 - 1e-9;
};
const events = [
  [15, "stack.Donnie.6", "stack.Sal.14"],
  [17, "stack.You.12", "stack.Donnie.12"],
  [19, "stack.Donnie.39", "stack.Sal.1"],
  [20, "stack.Sal.5", "stack.Sal.13"],
] as const;

for (const tier of ["rough", "film"] as const) it("Vince: four two-stack reserve calls through release, " + tier, async () => {
  await readTheList();
  const seat = await seatThree(tier);
  const off = registerSalHandSteps(seat.men.Sal as Parameters<typeof registerSalHandSteps>[0], config);
  try {
    expect([hasGiver("Vince"), hasGiver("Donnie"), hasGiver("Sal")]).toEqual([true, true, true]);
    const { engine } = startNight({ preset: "night.first", seed: 93, mode: "capture", autoplay: true });
    const w = engine.world, man = seat.men.Vince, skin = skinOf(man.root);
    const k = config.clock.tickHz / config.clock.puppetStepHz;
    const failures: Record<string, number> = {}, first: Record<string, unknown> = {};
    const check = (ok: boolean, what: string, details?: unknown) => {
      if (ok) return;
      failures[what] = (failures[what] ?? 0) + 1;
      first[what] ??= [w.tick, details];
    };
    const rows = [];
    for (const [hand, upper, lower] of events) {
      let pair: Thing[] = [], touch = 0, release = 0, since = 0, held = 0, rollTicks = 0;
      let wrist = 0, stride = 0, hold = 0, pad = 0, gapError = 0, watchDistance = Infinity;
      const wrists = new Map<number, Vector3>(), incoming = [0, 0], landed: number[] = [];
      let last: Box[] = [];
      while (!w.game.over) {
        engine.step(1);
        const t = w.tick, list = w.things.list;
        if (!pair.length) {
          if (w.game.view?.handNumber !== hand) continue;
          const found = list.filter(o => o.data.mvSeat === "Vince" && o.data.mvKind === "call" &&
            o.data.mvOf === 2 && typeof o.data.mvSince === "number" && (o.id === upper || o.id === lower))
            .sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
          if (found.length !== 2 || !stepsOnMove(list, found[0]!)) continue;
          expect(found.map(o => o.id)).toEqual([upper, lower]);
          pair = found;
          since = Number(pair[0]!.data.mvSince);
          const steps = stepsOnMove(list, pair[0]!)!.steps;
          touch = steps.touch; release = steps.letGo;
          expect(t).toBeLessThan(touch - k);
        }
        man.drawAt(w, t); man.root.updateMatrixWorld(true);
        const joint = seat.bones.Vince.R.getWorldPosition(new Vector3());
        for (const old of [t - 1, t - k]) if (wrists.has(old)) wrist = Math.max(wrist, joint.distanceTo(wrists.get(old)!));
        wrists.set(t, joint);
        if (t < touch - 1) continue;
        const frame: Box[] = [];
        const watch = new Vector3(...watchSeat(w.hands.left.wrist).p);
        const rides = t >= touch && t <= release, pads = rides ? skin() : [];
        for (const [i, o] of pair.entries()) {
          const d = drawnOnMove(w, o, t);
          const b = { id: o.id, center: new Vector3(...(d?.p ?? o.p)), turn: new Quaternion(...(d?.q ?? o.q)) };
          frame.push(b);
          const prev = last[i], step = prev ? prev.center.distanceTo(b.center) : 0;
          stride = Math.max(stride, step);
          if (rides) {
            const on = stepsOnMove(list, o)!;
            expect([o.data.mvSince, o.data.mvNth, o.data.mvOf, o.data.mvSeat, o.data.mvKind, o.owner, o.data.spot])
              .toEqual([since, i, 2, "Vince", "call", null, "pot"]);
            expect([d?.part, d?.hidden, !!on.alone, on.steps.touch, on.steps.letGo]).toEqual(["rides", false, false, touch, release]);
            pad = Math.max(pad, Math.min(...pads.map(p => p.distanceTo(b.center))));
            hold = Math.max(hold, b.center.distanceTo(new Vector3(...on.steps.holdAt(t))));
            watchDistance = Math.min(watchDistance, watch.distanceTo(b.center));
            if (t === release) {
              incoming[i] = step;
              landed.push(landingTickOf(on.move, on.steps, config.clock.tickHz));
              check(b.center.clone().sub(prev!.center).dot(new Vector3(...on.move.to).sub(b.center)) > 0, "shove direction", b.id);
            }
          }
          if (t === release + 1) check(step <= incoming[i]!, "free acceleration", b.id);
        }
        if (rides) {
          held++;
          const [a, b] = frame as [Box, Box];
          check(!overlap(a, b) && Math.abs(a.center.y - b.center.y - height) < 5e-8, "layers");
          check(clearThrough(last[0]!, last[1]!, a, b), "pair sweep");
          const inv = a.turn.clone().invert();
          const over = pads.map(p => p.sub(a.center).applyQuaternion(inv)).filter(p => Math.abs(p.x) <= width / 2 && Math.abs(p.z) <= depth / 2);
          const gap = Math.min(...over.map(p => p.y)) - height / 2;
          check(Math.abs(gap - REACH.clearM) < 5e-6, "pad gap", gap);
          gapError = Math.max(gapError, Math.abs(gap - REACH.clearM));
          if (t === release) check(Math.abs(b.center.y - height / 2 - TABLE.feltY) < 5e-7, "release above felt");
          for (const other of list) {
            if (pair.includes(other) || other.where === "away") continue;
            const d = drawnOnMove(w, other, t);
            if (d?.hidden || (!d && other.where === "man")) continue;
            if (other.id === "roll.Vince.0") rollTicks++;
            const box = { id: other.id, center: new Vector3(...(d?.p ?? other.p)), turn: new Quaternion(...(d?.q ?? other.q)) };
            for (const stack of frame) check(!(other.kind === "stack" ? overlap(stack, box) : contact(stack, box, other)),
              other.kind + " contact", [stack.id, other.id]);
          }
        }
        last = frame;
        if (t >= release + k) break;
      }
      expect(pair.length).toBe(2);
      expect(held).toBe(release - touch + 1);
      expect(rollTicks).toBe(held);
      check(Math.max(wrist, stride) <= REACH.stepMostM, "step", [wrist, stride]);
      check(Math.max(pad, hold) <= 0.03, "grip", [pad, hold]);
      rows.push({ hand, upper, lower, since, touch, release, landed, held, rollTicks, wrist, stride, pad, hold, gapError, watchDistance });
    }
    console.log("VINCE_HELD", JSON.stringify({ tier, rows, failures, first }));
    expect(failures).toEqual({});
  } finally { off(); seat.leave(); }
}, 600_000);
