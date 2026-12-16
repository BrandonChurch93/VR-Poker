// One game order deals to one seat, not to the first N seats of a deal round.
// Check independently against the names and keys in the seated body record.
import { Vector3 } from "three";
import { expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Vec3 } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { performanceAt } from "../src/scenes/sal/built/played";
import record from "../src/scenes/sal/built/record.seated.film.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { handStepsOf, landingTickOf, placeOnMove, STEPS, type HandMove } from "../src/scenes/table/handsteps";
import { placeOf, rowPlace, TABLE } from "../src/scenes/table/layout";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const since = 120;
const deck = placeOf("deck").at;
const from: Vec3 = [deck[0], TABLE.feltY + 0.005, deck[1]];
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

for (const tier of ["rough", "film"] as const) it(tier + ": every replacement comes off the correct hand for its seat, once, and none for a pat", async () => {
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const world = emptyWorld(config, 1987);
  const wrists = ["L", "R"].map((side) => man.root.getObjectByName("hand_" + side)!);
  const p = new Vector3();
  let checked = 0, touch = 0, jump = 0, wrist = 0, releaseError = 0, recovery = 0, transitions = 0;
  let high = "", recoveryHigh = "";
  try {
    for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) for (let count = 0; count <= config.game.maxSwap; count++) {
      const action = seat === "Sal" ? "dealer draws" : "deal the draw";
      const args = seat === "Sal" ? [count] : [seat, count];
      const def = ACTIONS[action]!;
      const variant = def.variantOf!(args);
      const duration = Math.floor(Math.round(def.seconds(args) * config.clock.tickHz) / K) * K;
      const s = { ...world.men.Sal, action, variant, actionSince: since, actionUntil: since + duration, args };
      world.men.Sal = s;
      const at = (offset: number) => performanceAt(s, since + offset, K, man.names);
      const name = at(0).name;
      const file = record.actions.performances.find((r) => r.name === name)!;
      const last: Vector3[] = [];
      const times: number[] = [];
      for (let t = 0; t < duration; t += K) {
        const now = at(t);
        expect(at(t + K - 1)).toEqual(now);
        expect(now.name).toBe(name);
        if (!count) {
          expect(name).toBe("sal.action.check.1");
          continue;
        }
        expect(name).toMatch(/^sal\.action\.deal-the-draw\.[123]$/);
        const leaf = file.cardLeaves?.find((row) => row.step === now.step);
        if (leaf) {
          expect(leaf.to).toBe(seat);
          expect(leaf.node).toBe("sal_hold_R");
          times.push(since + t);
        }
        world.tick = since + t;
        man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        wrists.forEach((bone, i) => {
          bone.getWorldPosition(p);
          if (last[i] && p.distanceTo(last[i]!) > wrist) {
            wrist = p.distanceTo(last[i]!);
            high = seat + "/" + count + " step " + (t / K) + " " + bone.name;
          }
          last[i] = p.clone();
        });
      }
      expect(times).toHaveLength(count);
      // Start a new idle at pickup, in the peel, on each release and at
      // the real end. The first mix has to remember this seat and beat,
      // even when You and Vince use the very same source file.
      if (count) for (const cut of new Set([since + 6 * K, times[0]!, ...times.map(t => t + K), since + duration])) {
        const prev = { action, variant, since, line: null, lineSince: -1, span: duration };
        world.men.Sal = s;
        world.tick = cut - K;
        man.drawAt(world, world.tick);
        const before = wrists.map((bone) => bone.getWorldPosition(new Vector3()));
        const expected = at(cut - since - K);
        world.men.Sal = { ...s, action: "idle", variant: 0, args: [], actionSince: cut, actionUntil: cut + 200, before: prev, befores: [prev] };
        for (let j = 0; j <= 10; j++) {
          world.tick = cut + j * K;
          const result = man.drawAt(world, world.tick);
          if (!j) expect(result.mix?.base).toEqual(expected);
          wrists.forEach((bone, i) => {
            bone.getWorldPosition(p);
            const gap = p.distanceTo(before[i]!);
            if (gap > recovery) {
              recovery = gap;
              recoveryHigh = seat + "/" + count + " cut " + ((cut - since) / K) + " recovery " + j + " " + bone.name;
            }
            if (process.env.TRACE_DRAW && gap > 0.057) {
              console.log("RETURN", seat, count, (cut - since) / K, j, bone.name, (gap * 1000).toFixed(1),
                before[i]!.toArray().map(n => Math.round(1000 * n)), p.toArray().map(n => Math.round(1000 * n)));
            }
            before[i]!.copy(p);
          });
          transitions++;
        }
        world.men.Sal = s;
      }
      for (let nth = 0; nth < count; nth++) {
        const dest = rowPlace(seat, nth);
        const move: HandMove = {
          seat: "Sal", thing: "draw." + seat + "." + count + "." + nth, thingKind: "card",
          action, variant, actionSince: since, kind: "deal", first: since - 2, nth, of: count,
          from, to: [dest[0], TABLE.feltY + 0.002, dest[1]], cutAt: null,
        };
        const steps = handStepsOf(move)!;
        expect(steps.touch).toBe(since + file.held[file.heldNames.indexOf("deck_pick")]! * K);
        expect(steps.letGo).toBe(times[nth]);
        const lands = landingTickOf(move, steps, config.clock.tickHz);
        touch = Math.max(touch, distance(steps.holdAt(steps.touch), from));
        let prev = from;
        for (let tick = move.first; tick <= lands; tick++) {
          const spot = placeOnMove(move, steps, tick, config.clock.tickHz).p;
          if (tick <= steps.touch) expect(distance(spot, from)).toBeLessThan(1e-9);
          jump = Math.max(jump, distance(prev, spot));
          if (tick === steps.letGo) {
            // A cold seek to each release must give exactly the same key as a walk.
            world.tick = tick;
            man.drawAt(world, tick);
            man.root.updateMatrixWorld(true);
            man.body.holds.R.getWorldPosition(p);
            releaseError = Math.max(releaseError, p.distanceTo(new Vector3(...spot)));
            expect(at(tick - since).step).toBe(file.cardLeaves!.find((l) => l.to === seat)!.step);
            checked++;
          }
          prev = spot;
        }
        expect(distance(prev, move.to)).toBeLessThan(1e-9);
      }
    }
    console.log("MEASURED", tier, checked, "releases,", transitions, "steps of recovery. Max mm: touch, card, wrist, release, recovery", ...[touch, jump, wrist, releaseError, recovery].map((x) => +(x * 1000).toFixed(3)), high);
    expect(checked).toBe(24);
    expect(touch).toBeLessThanOrEqual(STEPS.touchMostM);
    expect(jump).toBeLessThanOrEqual(STEPS.stepMostM + 1e-9);
    expect(releaseError).toBeLessThanOrEqual(STEPS.touchMostM);
    expect(wrist, high).toBeLessThanOrEqual(0.06);
    expect(recovery, recoveryHigh).toBeLessThanOrEqual(0.06);
  } finally {
    off();
    man.dispose();
  }
}, 180_000);
