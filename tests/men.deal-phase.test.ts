// Additional live-phase witnesses, not replacements for the historical window.
// Keep the second deal even when it is square. Require the third to be turned,
// including the live chest bone, not just a requested look or a clip name.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { DEAL_TIERS, type DealRow, type DealTier } from "../src/scenes/men/dealride.tool";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { dealRideWindow } from "../src/scenes/sal/built/dealride";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { STEPS } from "../src/scenes/table/handsteps";

const K = config.clock.tickHz / config.clock.puppetStepHz;
type Read = { rows: DealRow[]; yaw: number; chest: number };
const fresh = (): Read => ({ rows: [], yaw: NaN, chest: NaN });
type Hand = { hand: number; start: number; done: number; since: number; until: number; ended: boolean; clip: string;
  leaves: number[]; touches: number; data: Record<DealTier, Read> };
const observe = async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const w = engine.world;
  expect([w.seed, w.preset, w.tick, K, BAR_MM, STEPS.stepMostM]).toEqual([2, "night.first", 0, 4, 60, 0.06]);
  const seated = { rough: await seatThree("rough"), film: await seatThree("film", false) };
  const rigs = DEAL_TIERS.map(tier => {
    const man = seated[tier].men.Sal as unknown as BuiltSal;
    return { tier, man, bones: [man.body.holds.L, seated[tier].bones.Sal.L, man.body.holds.R, man.body.head],
      chest: man.root.getObjectByName("chest")!, last: [] as Vector3[] };
  });
  const off = registerSalHandSteps(rigs[0].man, config);
  const hands: Hand[] = [], held = new Map<string, { from: Vector3; last: Vector3; release: number }>();
  const left = new Set<string>();
  let h: Hand | null = null, prior = -1, legacyTicks = 0, legacyDeals = 0;
  try {
    // A deadline can only fail this read. No elapsed tick selects a sample.
    while (hands.length < 3 && !w.game.over && w.tick < 600 * config.clock.tickHz) {
      engine.step(1);
      const t = w.tick, s = w.men.Sal;
      if (t >= 10000 && t <= 13000) {
        legacyTicks++;
        if (s.action === "deal" && s.actionSince >= 10000) legacyDeals++;
      }
      for (const e of w.game.happenings) {
        if (e.kind === "deal_started") {
          expect([h, e.hand, e.tick + 1]).toEqual([null, hands.length + 1, t]);
          h = { hand: e.hand, start: e.tick, done: -1, since: -1, until: -1, ended: false, clip: "", leaves: [],
            touches: 0, data: { rough: fresh(), film: fresh() } };
          held.clear(); left.clear(); prior = -1;
        }
        if (e.kind === "deal_done") {
          if (!h || h.done !== -1 || e.hand !== h.hand || e.tick <= h.start || e.seatsDealt.length !== 4)
            throw Error("unexpected deal_done at " + t);
          h.done = e.tick;
        }
        if (e.kind === "betting_round_started" && e.round === "before_draw") {
          if (!h || e.hand !== h.hand || !h.ended || e.tick < h.until) throw Error("betting without a complete deal " + t);
          hands.push(h); h = null;
        }
      }
      if (!h || h.ended) {
        if (s.action === "deal") throw Error("unexpected extra deal " + t);
        continue;
      }
      if (s.action === "deal" && h.since < 0) {
        if (h.done < 0 || t <= h.done || t > h.done + K || s.actionSince !== t || prior !== t - 1)
          throw Error("bad handoff at " + t);
        h.since = t; h.until = s.actionUntil;
      }
      if (h.since < 0 && h.done >= 0 && t >= h.done + K) throw Error("missing deal for hand " + h.hand);
      if (t === h.until) {
        if (s.action === "deal" || held.size || left.size !== 20) throw Error("unfinished hand " + h.hand);
        h.ended = true;
        continue;
      }
      if (h.since >= 0 && (s.action !== "deal" || s.actionSince !== h.since || s.actionUntil !== h.until || prior !== t - 1))
        throw Error("deal cut at " + t);
      const rel = t - h.since, riding = new Map<string, Vector3>();
      let lifted = false, cardMm = 0;
      if (h.since >= 0) {
        const cards = w.things.list.filter(c => c.kind === "card");
        if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52) throw Error("deck identity " + t);
        for (const c of cards) {
          const d = drawnOnMove(w, c, t);
          if (d?.hidden || c.where === "away") throw Error("lost card " + c.id);
          if (d?.part !== "rides") continue;
          const b = stepsOnMove(w.things.list, c);
          if (!b || b.alone || b.move.kind !== "deal" || b.move.seat !== "Sal" || b.move.actionSince !== h.since ||
              b.move.of !== 20 || left.has(c.id)) throw Error("unbooked " + c.id + " at " + t);
          const p = new Vector3(...d.p);
          if (t === b.steps.touch) {
            if (held.has(c.id) || p.distanceTo(new Vector3(...b.move.from)) > 1e-6) throw Error("bad touch " + c.id);
            held.set(c.id, { from: p, last: p, release: b.steps.letGo });
            h.touches++;
          }
          const last = held.get(c.id);
          if (!last || last.release !== b.steps.letGo || t > last.release) throw Error("bad ride " + c.id);
          cardMm = Math.max(cardMm, 1000 * p.distanceTo(last.last));
          if (p.distanceTo(last.from) > 0.0005) lifted = true;
          riding.set(c.id, p);
        }
        if (riding.size !== held.size) throw Error("rider vanished at " + t);
      }
      for (const r of rigs) {
        const { now, face } = r.man.drawAt(w, t);
        r.man.root.updateMatrixWorld(true);
        const pos = r.bones.map(b => b.getWorldPosition(new Vector3()));
        if (h.since >= 0) {
          const read = h.data[r.tier];
          if (rel === 0) {
            if (!h.clip) h.clip = now.name;
            read.yaw = face.shoulders.yaw;
            const axis = new Vector3(1,0,0).transformDirection(r.chest.matrixWorld);
            read.chest = Math.atan2(-axis.z, axis.x);
          }
          if (now.name !== h.clip) throw Error("clip changed at " + t);
          const [holdMm, wristMm, rightMm, headMm] = pos.map((p,i) => p.distanceTo(r.last[i]) * 1000);
          let driftMm = 0;
          for (const [id,p] of riding) {
            const change = p.clone().sub(pos[0]).sub(held.get(id)!.last).add(r.last[0]);
            driftMm = Math.max(driftMm, change.length() * 1000);
          }
          read.rows.push({ tick:t, rel, step:Math.floor(rel/K), riding:riding.size, lifted, cardMm,
            holdMm, wristMm, rightMm, headMm, driftMm });
        }
        r.last = pos;
      }
      for (const [id,p] of riding) {
        const q = held.get(id)!;
        q.last = p;
        if (t === q.release) { held.delete(id); left.add(id); h.leaves.push(rel); }
      }
      prior = t;
    }
    expect(hands.map(a => a.hand), "missing deal or betting never resumed").toEqual([1,2,3]);
    expect(legacyTicks).toBe(3001);
    console.log({ legacyTicks, legacyDeals, phases: hands.map(a => [a.start,a.done,a.since,a.until]) });
    return hands;
  } finally { off(); seated.rough.leave(); seated.film.leave(); }
};

let run: ReturnType<typeof observe> | undefined;
const phases = () => run ??= observe();
const max = (rows: DealRow[], key: "holdMm" | "wristMm" | "rightMm" | "headMm" | "cardMm" | "driftMm") => {
  expect(rows.length).toBeGreaterThan(0);
  return Math.max(...rows.map(r => r[key]));
};
for (const tier of DEAL_TIERS) for (const phase of ["reach", "carry"] as const) {
  it(tier + " night.first seed 2, second and turned third deals: " + phase, async () => {
    const hands = await phases();
    expect(Math.abs(hands[1].data[tier].yaw)).toBeLessThan(0.001);
    expect(hands[2].data[tier].yaw).toBeGreaterThanOrEqual(0.159);
    expect(hands[2].data[tier].chest - hands[1].data[tier].chest).toBeGreaterThanOrEqual(0.159);
    for (const h of hands.slice(1)) {
      const rows = h.data[tier].rows, win = dealRideWindow(h.clip);
      expect(h.clip.startsWith("sal.action.deal.")).toBe(true);
      if (!win || !rows.length || !rows.some(r => r.lifted)) throw Error("absent deal, keys or lift on " + h.hand);
      expect(rows.length).toBe(h.until - h.since);
      const lift = rows.find(r => r.lifted)!.rel - 1;
      const reach = rows.filter(r => r.rel <= lift), off = reach.filter(r => r.rel % K !== 0);
      const carried = rows.filter(r => r.rel > lift && r.rel <= win.to * K);
      const sample = phase === "reach" ? reach : carried;
      expect(max(sample,"holdMm")).toBeLessThanOrEqual(BAR_MM);
      expect(max(sample,"wristMm")).toBeLessThanOrEqual(BAR_MM);
      if (phase === "reach") {
        expect(reach[0].rel).toBe(0);
        expect(lift % K).toBe(0);
        expect(reach.length - off.length).toBeGreaterThanOrEqual(6);
        expect(max(off,"holdMm")).toBeLessThanOrEqual(0.01);
        expect(max(off,"rightMm")).toBeLessThanOrEqual(0.01);
        expect(max(reach,"cardMm")).toBeLessThanOrEqual(0.001);
      } else {
        const ride = rows.filter(r => r.riding > 0);
        expect([h.touches,ride[0].riding,h.leaves.length]).toEqual([20,20,20]);
        expect(carried.length).toBeGreaterThan(40);
        expect(carried.every(r => r.riding > 0)).toBe(true);
        expect(max(carried,"driftMm")).toBeLessThanOrEqual(0.1);
        expect(max(ride,"cardMm")).toBeLessThanOrEqual(STEPS.stepMostM * 1000);
        expect(h.leaves.every(t => t >= win.from * K && t <= win.to * K)).toBe(true);
        expect(h.leaves.at(-1)).toBe(win.to * K);
        const between = rows.filter(r => r.rel % K !== 0);
        const outside = between.filter(r => r.rel <= lift || r.rel > win.to * K);
        expect(outside.length).toBeGreaterThan(30);
        expect(max(outside,"holdMm")).toBeLessThanOrEqual(0.01);
        expect(max(between,"rightMm")).toBeLessThanOrEqual(0.01);
        expect(max(between,"headMm")).toBeLessThanOrEqual(0.01);
        expect(carried.filter(r => r.rel % K !== 0 && r.holdMm > 0.01).length).toBeGreaterThan(20);
      }
    }
  });
}
