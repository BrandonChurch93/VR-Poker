// Independent of dealNight and of the two fixed-window specs. Sample once per
// world tick, not a replay, from deal_started until the action ends.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import record from "../src/scenes/sal/built/record.seated.film.json";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { STEPS } from "../src/scenes/table/handsteps";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const mm = (a: Vector3, b: Vector3) => 1000 * a.distanceTo(b);
const check = (ok: boolean, t: number, what: string) => {
  if (!ok) throw Error(what + " at world tick " + t);
};
const stats = () => ({ hold: 0, wrist: 0, drift: 0, moving: 0, yaw: 0,
  post: 0, postAt: 0, postFirstRed: 0, right: 0, rightAt: 0, rightFirstRed: 0 });

it("observed first-night deals: no stale call, continuous hand, twenty simultaneous touches, exact releases", async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const w = engine.world;
  expect([w.tick, w.seed, w.preset, k, BAR_MM]).toEqual([0, 2, "night.first", 4, 60]);
  const rigs = await Promise.all((["rough", "film"] as const).map(async tier => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const L = man.root.getObjectByName("hand_L")!, R = man.root.getObjectByName("hand_R")!;
    const points = [man.body.holds.L, L, man.body.holds.R, man.body.head, R];
    return { tier, man, points, was: [] as Vector3[], m: stats() };
  }));
  const off = registerSalHandSteps(rigs[0].man, config);
  const turns: number[] = [], checks: number[] = [], lessons: (number | undefined)[][] = [];
  let n = 0, start = -1, done = -1, since = -1, until = -1, prior = -1;
  let touch = -1, lift = -1, releases: number[] = [], clip = "", outside = 0, offSteps = 0, maxCard = 0;
  const packet = new Map<string, { from: Vector3; last: Vector3; release: number }>();
  const released = new Set<string>();
  try {
    // The ceiling rejects a stuck engine. Only actual events open a sample.
    while (n < 3 && !w.game.over && w.tick < 600 * config.clock.tickHz) {
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      for (const l of w.talk.started) if (l.lineId === "E2.02") lessons.push([l.setOffTick, l.startTick]);
      for (const e of w.game.happenings) {
        if (e.kind === "turn_started" && e.hand === 1 && e.seat === "You" && e.mayCheck) turns.push(e.tick);
        if (e.kind === "move" && e.hand === 1 && e.seat === "You" && e.move === "check") checks.push(e.tick);
        if (e.kind === "deal_started") {
          expect([start, e.hand, e.tick + 1]).toEqual([-1, n + 1, t]);
          start = e.tick;
        }
        if (e.kind === "deal_done") {
          expect([done, e.hand, e.tick + 1, e.seatsDealt.length]).toEqual([-1, n + 1, t, 4]);
          expect(start).toBeGreaterThanOrEqual(0);
          expect(e.tick).toBeGreaterThan(start);
          done = e.tick;
        }
      }
      if (start < 0) { check(s.action !== "deal", t, "unannounced deal"); continue; }
      if (s.action === "deal" && since < 0) {
        check(done >= 0 && t > done && t <= done + k && s.actionSince === t && prior === t - 1, t, "alignment");
        since = t;
        until = s.actionUntil;
        packet.clear(); released.clear();
        lift = -1; offSteps = outside = maxCard = 0;
        for (const r of rigs) r.m = stats();
      }
      if (since < 0) check(done < 0 || t < done + k, t, "missing Sal");
      if (since >= 0 && t === until) {
        expect(s.action).not.toBe("deal");
        expect([packet.size, released.size]).toEqual([20, 20]);
        expect(offSteps).toBeGreaterThan(150);
        expect(outside).toBeGreaterThan(30);
        expect(lift).toBeGreaterThanOrEqual(touch);
        expect((lift - since) % k).toBe(0);
        expect(1 + (lift - since) / k).toBeGreaterThanOrEqual(6);
        expect(releases.at(-1)! - lift).toBeGreaterThan(40);
        for (const r of rigs) {
          expect(r.m.moving).toBeGreaterThan(20);
          if (n === 2) expect(r.m.yaw).toBeGreaterThanOrEqual(0.159);
          else expect(Math.abs(r.m.yaw)).toBeLessThan(0.001);
        }
        console.log(JSON.stringify({ hand: n + 1, start, done, since, until, clip, touch, lift, releases, maxCard,
          tiers: rigs.map(r => ({ tier: r.tier, ...r.m })) }));
        n++;
        start = done = since = until = -1;
        continue;
      }
      const poses = rigs.map(r => {
        const pose = r.man.drawAt(w, t);
        r.man.root.updateMatrixWorld(true);
        if (since === t) r.m.yaw = pose.face.shoulders.yaw;
        return { name: pose.now.name, p: r.points.map(b => b.getWorldPosition(new Vector3())) };
      });
      if (t === since) {
        clip = poses[0].name;
        expect(clip).toMatch(/^sal\.action\.deal\.[123]$/);
        const perf = record.actions.performances.find(p => p.name === clip)!;
        touch = since + k * perf.held[perf.heldNames.indexOf("deck_pick")];
        const keys = perf.cardLeaves!, a = keys[0].step, b = keys.at(-1)!.step;
        releases = Array.from({ length: 20 }, (_, j) => since + k * Math.round(a + j * (b - a) / 19));
        expect(touch).toBeGreaterThan(since);
        expect(releases[0]).toBeGreaterThan(touch);
        expect(releases.at(-1)).toBeLessThan(until);
      }
      if (since >= 0) {
        check(prior === t - 1 && s.action === "deal" && s.actionSince === since && s.actionUntil === until &&
          poses.every(p => p.name === clip), t, "broken action");
        const last = releases.at(-1)!, offStep = (t - since) % k !== 0;
        let riding = 0;
        const cards = w.things.list.filter(c => c.kind === "card");
        check(cards.length === 52 && new Set(cards.map(c => c.id)).size === 52, t, "deck identities");
        for (const c of cards) {
          const d = drawnOnMove(w, c, t);
          check(!d?.hidden && c.where !== "away", t, "hidden " + c.id);
          if (d?.part !== "rides") continue;
          riding++;
          const link = stepsOnMove(w.things.list, c);
          if (!link || link.alone) throw Error("missing hand " + c.id + " at " + t);
          const { move, steps } = link, p = new Vector3(...d.p);
          check(move.seat === "Sal" && move.kind === "deal" && move.actionSince === since && move.of === 20 &&
            steps.touch === touch && steps.letGo === releases[move.nth] && t >= touch && t <= steps.letGo, t, c.id);
          if (t === touch) {
            check(mm(p, new Vector3(...move.from)) <= 0.001, t, "jump at touch " + c.id);
            packet.set(c.id, { from: p, last: p, release: steps.letGo });
          }
          const q = packet.get(c.id);
          if (!q || q.release !== steps.letGo || released.has(c.id)) throw Error("changed rider " + c.id + " at " + t);
          const speed = mm(p, q.last);
          if (lift < 0 && mm(p, q.from) > 0.5) lift = t - 1;
          check(speed <= STEPS.stepMostM * 1000 && (lift >= 0 || speed <= 0.001), t, "card speed " + c.id);
          maxCard = Math.max(maxCard, speed);
          if (lift >= 0) rigs.forEach((r, i) => {
            const drift = mm(p.clone().sub(q.last), poses[i].p[0].clone().sub(r.was[0]));
            check(drift <= 0.1, t, r.tier + " grip " + c.id);
            r.m.drift = Math.max(r.m.drift, drift);
          });
          q.last = p;
          if (t === q.release) released.add(c.id);
        }
        check(riding === (t < touch ? 0 : releases.filter(v => v >= t).length), t, "missing or extra rider");
        if (offStep) { offSteps++; if (lift < 0 || t > last) outside++; }
        rigs.forEach((r, i) => {
          const [hold, wrist, right, head, other] = poses[i].p.map((p, j) => mm(p, r.was[j]));
          if (t <= last) {
            check(hold <= BAR_MM && wrist <= BAR_MM, t, r.tier + " hold/wrist " + hold + "/" + wrist);
            r.m.hold = Math.max(r.m.hold, hold);
            r.m.wrist = Math.max(r.m.wrist, wrist);
          } else if (wrist > r.m.post) { r.m.post = wrist; r.m.postAt = t; }
          // Report right wrist and post-release motion separately from the original gates.
          if (t > last && wrist > BAR_MM && !r.m.postFirstRed) r.m.postFirstRed = t;
          if (other > BAR_MM && !r.m.rightFirstRed) r.m.rightFirstRed = t;
          if (other > r.m.right) { r.m.right = other; r.m.rightAt = t; }
          if (offStep) {
            check(right <= 0.01 && head <= 0.01, t, r.tier + " right hold/head");
            if (lift < 0 || t > last) check(hold <= 0.01, t, r.tier + " left hold outside carry");
            else if (t < last && hold > 0.01) r.m.moving++;
          }
        });
      }
      rigs.forEach((r, i) => { r.was = poses[i].p; });
      prior = t;
    }
    expect(n).toBe(3);
    expect(turns).toHaveLength(2);
    expect(checks).toHaveLength(2);
    expect(turns[0]).toBeLessThan(checks[0]);
    expect(checks[0]).toBeLessThan(turns[1]);
    expect(lessons.map(l => l[0])).toEqual([turns[1]]);
    expect(lessons[0][1]).toBeGreaterThanOrEqual(turns[1]);
    expect(lessons[0][1]).toBeLessThan(checks[1]);
  } finally {
    off();
    for (const r of rigs) r.man.dispose();
  }
}, 180000);
