// F1.41: the shown loss only. No voice, line, alternate timer, or new game action.
import { beforeAll, expect, it } from "vitest";
import { Quaternion, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type ManState, type World } from "../src/core/world";
import { faceActsAt } from "../src/faces/acts";
import type { PotEnded } from "../src/game/events";
import { LOSS_ARG, lossAt, stepLoss } from "../src/scenes/donnie/loss";
import { headDrawnAt } from "../src/scenes/donnie/built/headdrawn";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import headTable from "../src/scenes/donnie/built/head.json";
import ownTable from "../src/scenes/donnie/built/own.json";
import { bendAt, FOLD, noteDip, stepDip } from "../src/scenes/men/dip";
import { mouthOf } from "../src/scenes/men/holds.tool";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { respond } from "../src/scenes/sal/puppet/respond";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";
import { system as donnie } from "../src/scenes/donnie";

const k = config.clock.tickHz / config.clock.puppetStepHz;
const told = { seatsIn: ["Sal", "Vince", "Donnie", "You"] as const };
const pot = (patch: Partial<PotEnded> = {}): PotEnded => ({
  kind: "pot_ended", endedBy: "showdown", winners: ["Sal"], lostAtTheEnd: ["Donnie"], ...patch,
} as PotEnded);
const start = 400;
const fixture = (variant = 0) => ({
  game: {
    view: { stage: "pot", showdown: { endedBy: "showdown", winners: ["Sal"], shown: [{ seat: "Donnie" }] } },
    pending: { what: "push_pot" }, waitingSince: start - 2,
  },
  men: { Donnie: { ...respond(pot(), "Donnie", told)[0], variant, actionSince: start, queue: [], awaits: [] } },
} as unknown as World);

it("only a non-dealing Donnie's own public shown loss, and only the announcement", () => {
  expect(respond(pot(), "Donnie", told)).toEqual([{ action: "lean back", args: [LOSS_ARG], look: "Sal" }]);
  expect(respond(pot({ winners: ["Donnie", "Sal"] }), "Donnie", told)).toEqual([{ action: "laugh" }]);
  expect(respond(pot({ lostAtTheEnd: ["Vince"] }), "Vince", told)).toEqual([{ action: "lean back", look: "Sal" }]);
  expect(respond(pot({ endedBy: "everyone_folded" }), "Donnie", told)).toEqual([{ action: "lean back", look: "Sal" }]);
  expect(respond(pot({ lostAtTheEnd: [] }), "Donnie", told).some(r => r.action === "lean back")).toBe(false);
  const dealing = { ...config, game: { ...config.game, dealer: "Donnie" } } as typeof config;
  expect(respond(pot(), "Donnie", told, dealing)).toEqual([{ action: "lean back", look: "Sal" }]);
  const reject = (patch: (w: World, s: ManState) => void) => {
    const w = fixture(), s = w.men.Donnie;
    patch(w, s);
    stepLoss(w, start, k);
    expect(s.showdownLoss).toBeUndefined();
  };
  reject(w => Object.assign(w.game.view!.showdown!, { shown: [] }));
  reject(w => Object.assign(w.game.view!.showdown!, { winners: ["Donnie"] }));
  reject(w => Object.assign(w.game, { pending: null }));
  reject(w => Object.assign(w.game, { waitingSince: start - k - 1 }));
  reject((_, s) => { s.args = ["pleased"]; });
  reject((_, s) => { s.args = []; });
  reject((_, s) => { s.cards = "held"; });
  reject((_, s) => { s.queue.push({ action: "ante", args: [], ticks: k }); });
  reject((_, s) => { s.startledAt = start - 1; });
  reject((_, s) => noteDip(s, "hands.fist.donnie", start - k));
});

it("all cut steps return from the live pose once and do not restart, also on an out-of-order read", () => {
  for (const variant of [0, 1, 2]) for (let cut = 1; cut < 26; cut++) {
    const w = fixture(variant), s = w.men.Donnie;
    stepLoss(w, start, k);
    expect(s.showdownLoss?.short).toBe(variant === 1);
    const before = JSON.parse(JSON.stringify(s));
    let prev = 0;
    for (let i = 1; i <= 26; i++) {
      const t = start + k * i;
      if (i === cut) Object.assign(s, { action: "answer", actionSince: t, args: [] });
      stepLoss(w, t, k);
      const now = lossAt(s, t, k);
      if (i <= cut) expect(now).toBe(lossAt(before, t, k));
      if (i > cut) expect(now).toBeLessThanOrEqual(prev);
      expect(Math.abs(now - prev)).toBeLessThanOrEqual(0.10001);
      expect(lossAt(s, t + k - 1, k)).toBe(now);
      prev = now;
    }
    expect(s.showdownLoss).toBeUndefined();
    expect(lossAt(before, start + 6*k, k)).toBeGreaterThan(0);
    expect(lossAt(s, start + 6*k, k)).toBe(0);
  }
});

it("a duck queued behind a busy hand keeps the original cue and deadline ahead of the loss", () => {
  for (const [cue, expired] of [[start - 4*k, false], [start - 32*k, true]] as const) {
    const w = fixture(), s = w.men.Donnie;
    s.busyUntil = start + k;
    noteDip(s, "use.bottle_rocket.launch", cue);
    stepDip(s, start, k);
    stepLoss(w, start, k);
    expect(s.showdownLoss).toBeUndefined();
    expect(s.dip).toEqual({ id: "G4.18", cue });
    stepDip(s, start + k, k);
    stepLoss(w, start + k, k);
    expect(s.dip).toEqual(expired ? undefined : { id: "G4.18", cue, since: start + k });
    expect(s.showdownLoss).toBeUndefined();
  }
});

it("a queued duck wins outright; mid-bend the hit is immediate and a single duck starts on the first upright step", () => {
  for (const cue of [-k, 0, k, 5*k, 11*k, 13*k, 17*k, 23*k, 26*k]) {
    const w = fixture(), s = w.men.Donnie;
    let first = -1, starts = 0, previous = 0;
    const hit = start + cue;
    for (let t = start; t < start + 80*k; t += k) {
      if (t === Math.max(start, hit)) {
        noteDip(s, "hands.fist.donnie", hit);
        s.startledAt = t - 1;
      }
      const eligible = lossAt(s, t, k) === 0 && t >= hit;
      if (first < 0 && eligible) first = t;
      stepDip(s, t, k);
      stepLoss(w, t, k);
      if (t === Math.max(start, hit)) {
        expect(s.startledAt).toBe(t - 1);
        expect(s.dip?.cue).toBe(hit);
        if (cue <= 0) expect(s.showdownLoss).toBeUndefined();
        noteDip(s, "use.firecrackers.string", t);
        expect(s.dip?.id).toBe("H1.06");
      }
      const amount = lossAt(s, t, k);
      expect(Math.abs(amount - previous)).toBeLessThanOrEqual(0.10001);
      if (t > hit) expect(amount).toBeLessThanOrEqual(previous);
      previous = amount;
      if (s.dip?.since === t) {
        starts++;
        expect(t).toBe(first);
        expect(t - hit).toBeLessThanOrEqual(11*k);
      }
      expect(Boolean(amount && bendAt(s, t, k))).toBe(false);
    }
    expect(starts).toBe(1);
    expect(s.dip).toBeUndefined();
  }
});

beforeAll(async () => { await readTheList(); }, 60_000);
it("mid-loss: a real hand cue, the first free body step, line and following ante; a separate impact flinches on its own tick", async () => {
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const w = engine.world, s = w.men.Donnie;
  engine.step(8370);
  const base = stillInputs(0, config).hands.right.wrist.p;
  // The same ten-tick approach as men.fist-grabcard, tracking his live head.
  engine.setSource({
    name: "scripted",
    at(t) {
      const input = stillInputs(t, config), dt = t - 8424;
      if (dt < 0 || dt >= 30) return input;
      const hand = input.hands.right, u = Math.min(1, (dt + 1) / 10, (29 - dt) / 18);
      const goal = s.headDrawn!.p;
      for (let i = 0; i < 3; i++) hand.wrist.p[i] = base[i] + u * (goal[i] - base[i] - (i === 1 ? 0.03 : 0));
      hand.curl = [1, 1, 1, 1, 1];
      return input;
    },
  });
  const seats = await seatThree("rough", false);
  const body = seats.men.Donnie as unknown as BuiltDonnie;
  body.stepped = false;
  let hit = -1, first = -1, home = -1, line = -1, ante = -1, peak = 0, starts = 0, loss = 0;
  let last: Vector3[] | undefined, predicted: Vector3 | undefined, turn: Quaternion | undefined;
  try {
    while (w.tick < 9100 && ante < 0) {
      engine.step(1);
      const t = w.tick;
      if (t === 8425) {
        // Alternate branch: a loose thing struck him, not the hand cue.
        // Check the real flinch writer on a copy without changing the night.
        const cut: World = JSON.parse(JSON.stringify(w));
        const ctx = { ...engine.ctx, random: createRandom(w.seed) };
        cut.things.happened = [{ what: "hit", id: "chip:1", at: [...s.headDrawn!.p], speed: 2, on: "Donnie" }];
        cut.game.happenings = [];
        donnie.step(cut, stillInputs(t, config), t, ctx);
        expect(cut.men.Donnie.startledAt).toBe(t);
        expect(faceActsAt(cut, "Donnie", t, config).filter(a => a.id === "F1.42").map(a => a.since)).toEqual([t]);
        cut.things.happened = [];
        for (let j = t + 1; j < t + k; j++) {
          cut.tick = j;
          donnie.step(cut, stillInputs(j, config), j, ctx);
        }
        expect(cut.men.Donnie.showdownLoss?.left).toBe(8428);
        expect(cut.men.Donnie.dip).toBeUndefined();
      }
      if (w.game.happenings.some(r => r.kind === "thing_done" && r.name === "hands.fist.donnie")) {
        expect(hit).toBe(-1);
        hit = t;
        expect(s.dip?.cue).toBe(t);
        expect(lossAt(s, t, k)).toBeGreaterThan(0);
      }
      if (s.showdownLoss?.since === t) loss++;
      if (s.dip?.since === t) { starts++; first = t; }
      peak = Math.min(peak, bendAt(s, t, k));
      if (first >= 0 && !s.dip && home < 0) home = t;
      if (w.talk.started.some(r => r.lineId === "H1.06")) line = t;
      if (s.action === "ante") ante = t;
      if (home >= 0 && t > home) continue;
      const d = body.drawAt(w, t);
      expect(d.order.includes("shown loss") && d.order.includes("dip")).toBe(false);
      const p = body.head!.root.localToWorld(new Vector3(...headTable.middleOwn));
      const q = body.head!.root.getWorldQuaternion(new Quaternion()).normalize();
      const wrists = Object.values(seats.bones.Donnie).map(b => b.getWorldPosition(new Vector3()));
      if (last) for (const [i, v] of wrists.entries()) expect(v.distanceTo(last[i]) * 1000).toBeLessThanOrEqual(BAR_MM);
      if (predicted) expect(predicted.distanceTo(p)).toBeLessThan(0.015);
      if (turn) expect(turn.angleTo(q)).toBeLessThan(0.30);
      const h = s.headDrawn!;
      expect(p.distanceTo(new Vector3(...h.p))).toBeLessThan(0.015);
      expect(mouthOf(body.head!).distanceTo(new Vector3(...h.mouth!))).toBeLessThan(0.015);
      expect(q.angleTo(new Quaternion(...h.q))).toBeLessThan(0.04);
      predicted = new Vector3(...h.next!.p);
      last = wrists; turn = q;
    }
    console.log("F1.41 interrupted", { hit, first, home, line, ante, peak });
    expect([loss, starts]).toEqual([1, 1]);
    expect(peak).toBe(FOLD);
    expect(first - hit).toBeLessThanOrEqual(12 * k);
    expect(home - first).toBe(30 * k);
    expect(line).toBeGreaterThan(hit);
    expect(ante).toBeGreaterThan(home);
  } finally { seats.leave(); }
}, 120_000);

it("real seed 2: one physical start, intact live look, both grips, head and mouth through the return on both rigs", async () => {
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  const w = engine.world, s = w.men.Donnie;
  const sets = await Promise.all([seatThree("rough", false), seatThree("film", false)]);
  const checks = sets.map(seat => {
    const body = seat.men.Donnie as unknown as BuiltDonnie, head = body.head!;
    body.stepped = false;
    const chest = body.root.getObjectByName("chest")!;
    const bones = ["spine_1", "chest", "neck", "head", "upper_arm_R", "forearm_R", "hand_R", "upper_arm_L", "forearm_L", "hand_L"]
      .map(n => body.root.getObjectByName(n)!);
    const points = () => bones.map(x => x.getWorldPosition(new Vector3()));
    const mid = () => head.root.localToWorld(new Vector3(...headTable.middleOwn));
    const m = { step: 0, centre: 0, turn: 0, gap: 0, next: 0, lips: 0, grip: 0, own: 0, below: 9, drop: 0 };
    let last: Vector3[] | undefined, prev: Vector3 | undefined, rot: Quaternion | undefined, forecast: Vector3 | undefined;
    let saved: { world: World; p: Vector3[] } | undefined;
    return {
      read(first: boolean) {
        const t = w.tick, amount = lossAt(s, t, k);
        const plain = { ...w, men: { ...w.men, Donnie: { ...s, showdownLoss: undefined } } };
        const off = body.drawAt(plain, t), old = points(), was = mid();
        const d = body.drawAt(w, t), now = points(), p = mid(), q = head.root.getWorldQuaternion(new Quaternion()).normalize();
        expect(d.order.filter(x => x === "shown loss").length).toBe(amount ? 1 : 0);
        expect(d.face?.eyes).toEqual(off.face?.eyes);
        expect(d.face?.shapes).toEqual(off.face?.shapes);
        for (const j of [6, 9]) m.grip = Math.max(m.grip, now[j].distanceTo(old[j]));
        if (first) { last = undefined; rot = undefined; prev = undefined; forecast = undefined; }
        if (forecast) m.next = Math.max(m.next, p.distanceTo(forecast));
        forecast = new Vector3(...s.headDrawn!.next!.p);
        const h = s.headDrawn!;
        m.gap = Math.max(m.gap, p.distanceTo(new Vector3(...h.p)));
        m.lips = Math.max(m.lips, mouthOf(head).distanceTo(new Vector3(...h.mouth!)));
        expect(q.angleTo(new Quaternion(...h.q))).toBeLessThan(0.04);
        if (amount > 0) {
          for (const key of ["jacket", "chain"] as const) {
            const mark = chest.localToWorld(new Vector3(...ownTable.fixed[key].at));
            m.own = Math.max(m.own, mark.distanceTo(new Vector3(...s.own![key]!)));
          }
          m.drop = Math.max(m.drop, was.y - p.y);
          m.below = Math.min(m.below, p.y - Math.hypot(...h.halfM) - TABLE.feltY - TABLE.railRise);
          if (!saved && amount === 1) saved = { world: JSON.parse(JSON.stringify(w)), p: now };
        } else expect(p.distanceTo(was)).toBeLessThan(1e-6);
        if (t % k === 0) {
          if (last && prev && rot) {
            for (const [j, point] of now.entries()) m.step = Math.max(m.step, point.distanceTo(last[j]));
            m.centre = Math.max(m.centre, p.distanceTo(prev));
            m.turn = Math.max(m.turn, q.angleTo(rot));
          }
          last = now; prev = p; rot = q;
        }
      },
      finish() {
        console.log("F1.41 seed 2", seat.tier, "metres and radians", m);
        expect(m.step * 1000).toBeLessThanOrEqual(BAR_MM);
        expect(m.centre * 1000).toBeLessThanOrEqual(BAR_MM);
        expect(m.turn).toBeLessThan(0.30);
        expect(m.grip).toBeLessThan(0.00001);
        expect(Math.max(m.gap, m.lips, m.next, m.own)).toBeLessThan(0.015);
        expect(m.below).toBeGreaterThan(0);
        expect(m.drop).toBeGreaterThan(0.12);
        expect(saved).toBeDefined();
        const slice = saved!.world, bytes = JSON.stringify(slice);
        body.drawAt(slice, slice.tick);
        points().forEach((p, j) => expect(p.distanceTo(saved!.p[j])).toBeLessThan(1e-5));
        expect(mid().distanceTo(new Vector3(...headDrawnAt(slice, slice.tick, config).p))).toBeLessThan(0.015);
        expect(JSON.stringify(slice)).toBe(bytes);
      },
    };
  });
  try {
    let announced = -1, faces = 0, starts = 0, total = 0;
    const cutPoints = new Map<number, Vector3>();
    const variants = new Set<number>();
    while (!w.game.over && w.tick < 40_000 && total < 3) {
      engine.step(1);
      const t = w.tick;
      if (faceActsAt(w, "Donnie", t, config).some(a => a.id === "F1.41" && a.since === t)) {
        announced = t; faces++;
      }
      if (s.showdownLoss?.since === t) {
        expect(t - announced).toBeGreaterThanOrEqual(0);
        expect(t - announced).toBeLessThan(k);
        starts++;
        variants.add(s.variant);
        cutPoints.clear();
      }
      if (announced < 0) continue;
      // The early return can add to the live turn instead of opposing it.
      // Every possible early cut of each real variant, including the step
      // that rejoins the unmodified clip, must still meet the speed bar.
      if (s.showdownLoss && t % k === 0) {
        const a = s.showdownLoss;
        for (let j = 1; j <= (a.short ? 7 : 14); j++) {
          const man = { ...s, showdownLoss: { ...a, left: a.since + j*k } };
          const slice = { ...w, men: { ...w.men, Donnie: man } };
          const p = new Vector3(...headDrawnAt(slice, t, config).p);
          const before = cutPoints.get(j);
          if (before) expect(p.distanceTo(before) * 1000).toBeLessThanOrEqual(BAR_MM);
          cutPoints.set(j, p);
        }
      }
      checks.forEach(c => c.read(announced === t));
      if (t >= announced + 108) {
        expect(s.showdownLoss).toBeUndefined();
        total++;
        announced = -1;
      }
    }
    expect([faces, starts, total, variants.size]).toEqual([3, 3, 3, 3]);
    checks.forEach(c => c.finish());
  } finally {
    sets.forEach(seat => seat.leave());
  }
}, 240_000);
