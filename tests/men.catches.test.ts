// Buy, take and throw in the live order. Measure against the prop actually
// drawn, not the actor's logical resting hand or the initial catch point.
import { beforeAll, describe, expect, it } from "vitest";
import { Object3D, Quaternion, Vector3 } from "three";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { heldBallAt, placeHeldBallsInList } from "../src/shop/ballback";
import { DARTBOARD, STICK, inBull, placeDartsHeldInList, stuckDartsOf } from "../src/shop/stuck";
import { readTheList } from "../src/sound/testing/listread";
import { gameThrow } from "./men.gamethrow";

const point = (o: Object3D) => o.getWorldPosition(new Vector3());
const routes = [
  ["Sal", "dart", "G3.04", "use.darts.hit.sal", "keep"],
  ["Vince", "dart", "G3.05", "use.darts.hit.vince", "board"],
  ["Donnie", "dart", "G3.06", "use.darts.hit.donnie", "bounce"],
  ["Sal", "ball", "G3.09", "use.ball.hit.sal", "bounce"],
  ["Donnie", "ball", "G3.08", "use.ball.catch.donnie", "throw"],
  ["Vince", "ball", "G3.10", "use.ball.catch.vince", "roll"],
] as const;
const glass = kindOf("glass").size;
beforeAll(async () => { await readTheList(); }, 90_000);

describe("the reply belongs to the thrown object, not a line that may be late", () => {
  for (const tier of ["rough", "film"] as const) {
    it(tier + ": both wrists, hand to prop, recovery, time of speech and out-of-order seek", async () => {
      const seats = await seatThree(tier, true);
      // The purchase can put Sal's next ante inside the recovery window.
      // Give him the same stack and reach as the page, not the raw clip.
      const off = registerSalHandSteps(seats.men.Sal as unknown as BuiltSal, config);
      try {
        for (const [man, kind, line, event, how] of routes) {
          const { night, e, w, id } = gameThrow(man, kind);
          const m = seats.men[man], hands = seats.bones[man];
          const tips = (["L", "R"] as const).map(s => m.root.getObjectByName("index_3_" + s)!);
          let hit = -1, word = -1, end = -1, letGo = -1, held = 0, full = 0;
          let peak = 0, at = -1, miss = 0, low = Infinity, clearance = Infinity;
          let prior: Vector3[] = [], snap: { w: World; pads: Vector3[] } | undefined;
          let bounced = false, recoil = false, free = false, follow = false;
          for (let n = 0; n < 1100; ++n) {
            e.step(1);
            const tick = w.tick - 1, s = w.men[man];
            const obj = w.things.list.find(t => t.id === id)!;
            if (hit < 0 && w.things.happened.some(h => h.id === id && h.what === "hit" && h.on === man)) hit = tick;
            for (const row of w.talk.started) if (row.lineId === line) {
              word = row.startTick;
              end = row.endTick;
            }
            const ball = w.shop.ballHeld?.find(h => h.id === id);
            const dart = w.shop.dartHeld?.find(h => h.id === id);
            if (ball?.back) {
              expect(ball.back.how).toBe(how);
              letGo = ball.backTick!;
            }
            if (dart) letGo = (dart.throwTick ?? dart.awayTick)!;
            if (hit >= 0 && tick > hit && (obj.where === "floor" || obj.where === "table")) bounced = true;
            if (letGo > 0 && tick > letGo && obj.where !== "away") free = true;
            if (hit >= 0 && s.args?.[0] === event && (s.action === "lean back" || s.action === "answer")) recoil = true;
            if (tick > hit + 180 && hit >= 0 && !ball && !dart && !s.catchMotion && (word > 0 || tick > hit + 640) &&
                (letGo < 0 || tick >= letGo + 60)) break;
            if (w.tick % 4 || (hit < 0 && obj.where !== "air")) continue;
            // Include any overlapping payments, even after a bounce.
            if (hit >= 0 && tick > Math.max(hit + 148, letGo + 60) && !ball && !dart) continue;
            const draw = m.drawAt(w, w.tick) as { order: string[] };
            const pose = linePoseAt(w, man, w.tick, 4, draw.order.includes("answer"));
            const wrists = [point(hands.L), point(hands.R)];
            wrists.forEach((v, i) => {
              if (!prior[i]) return;
              const d = v.distanceTo(prior[i]) * 1000;
              if (d > peak) { peak = d; at = w.tick; }
            });
            prior = wrists;
            const pads = tips.map(point);
            const g = w.things.list.find(t => t.id === "glass." + man && t.where === "table");
            for (const p of pads) {
              if (Math.hypot(p.x, p.z) <= TABLE.feltRadius) low = Math.min(low, p.y - TABLE.feltY);
              if (g) clearance = Math.min(clearance, Math.max(
                Math.hypot(p.x - g.p[0], p.z - g.p[2]) - glass[0] / 2, Math.abs(p.y - g.p[1]) - glass[1] / 2));
            }
            if (tick > letGo && letGo > 0 && pose?.id === line && draw.order.includes("line")) follow = true;
            if (!ball && !dart) continue;
            held++;
            const list: Thing[] = [];
            if (ball) {
              expect(placeHeldBallsInList(list, [ball], w.things.list, 1, tick)).toBe(1);
              expect(list[0]!.p).toEqual(heldBallAt(ball, tick));
            } else expect(placeDartsHeldInList(list, [dart!], w.things.list)).toBe(1);
            expect(obj.where).toBe("away");
            if (pose?.id !== line) continue;
            const side = pose.L?.share === 1 ? 0 : pose.R.share === 1 ? 1 : -1;
            if (side < 0) continue;
            expect(draw.order).toContain("line");
            const d = pads[side]!.distanceTo(new Vector3(...list[0]!.p));
            miss = Math.max(miss, Math.abs(d - (ball ? 0.03 : 0)));
            ++full;
            if (!snap || full === 5) snap = { w: JSON.parse(JSON.stringify(w)), pads };
          }
          console.log("MEASURED", tier, line, { hit, word, end, letGo, held, full, follow, peak, at, miss, low, clearance });
          const actions = night.set.shop.dispatchedEvents();
          expect(actions.filter(a => a.event === event), line).toHaveLength(1);
          expect(hit).toBeGreaterThan(0);
          // The purchase can fill the speech slot. The bounce must not
          // wait for Sal, or count Donnie's purchase line as his answer.
          if (line !== "G3.09" || word >= 0) expect(word).toBeGreaterThan(hit);
          expect.soft(peak, line + " at " + at).toBeLessThanOrEqual(BAR_MM);
          expect.soft(low, line).toBeGreaterThanOrEqual(0);
          expect.soft(clearance, line).toBeGreaterThanOrEqual(0);
          if (how === "bounce") {
            expect(held).toBe(0);
            expect(bounced && recoil, line).toBe(true);
            continue;
          }
          expect(full, line).toBeGreaterThan(0);
          expect(full, line).toBeGreaterThanOrEqual(held - 5);
          expect.soft(miss, line).toBeLessThan(0.008);
          expect(follow, line).toBe(true);
          expect(letGo).toBeGreaterThan(hit);
          if (how === "board") {
            const board = stuckDartsOf(w).find(d => d.id === id);
            expect(board).toMatchObject({ on: "dartboard", by: "Vince", fromTick: letGo });
            // The player-only bull flag would incorrectly credit his throw to us.
            const mark = new Vector3(0, 0, STICK.halfLongM - STICK.deepM)
              .applyQuaternion(new Quaternion(...board!.q)).add(new Vector3(...board!.p));
            expect(mark.z).toBeCloseTo(DARTBOARD.faceZ, 6);
            expect(inBull([mark.x, mark.y, mark.z])).toBe(true);
            expect(board!.bull).toBeUndefined();
            expect(board!.tick).toBeLessThan(word);
            expect(actions.some(a => a.event === "use.darts.bull")).toBe(false);
          } else if (how === "throw" || how === "roll") {
            expect(free).toBe(true);
            if (how === "throw") expect(letGo).toBeGreaterThanOrEqual(end);
          } else expect(free).toBe(false);
          const copy = snap!.w, before = JSON.stringify(copy);
          m.drawAt(copy, copy.tick);
          tips.forEach((o, i) => expect(point(o).distanceTo(snap!.pads[i]!), line).toBeLessThan(0.00001));
          expect(JSON.stringify(copy)).toEqual(before);
        }
      } finally { off(); seats.leave(); }
    }, 420_000);
  }
});
