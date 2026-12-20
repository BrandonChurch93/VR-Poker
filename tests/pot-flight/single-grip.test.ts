import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { landingTickOf, placeOnMove, STEPS } from "../../src/scenes/table/handsteps";
import { qLying } from "../../src/scenes/table/kinds";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";
import { clearThrough, overlap, propContact, type Box } from "./geometry";

// These two calls leave as one legal column each. The two earlier calls
// with coincident centers IN the hand are a separate, unresolved defect.
const calls = [["stack.Donnie.39", "stack.Sal.1"], ["stack.Sal.5", "stack.Sal.13"]];
for (const tier of ["rough", "film"] as const) it("Vince: single-grip reserve calls after release, " + tier, async () => {
  await readTheList();
  const seated = await seatThree(tier);
  const off = registerSalHandSteps(seated.men.Sal as never, config);
  const { engine } = startNight({ preset: "night.first", mode: "capture", seed: 93, autoplay: true });
  const hz = config.clock.tickHz;
  const hits: string[] = [], swept: string[] = [], props: string[] = [], held: string[] = [];
  try {
    for (const ids of calls) {
      let release = -1;
      const ends = new Map<string, number>(), targets = new Map<string, THREE.Vector3>();
      let previous = new Map<string, Box>();
      const incoming = new Map<string, number>();
      while (!engine.world.game.over) {
        const w = engine.step(1), tick = w.tick, list = w.things.list;
        if (release < 0) {
          const first = list.find(o => o.id === ids[0] && o.data.mvSeat === "Vince" && o.data.mvKind === "call" &&
            o.data.mvNth === 0 && o.data.mvOf === 2 && typeof o.data.mvSince === "number");
          if (!first || !list.some(o => o.id === ids[1] && o.data.mvSince === first.data.mvSince &&
            o.data.mvSeat === "Vince" && o.data.mvNth === 1)) continue;
          const on = stepsOnMove(list, first);
          if (!on || on.alone) continue;
          release = on.steps.letGo;
          const mate = stepsOnMove(list, list.find(o => o.id === ids[1])!)!;
          expect(mate.steps.touch).toBe(on.steps.touch);
          expect(mate.steps.letGo).toBe(release);
          expect(tick).toBeLessThan(on.steps.touch);
        }
        const pair = ids.map(id => list.find(o => o.id === id)!);
        const frame = new Map<string, Box>();
        const state = () => JSON.stringify([w.game, list.filter(o => o.kind === "stack" || o.kind === "roll")]);
        const before = state();
        for (const o of tick < release ? pair : list) {
          if (o.where === "away") continue;
          const d = drawnOnMove(w, o, tick);
          if (d?.hidden || !d && o.where === "man") continue;
          const b = { id: o.id, center: new THREE.Vector3(...(d?.p ?? o.p)), turn: new THREE.Quaternion(...(d?.q ?? o.q)) };
          frame.set(o.id, b);
          if (!pair.includes(o)) continue;
          if (tick <= release) {
            const on = stepsOnMove(list, o)!;
            expect(on.move.cutAt).toBeNull();
            expect(d?.p).toEqual(placeOnMove(on.move, on.steps, tick, hz).p);
            if (tick === release) {
              ends.set(o.id, landingTickOf(on.move, on.steps, hz));
              targets.set(o.id, new THREE.Vector3(...on.move.to));
            }
          } else if (tick < ends.get(o.id)!) {
            expect(d?.part).toBe("goes");
            const u = (tick - release) / (ends.get(o.id)! - release);
            const yaw = Number(o.data.fromYaw);
            const diff = Number(o.data.toYaw) - yaw;
            const turn = Math.atan2(Math.sin(diff), Math.cos(diff));
            const expected = new THREE.Quaternion(...qLying(yaw + turn * (1 - (1 - u) ** 2), true));
            expect(b.turn.angleTo(expected)).toBeLessThan(1e-6);
          } else {
            expect(!d || d.part === "landed").toBe(true);
            expect(b.center.distanceTo(targets.get(o.id)!)).toBeLessThan(1e-6);
          }
          const prior = previous.get(o.id);
          if (!prior) continue;
          const step = b.center.distanceTo(prior.center);
          expect(step).toBeLessThanOrEqual(STEPS.stepMostM);
          if (tick === release) incoming.set(o.id, step);
          if (tick === release + 1) expect(step).toBeLessThanOrEqual(incoming.get(o.id)!);
        }
        for (const [i, member] of pair.entries()) {
          const a = frame.get(member.id)!;
          expect(a).toBeDefined();
          for (const o of tick < release ? pair : list) {
            const b = frame.get(o.id);
            if (!b || pair.indexOf(o) >= i) continue;
            const tag = tick + " " + member.id + " / " + o.id;
            if (o.kind === "stack") {
              if (overlap(a, b)) (tick <= release ? held : hits).push(tag);
              if (tick > release && previous.has(o.id) &&
                !clearThrough(previous.get(a.id)!, previous.get(b.id)!, a, b)) swept.push(tag);
            } else if (tick > release && propContact(a, b, o)) props.push(tag);
          }
        }
        for (const o of pair.reverse()) {
          const again = drawnOnMove(w, o, tick), box = frame.get(o.id)!;
          expect(again?.p ?? o.p).toEqual(box.center.toArray());
          expect(again?.q ?? o.q).toEqual(box.turn.toArray());
        }
        expect(state()).toBe(before);
        previous = frame;
        if (ends.size === 2 && tick === Math.max(...ends.values())) break;
      }
      console.log({ tier, ids, release, ends, incoming });
      expect(ends.size).toBe(2);
      expect(engine.world.tick).toBe(Math.max(...ends.values()));
    }
    expect({ held, hits, swept, props }).toEqual({ held: [], hits: [], swept: [], props: [] });
  } finally { off(); seated.leave(); }
}, 300_000);
