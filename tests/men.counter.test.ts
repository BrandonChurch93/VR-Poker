// The last answer does not start on the H2 line. It has to LAND first.
// Play actual incidents through the joined tick order, then read both rigs.
//
// WHEN DONNIE'S HAND SETS OUT (src/shop/laststep.ts, "Only the return waits"): on the tick after the touch, or,
// while a hand reply of his is still owed or in play (src/scenes/men/physicals.ts handReplyPending; since the
// contact strokes of src/scenes/men/contactbeats.ts the second step's H2.06 is one), on the tick that stroke is
// done. The stroke is played whole, no line is cut, and the hand lands 64 ticks after it sets out either way.
import { beforeAll, describe, expect, it } from "vitest";
import { Object3D, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import type { Head } from "../src/faces/head";
import { gestureAt } from "../src/scenes/men/gesture";
import { mouthOf } from "../src/scenes/men/holds.tool";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { handReplyPending } from "../src/scenes/men/physicals";
import { presetOfGag } from "../src/shop/gags";
import { KEPT, keptAt } from "../src/shop/kept";
import { RETURNS } from "../src/shop/returns";
import { readTheList } from "../src/sound/testing/listread";

const vec = (o: Object3D) => o.getWorldPosition(new Vector3());
const night = (man: string) => startNight({ preset: presetOfGag("temper." + man.toLowerCase() + ".3") });
beforeAll(async () => { await readTheList(); }, 90_000);

/** Ticks of a man's body step, and how long after his hand is home the wrists are still measured (the exit). */
const K = 4, EXIT_TICKS = 40;
interface Stroke { id: string; event: string | undefined; since: number; whole: number; steps: number[] }
/** What a man's hands and mouth did over a take: every stroke by its steps, every line, the ticks a hand reply stood. */
const follow = (w: World, man: "Donnie" | "Vince") => {
  const strokes = new Map<string, Stroke>(), said = new Map<string, { start: number; cut: number | null }>(), owed = new Set<number>();
  return {
    strokes, said, owed,
    read() {
      const s = w.men[man], g = gestureAt(s, w.tick, K);
      if (g && s.gesture?.since != null) {
        const key = g.id + "@" + s.gesture.since;
        const row = strokes.get(key) ?? { id: g.id, event: s.gesture.event, since: s.gesture.since, whole: g.rise + g.hold + g.fall, steps: [] };
        row.steps.push(g.step);
        strokes.set(key, row);
      }
      if (handReplyPending(s)) owed.add(w.tick);
      for (const l of w.talk.speaking) if (l.speaker === man) said.set(l.lineId, { start: l.startTick, cut: l.cutTick ?? null });
    },
    /** Every stroke of a shop event went through each of its steps once, in order: none cut short, none begun twice. */
    whole() {
      for (const g of strokes.values()) if (g.event) expect(g.steps, g.id + " from " + g.since).toEqual(Array.from({ length: g.whole }, (_, i) => i));
    },
    /** The stroke whose last step ends on `tick`, if the hand waited for one. */
    endingOn: (tick: number) => [...strokes.values()].find(g => !!g.event && g.since + K * g.whole - 1 === tick),
  };
};
/** The tick Donnie's hand sets out by the rule above, proved on the take itself: every tick read between is one with a reply owed. */
const setsOut = (seen: ReturnType<typeof follow>, causeTick: number, started: number): Stroke | undefined => {
  const due = causeTick + 1;
  expect(started).toBeGreaterThanOrEqual(due);
  if (started === due) return undefined;
  const by = seen.endingOn(started);
  expect(by, "a hand that sets out late (" + started + ", due " + due + ") sets out on the tick a stroke of his is done").toBeDefined();
  for (let t = K * Math.ceil(due / K); t < started; t += K) expect(seen.owed.has(t), "a reply owed at " + t).toBe(true);
  return by;
};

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
          let started = -1, impact = -1, contact = Infinity, worst = 0, at = "", lip = 0, drawn = 0;
          let prior: Vector3[] = [], saved: World | undefined, tip: Vector3 | undefined;
          let word = -1, finished = -1, back = -1, first = -1, held = 0;
          const id = man === "Vince" ? "H2.05" : "H2.07";
          const camera = "use.camera.shot.vince";
          const seen = follow(w, man);
          for (let frame = 0; frame < 340; frame++) {
            engine.step(4);
            const s = w.men[man], r = s.counter;
            seen.read();
            for (const l of w.talk.speaking) {
              if (l.lineId === id) word = l.startTick;
              if (l.lineId === "G3.15") finished = l.cutTick ?? l.endTick;
            }
            // The exit: the wrists are measured on for EXIT_TICKS after his hand is home.
            if (w.tick < (man === "Donnie" ? 512 : 980) || (back > 0 && w.tick > back + EXIT_TICKS)) continue;
            const draw = m.drawAt(w, w.tick) as { order: string[] };
            const joints = [vec(hands.L), vec(hands.R)];
            joints.forEach((v, i) => {
              if (!prior[i]) return;
              const mm = v.distanceTo(prior[i]) * 1000;
              if (mm > worst) { worst = mm; at = w.tick + ":" + (i ? "R" : "L"); }
            });
            prior = joints;
            if (!r) {
              if (started >= 0 && back < 0) back = w.tick;
              if (back > 0) expect(draw.order).not.toContain("counter");
              continue;
            }
            if (back > 0) throw new Error(man + " set out again at " + w.tick + " with no new touch");
            if (started < 0) {
              started = r.since;
              impact = r.since + (r.man === "Vince" ? KEPT.catchTicks : RETURNS.impactTicks);
              first = Math.floor(impact / 4) * 4;
            }
            // Pose interpolation can round 0.8999999999999999 m to 0.9 m.
            // A return must not change the player's view, including rotation.
            for (const [i, v] of w.hands.head.p.entries()) expect(v).toBeCloseTo(home.p[i]!, 12);
            for (const [i, v] of w.hands.head.q.entries()) expect(v).toBeCloseTo(home.q[i]!, 12);
            if (draw.order.includes("counter")) drawn++;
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
          const waitedFor = man === "Donnie" ? setsOut(seen, cause.dispatchedTick, started) : undefined;
          console.log("MEASURED", tier, man, { started, impact, seen: drawn, held, back, word, finished, worst, at, contact, lip,
            cause: cause.dispatchedTick, waited: started - cause.dispatchedTick - 1, waitedFor: waitedFor ? waitedFor.id + " of " + waitedFor.event + " from " + waitedFor.since : null,
            strokes: [...seen.strokes.values()].map(g => g.id + " " + g.since + " " + g.steps.length + "/" + g.whole), said: [...seen.said].map(([l, v]) => l + " " + v.start + (v.cut === null ? "" : " CUT " + v.cut)) });
          // No stroke of his is cut short and no line of his is cut for the answer, whichever way his hand set out.
          seen.whole();
          for (const [line, v] of seen.said) expect(v.cut, line).toBeNull();
          for (const line of man === "Vince" ? ["H1.02", "H2.04", "G3.15", "H2.05"] : ["H1.03", "H2.06", "H2.07"]) expect([...seen.said.keys()]).toContain(line);
          expect(answer).toHaveLength(1);
          expect(answer[0].answerTo).toEqual({ event, tick: cause.dispatchedTick });
          expect(answer[0].dispatchedTick).toBe(impact);
          expect(word).toBeGreaterThan(impact);
          if (man === "Vince") {
            expect(finished).toBeGreaterThan(cause.dispatchedTick);
            expect(started).toBe(finished);
            expect(held).toBeGreaterThanOrEqual(17);
            // His own strokes are over before the catch begins (H2.04 of the second step, G3.15 of the shot).
            for (const g of seen.strokes.values()) if (g.event) expect(g.since + K * g.whole, g.id).toBeLessThanOrEqual(started);
          } else {
            // The third slap of this take lands while the second step's stroke is in play: the hand sets out when it is done.
            expect(waitedFor).toMatchObject({ id: "H2.06", event: "temper.donnie.2" });
            expect(waitedFor!.since).toBeLessThan(cause.dispatchedTick);
            expect(started).toBe(waitedFor!.since + K * waitedFor!.whole - 1);
          }
          expect(drawn).toBeGreaterThan(24);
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

// EACH WAY IN. The third slap is asked for at a tick of the test's choosing after the same first two (the take
// temper.donnie.2, then the gag hands.slap.donnie, whose own press comes 60 ticks after it is asked for), so it
// lands while the second step's stroke is owed but not begun, rising, falling, on its last step, or over.
describe("Donnie's hand sets out after the stroke he owes, from each place in it", () => {
  const WAYS = [
    { way: "owed, not begun", ask: 381 },
    { way: "rising", ask: 431 },
    { way: "falling", ask: 511 },
    { way: "on its last step", ask: 541 },
    { way: "over", ask: 571 },
  ] as const;
  for (const tier of ["rough", "film"] as const) {
    it(tier + ": the same landing, a whole stroke, whole lines and steady wrists in and out", async () => {
      const seats = await seatThree(tier, false);
      try {
        const m = seats.men.Donnie, hands = seats.bones.Donnie;
        for (const { way, ask } of WAYS) {
          const { engine, set } = startNight({ preset: presetOfGag("temper.donnie.2") });
          const w = engine.world, seen = follow(w, "Donnie");
          let asked = false, started = -1, impact = -1, back = -1, drawn = 0, gap = Infinity, worst = 0, at = "";
          let prior: Vector3[] = [];
          for (let frame = 0; frame < 340; frame++) {
            engine.step(4);
            if (!asked && w.tick >= ask) asked = set.shop.playGag("hands.slap.donnie");
            const s = w.men.Donnie, r = s.counter;
            seen.read();
            if (w.tick < ask + 56 || (back > 0 && w.tick > back + EXIT_TICKS)) continue;
            const draw = m.drawAt(w, w.tick) as { order: string[] };
            const joints = [vec(hands.L), vec(hands.R)];
            joints.forEach((v, i) => {
              if (!prior[i]) return;
              const mm = v.distanceTo(prior[i]!) * 1000;
              if (mm > worst) { worst = mm; at = w.tick + ":" + (i ? "R" : "L"); }
            });
            prior = joints;
            if (!r || r.man !== "Donnie") {
              if (started >= 0 && back < 0) back = w.tick;
              continue;
            }
            if (back > 0) throw new Error("Donnie set out again at " + w.tick + " with no new touch");
            if (started < 0) { started = r.since; impact = r.impactTick; }
            if (draw.order.includes("counter")) drawn++;
            if (w.tick === Math.floor(impact / 4) * 4) gap = vec(m.root.getObjectByName("index_3_" + r.side)!).distanceTo(new Vector3(...r.at));
          }
          const events = set.shop.dispatchedEvents();
          const cause = events.filter(e => e.event === "hands.slap.donnie").at(-1)!;
          const answer = events.filter(e => e.event === "temper.donnie.3");
          const by = setsOut(seen, cause.dispatchedTick, started);
          const stroke = [...seen.strokes.values()].find(g => g.event === "temper.donnie.2");
          console.log("MEASURED way in", tier, way, { cause: cause.dispatchedTick, started, waited: started - cause.dispatchedTick - 1, impact, back, drawn, gap, worst, at,
            waitedFor: by ? by.id + " from " + by.since : null, strokes: [...seen.strokes.values()].map(g => g.id + " " + g.since + " " + g.steps.length + "/" + g.whole),
            said: [...seen.said].map(([l, v]) => l + " " + v.start + (v.cut === null ? "" : " CUT " + v.cut)) });
          expect(asked).toBe(true);
          expect(events.filter(e => e.event === "hands.slap.donnie")).toHaveLength(3);
          // The place in the stroke this way in was named for, by ticks.
          expect(stroke, "the second step's stroke").toBeDefined();
          const step = Math.floor((cause.dispatchedTick + 1 - stroke!.since) / K);
          if (way === "owed, not begun") expect(step).toBeLessThan(0);
          else if (way === "over") expect(step).toBeGreaterThanOrEqual(stroke!.whole);
          else expect(step).toBeGreaterThanOrEqual(0), expect(step).toBeLessThan(stroke!.whole);
          if (way === "over") expect(by).toBeUndefined(), expect(started).toBe(cause.dispatchedTick + 1);
          else expect(by).toBe(stroke), expect(started).toBe(stroke!.since + K * stroke!.whole - 1);
          // The same answer whichever way in: one, to that slap, on the landing, 64 ticks after his hand set out.
          expect(impact).toBe(started + RETURNS.impactTicks);
          expect(answer).toHaveLength(1);
          expect(answer[0]).toMatchObject({ dispatchedTick: impact, answerTo: { event: "hands.slap.donnie", tick: cause.dispatchedTick } });
          expect(drawn).toBeGreaterThan(24);
          expect(back).toBeGreaterThan(impact);
          // Nothing of his is lost to it: each stroke whole, each line said and none cut, the last words after the landing.
          seen.whole();
          for (const line of ["H1.03", "H2.06", "H2.07"]) expect([...seen.said.keys()], way).toContain(line);
          for (const [line, v] of seen.said) expect(v.cut, way + " " + line).toBeNull();
          expect(seen.said.get("H2.07")!.start).toBeGreaterThan(impact);
          expect.soft(gap, way).toBeLessThan(0.012);
          expect.soft(worst, way + " at " + at).toBeLessThanOrEqual(BAR_MM);
        }
      } finally { seats.leave(); }
    }, 240_000);
  }
});
