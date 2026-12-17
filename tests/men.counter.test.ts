// The last answer does not start on the H2 line. It has to LAND first.
// Play actual incidents through the joined tick order, then read both rigs.
import { beforeAll, describe, expect, it } from "vitest";
import { Object3D, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import type { Head } from "../src/faces/head";
import { mouthOf } from "../src/scenes/men/holds.tool";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { presetOfGag } from "../src/shop/gags";
import { KEPT, keptAt } from "../src/shop/kept";
import { RETURNS } from "../src/shop/returns";
import { readTheList } from "../src/sound/testing/listread";

const vec = (o: Object3D) => o.getWorldPosition(new Vector3());
const night = (man: string) => startNight({ preset: presetOfGag("temper." + man.toLowerCase() + ".3") });
beforeAll(async () => { await readTheList(); }, 90_000);

describe("the answer between the incident and the words of the last step", () => {
  for (const tier of ["rough", "film"] as const) {
    it(tier + ": a real catch and return, stepped and sought, without a moving camera", async () => {
      const seats = await seatThree(tier, false);
      try {
        for (const man of ["Donnie", "Vince"] as const) {
          const { engine, set } = night(man);
          const w = engine.world, m = seats.men[man];
          const home = structuredClone(w.hands.head);
          const hands = seats.bones[man];
          let started = -1, impact = -1, contact = Infinity, worst = 0, at = "", lip = 0, seen = 0;
          let prior: Vector3[] = [], saved: World | undefined, tip: Vector3 | undefined;
          let word = -1, finished = -1, back = -1, first = -1, held = 0;
          const id = man === "Vince" ? "H2.05" : "H2.07";
          const camera = "use.camera.shot.vince";
          let lastWarning = -1, firstFree = -1;
          // Vince's actual flash and its line can now follow the first deal.
          for (let frame = 0; frame < (man === "Vince" ? 490 : 340); frame++) {
            for (let t = 0; t < 4; t++) {
              const shopTick = w.tick;
              engine.step(1);
              if (man !== "Donnie" || firstFree >= 0) continue;
              // Observe the step-two warning independently of the return.
              // The men pose before the shop runs, on the same engine tick.
              const g = w.men.Donnie.gesture;
              if (g?.id === "H2.06" && g.since != null && !g.done) {
                lastWarning = shopTick;
                expect(w.shop.returns?.length ?? 0).toBe(0);
              } else if (lastWarning >= 0) firstFree = shopTick;
            }
            const s = w.men[man], r = s.counter;
            for (const l of w.talk.speaking) {
              if (l.lineId === id) word = l.startTick;
              if (l.lineId === "G3.15") finished = l.cutTick ?? l.endTick;
            }
            if (w.tick < (man === "Donnie" ? 512 : 980) || back > 0) continue;
            const draw = m.drawAt(w, w.tick) as { order: string[] };
            const joints = [vec(hands.L), vec(hands.R)];
            joints.forEach((v, i) => {
              if (!prior[i]) return;
              const mm = v.distanceTo(prior[i]) * 1000;
              if (mm > worst) { worst = mm; at = w.tick + ":" + (i ? "R" : "L"); }
            });
            prior = joints;
            if (!r) {
              if (started >= 0) {
                back = w.tick;
                expect(draw.order).not.toContain("counter");
              }
              continue;
            }
            if (started < 0) {
              started = r.since;
              impact = r.since + (r.man === "Vince" ? KEPT.catchTicks : RETURNS.impactTicks);
              first = Math.floor(impact / 4) * 4;
            }
            // Pose interpolation can round 0.8999999999999999 m to 0.9 m.
            // A return must not change the player's view, including rotation.
            for (const [i, v] of w.hands.head.p.entries()) expect(v).toBeCloseTo(home.p[i]!, 12);
            for (const [i, v] of w.hands.head.q.entries()) expect(v).toBeCloseTo(home.q[i]!, 12);
            if (draw.order.includes("counter")) seen++;
            const side = r.man === "Vince" ? "R" : r.side;
            if (w.tick === first || (r.man === "Vince" && w.tick > first && w.tick <= r.since + KEPT.restTicks)) {
              const pad = vec(m.root.getObjectByName("index_3_" + side)!);
              const aim = r.man === "Vince" ? keptAt(r, r.since + w.tick - 4 * Math.floor(r.since / 4)) : r.at;
              const gap = pad.distanceTo(new Vector3(...aim));
              if (w.tick === first) {
                contact = gap;
                saved = structuredClone(w);
                tip = pad;
                const lips = mouthOf((m as unknown as { head: Head }).head);
                lip = lips.distanceTo(new Vector3(...s.headDrawn!.mouth!));
              } else contact = Math.max(contact, gap);
              held++;
            }
          }
          const events = set.shop.dispatchedEvents();
          const answer = events.filter(e => e.event === "temper." + man.toLowerCase() + ".3");
          const event = man === "Vince" ? camera : "hands.slap.donnie";
          const cause = events.filter(e => e.event === event).at(-1)!;
          console.log("MEASURED", tier, man, { started, impact, seen, held, back, word, finished, worst, at, contact, lip });
          expect(answer).toHaveLength(1);
          expect(answer[0].answerTo).toEqual({ event, tick: cause.dispatchedTick });
          expect(answer[0].dispatchedTick).toBe(impact);
          expect(word).toBeGreaterThan(impact);
          if (man === "Vince") {
            expect(finished).toBeGreaterThan(cause.dispatchedTick);
            expect(started).toBe(finished);
            expect(held).toBeGreaterThanOrEqual(17);
          } else {
            expect(lastWarning).toBeGreaterThan(cause.dispatchedTick);
            expect(firstFree).toBe(lastWarning + 1);
            expect(started).toBe(firstFree);
          }
          expect(seen).toBeGreaterThan(24);
          expect(back).toBeGreaterThan(impact);
          expect.soft(worst, man + " at " + at).toBeLessThanOrEqual(BAR_MM);
          expect.soft(contact).toBeLessThan(0.012);
          expect.soft(lip).toBeLessThan(0.03);
          expect(saved).toBeDefined();
          const was = JSON.stringify(saved);
          m.drawAt(saved!, saved!.tick);
          const r = saved!.men[man].counter!;
          const pad = vec(m.root.getObjectByName("index_3_" + (r.man === "Vince" ? "R" : r.side))!);
          expect(pad.distanceTo(tip!)).toBeLessThan(0.00001);
          expect(JSON.stringify(saved)).toBe(was);
          if (man === "Donnie") {
            // Repeat the incident in this same night. Replaying a fresh
            // preset would only ever prove the first reply, H2.07.
            const again = w.tick;
            expect(set.shop.playGag("hands.slap.donnie")).toBe(true);
            let next = -1, second = -1, done = -1, gap = Infinity, peak = 0, drew = 0;
            let old: Vector3[] = [], pose: World | undefined;
            for (let i = 0; i < 330; i++) {
              engine.step(4);
              const motion = w.men.Donnie.counter;
              const l = w.talk.speaking.find(l => l.lineId === "H2.08");
              if (l) second = l.startTick;
              if (motion?.man === "Donnie") {
                if (next < 0) next = motion.since + RETURNS.impactTicks;
                expect(motion.since + RETURNS.impactTicks).toBe(next);
              } else if (next > 0 && done < 0) done = w.tick;
              if (done < 0 || w.tick === done) {
                const draw = m.drawAt(w, w.tick) as { order: string[] };
                if (draw.order.includes("counter")) drew++;
                const pair = [vec(hands.L), vec(hands.R)];
                if (old.length) for (const [j, v] of pair.entries()) peak = Math.max(peak, old[j]!.distanceTo(v) * 1000);
                old = pair;
                if (motion?.man === "Donnie" && w.tick === Math.floor(next / 4) * 4) {
                  const end = vec(m.root.getObjectByName("index_3_" + motion.side)!);
                  gap = end.distanceTo(new Vector3(...motion.at));
                  pose = JSON.parse(JSON.stringify(w));
                }
              }
              if (second > 0 && done > 0) break;
            }
            const later = set.shop.dispatchedEvents().filter(e => e.dispatchedTick >= again);
            const trigger = later.find(e => e.event === "hands.slap.donnie");
            const replies = later.filter(e => e.event === "temper.donnie.3");
            console.log("MEASURED H2.08", tier, { again, next, second, done, gap, drew, peak, trigger, replies });
            expect(trigger).toBeDefined();
            expect(replies).toHaveLength(1);
            expect(replies[0]).toMatchObject({ dispatchedTick: next, answerTo: { event, tick: trigger!.dispatchedTick } });
            expect(next).toBe(trigger!.dispatchedTick + 1 + RETURNS.impactTicks);
            expect(second).toBeGreaterThan(next);
            expect(done).toBeGreaterThan(next);
            expect(drew).toBeGreaterThan(24);
            expect.soft(gap).toBeLessThan(0.012);
            expect.soft(peak).toBeLessThanOrEqual(BAR_MM);
            const savedReturn = pose!.men.Donnie.counter!;
            if (savedReturn.man !== "Donnie") throw new Error("Missing second return");
            m.drawAt(pose!, pose!.tick);
            const end = vec(m.root.getObjectByName("index_3_" + savedReturn.side)!);
            expect(end.distanceTo(new Vector3(...savedReturn.at))).toBeCloseTo(gap, 5);
          }
        }
      } finally { seats.leave(); }
    }, 240_000);
  }
});
