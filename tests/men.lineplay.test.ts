import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { noTurn, stillInputs, type SpokenLine, type Vec3, type World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import type { Head } from "../src/faces/head";
import { mouthOf } from "../src/scenes/men/holds.tool";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { gestureAt, stepGesture } from "../src/scenes/men/gesture";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { hold, makeThing, release } from "../src/scenes/table";
import { LINE } from "../src/scenes/table/layout";
import { potOf } from "../src/scenes/table/money";
import { PEANUT_REPLY } from "../src/scenes/table/peanut";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
const play = () => {
  const { engine } = startNight({ preset: "night.later", seed: 1987 });
  engine.step(300);
  return engine;
};
const point = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
const finger = (o: THREE.Object3D, s = "R") => {
  let bone: THREE.Object3D | undefined;
  o.traverse(t => { if ((t as THREE.Bone).isBone && t.name === "index_3_" + s) bone = t; });
  if (!bone) throw new Error("missing finger " + s);
  return point(bone);
};

// Real table releases. Only hand closure and initial speed are supplied. No
// script row, no invented contact, no chosen moment and no synthetic target.
function toss(engine: ReturnType<typeof play>, man: "Vince" | "Donnie") {
  const w = engine.world;
  const eye = w.hands.head.p;
  const p: Vec3 = [eye[0] / 2, eye[1] - 0.2, eye[2] - 0.35];
  const to = w.men[man].headDrawn!.p;
  const t = 0.35;
  const nut = makeThing(w.things, "peanut", p, { owner: "You" });
  expect(hold(w.things, nut.id, "right", { p, q: noTurn() })).toBeTruthy();
  release(w.things, nut.id, [(to[0] - p[0]) / t, (to[1] - p[1]) / t + 9.81 * t / 2, (to[2] - p[2]) / t]);
  w.hands.more.right.lastHeld = nut.id;
  w.hands.more.right.letGoAt = w.tick;
  return nut.id;
}

const speech = (lineId: string, speaker: ManName, startTick: number): SpokenLine =>
  ({ lineId, speaker, what: "line", momentId: null, startTick, endTick: startTick + 168, cutTick: null });
const acts: Record<ManName, string[]> = {
  Vince: ["G3.15", "G5.12", "H1.05"],
  Donnie: ["G3.07", "G3.16", "G4.10", "G4.24", "G5.03", "G5.05", "G5.11", "H1.13", "H1.17"],
  Sal: ["G5.07"],
};

beforeAll(async () => { await readTheList(); }, 90_000);

describe("hands that belong to an object or to a spoken line", () => {
  it("talk cannot commandeer a moving stack, glass, deck, held fan, queued move, guard, or an interrupted line", () => {
    const w = play().world;
    const s = w.men.Donnie;
    const line = speech("G5.03", "Donnie", w.tick - k * 18);
    w.talk.speaking = [line];
    s.lineId = line.lineId;
    s.lineSince = line.startTick;
    s.lineUntil = line.endTick;
    s.gesture = { id: line.lineId, cue: line.startTick, until: line.endTick, since: line.startTick };
    const here = (answer = false) => linePoseAt(w, "Donnie", w.tick, k, answer);
    for (const action of ["push a bet", "raise", "deal", "deal the draw", "top up", "sip", "take the money", "show his cards", "serve", "fold", "call"]) {
      s.action = action;
      expect(here(), action).toBeNull();
    }
    s.action = "idle";
    s.cards = "held";
    expect(here()?.R.share).toBe(1);
    expect(here()?.L).toBeUndefined();
    s.cards = "down";
    expect(here()?.L?.share).toBe(1);
    s.carried = [{ hand: "R", what: "glass", from: [0.1, 0.9, 0] }];
    expect(here()).toBeNull();
    s.carried = [];
    s.busyUntil = w.tick + 1;
    expect(here()).toBeNull();
    s.busyUntil = null;
    s.queue.push({ action: "ante", args: [], ticks: 4 });
    expect(here()).toBeNull();
    s.queue = [];
    expect(here(true)).toBeNull();
    line.cutTick = w.tick;
    s.lineId = null;
    stepGesture(w, "Donnie", w.tick, k);
    expect(here()).toBeNull();
    line.cutTick = null;
    line.endTick = w.tick;
    expect(here()).toBeNull();
  });
  it("starts at rest after a busy hand and finishes the withdrawal after the last word", () => {
    const w = play().world;
    const s = w.men.Vince;
    Object.assign(s, { lineId: "G5.12", lineSince: 300, lineUntil: 362, action: "ante", busyUntil: 340 });
    for (let tick = 300; tick < 340; tick += k) stepGesture(w, "Vince", tick, k);
    expect(s.gesture?.since).toBeUndefined();
    s.action = "idle";
    stepGesture(w, "Vince", 340, k);
    const atRest = gestureAt(s, 340, k)!;
    expect(atRest.share).toBe(0);
    expect(gestureAt(s, 344, k)?.share).toBeLessThan(0.1);
    s.lineId = null;
    // The wrist needs the whole approach even if the words run out first.
    // Check the stroke, not one sample at the former faster contact time.
    const touch = 340 + atRest.rise * k;
    const release = touch + atRest.hold * k;
    const home = release + atRest.fall * k;
    expect(touch).toBeGreaterThan(s.lineUntil);
    expect(home - 340).toBeLessThanOrEqual(50 * k);
    let previous = gestureAt(s, 360, k)!.share;
    for (let tick = 364; tick < home; tick += k) {
      stepGesture(w, "Vince", tick, k);
      const current = gestureAt(s, tick, k)!.share;
      if (tick < touch) expect(current).toBeGreaterThan(previous);
      else if (tick <= release) expect(current).toBe(1);
      else expect(current).toBeLessThan(previous);
      previous = current;
    }
    expect(previous).toBeLessThan(0.1);
    stepGesture(w, "Vince", home, k);
    expect(s.gesture).toBeUndefined();
  });
  for (const tier of ["rough", "film"] as const) {
    it(tier + ": caught over the pot from the relight, before Sal speaks; the money stays put", async () => {
      const seated = await seatThree(tier, true);
      try {
        const m = seated.men.Donnie;
        const n = startNight({ preset: "night.later", seed: 1987, byHands: true });
        n.setSource({ name: "scripted", at: t => ({ ...stillInputs(t, config), presses: [300, 910, 1160, 1240].includes(t) ? ["lamp.chain"] : [] }) });
        const w = n.engine.world;
        const money = () => potOf(w.things).map(t => [t.id, t.owner, ...t.p]);
        n.engine.step(300);
        const bank = money();
        expect(bank.length).toBeGreaterThan(0);
        let before = 0, during = 0, gone = 0, again = 0, worst = 0, jump = 0, when = 0;
        let held: THREE.Vector3 | undefined, prev: THREE.Vector3 | undefined, frame: World | undefined;
        const wrist = m.root.getObjectByName("hand_R")!;
        for (let i = 0; i < 1030; ++i) {
          n.engine.step(1);
          if (w.tick < 866) continue;
          const drawn = m.drawAt(w, w.tick) as { order: string[] };
          const pose = linePoseAt(w, "Donnie", w.tick, k);
          const tip = finger(m.root);
          const hand = point(wrist);
          const delta = prev ? hand.distanceTo(prev) : 0;
          if (w.tick <= 1120 && jump < delta) { jump = delta; when = w.tick; }
          prev = hand;
          if (w.room.lamp.pulls > 2) {
            if (pose?.id === "C8.04") again++;
            continue;
          }
          if (w.room.lamp.pulls !== 2) continue;
          if (w.tick >= 912 && w.tick <= 1020) expect(w.men.Sal.lookAt).toBe("Donnie");
          if (w.tick >= 1100 && !drawn.order.includes("line")) gone++;
          if (w.tick >= 1020) continue;
          if (!held) { held = tip; frame = structuredClone(w); }
          expect(money()).toEqual(bank);
          expect(pose?.id).toEqual("C8.04");
          expect(drawn.order).toContain("line");
          if (w.talk.speaking.some(l => l.lineId === "C8.04")) during++;
          else before++;
          worst = Math.max(worst, tip.distanceTo(held), tip.distanceTo(new THREE.Vector3(...pose!.R.at)));
        }
        console.log("MEASURED", tier, "first relight", { before, during, gone, again, worst, jump, when, tip: held?.toArray() });
        expect(before).toBeGreaterThan(28);
        expect(during).toBeGreaterThan(45);
        expect(gone).toBeGreaterThan(30);
        expect(again).toBe(0);
        expect(worst).toBeLessThan(0.012);
        expect(jump).toBeLessThanOrEqual(0.06);
        expect(Math.hypot(held!.x, held!.z)).toBeLessThan(LINE.potDiscRadius);
        expect(held!.y).toBeGreaterThan(config.seat.tableHeightM + 0.05);
        m.drawAt(frame!, frame!.tick);
        expect(finger(m.root).distanceTo(held!)).toBeLessThan(0.00001);
      } finally { seated.leave(); }
    }, 180_000);

    it(tier + ": every carry from the actual hit, then release, withdrawal and a free hand", async () => {
      const seated = await seatThree(tier, true);
      try {
        for (const man of ["Donnie", "Vince"] as const) {
          const m = seated.men[man];
          const e = play();
          if (man === "Vince") {
            for (let n = 0; n < 2; ++n) {
              toss(e, man);
              e.step(116);
              expect(e.world.things.peanutActs).toBeUndefined();
            }
          }
          const id = toss(e, man);
          let worst = 0, free = 0, touch = 0, away = 0, jump = 0;
          let mouthGap = Infinity;
          let previous: THREE.Vector3 | undefined;
          const steps: string[] = [];
          let saved: World | undefined, held: THREE.Vector3 | undefined;
          let approach: { world: World; wrist: THREE.Vector3 } | undefined;
          for (let n = 0; n < 52 + (PEANUT_REPLY[man] + PEANUT_REPLY.recover) * k; ++n) {
            e.step(1);
            const w = e.world;
            const a = w.things.peanutActs?.find(x => x.id === id);
            const p = linePoseAt(w, man, w.tick, k);
            const drawn = m.drawAt(w, w.tick) as { order: string[] };
            const wrist = point(seated.bones[man].R);
            if (previous && (a || (touch && !free))) jump = Math.max(jump, wrist.distanceTo(previous));
            previous = wrist;
            if (!a) {
              if (touch && !drawn.order.includes("line")) free++;
              continue;
            }
            const stage = Math.floor((w.tick - a.since) / k);
            if (man === "Vince" && stage === 3 && !approach) {
              expect(a.prior?.id).toBe("H2.04");
              expect(p?.leadIn?.share).toBeGreaterThan(0);
              approach = { world: structuredClone(w), wrist };
            }
            const tip = finger(m.root);
            const error = tip.distanceTo(new THREE.Vector3(...a.at));
            if (man === "Vince" && stage === PEANUT_REPLY.Vince && a.released && mouthGap === Infinity) {
              const mouth = mouthOf((m as unknown as { head: Head }).head);
              mouthGap = mouth.distanceTo(new THREE.Vector3(...a.at));
              console.log("MEASURED", tier, "peanut to drawn lips mm", mouthGap * 1000);
            }
            if ((w.tick - a.since) % k === 0) steps.push([stage, w.men[man].action, p?.id ?? "-", drawn.order.includes("line") ? Math.round(error * 1000) : "off"].join(":"));
            if (stage >= PEANUT_REPLY.meet && stage <= PEANUT_REPLY[man]) {
              expect(p?.leadIn).toBeUndefined();
              if (man === "Vince") expect(w.men.Vince.lookAt).toBe("cards");
              if (drawn.order.includes("line")) touch++;
              worst = Math.max(worst, error);
              if (stage === PEANUT_REPLY.meet + 1 && !saved) { saved = structuredClone(w); held = tip; }
            }
            if (a.released && p?.R.share && p.R.share < 1) away++;
          }
          console.log("MEASURED", tier, man, { touch, worst, away, free, jump }, steps.join(" "));
          expect(touch).toBeGreaterThanOrEqual((PEANUT_REPLY[man] - PEANUT_REPLY.meet) * k);
          if (man === "Vince") expect(mouthGap).toBeLessThan(0.012);
          expect(jump).toBeLessThanOrEqual(0.06);
          expect(worst).toBeLessThan(0.012);
          expect(away).toBeGreaterThan(8);
          expect(free).toBeGreaterThan(12);
          if (man === "Vince") {
            expect(approach).toBeDefined();
            m.drawAt(approach!.world, approach!.world.tick);
            expect(point(seated.bones[man].R).distanceTo(approach!.wrist)).toBeLessThan(0.00001);
          }
          expect(saved).toBeDefined();
          const was = JSON.stringify(saved);
          m.drawAt(saved!, saved!.tick);
          expect(finger(m.root).distanceTo(held!)).toBeLessThan(0.00001);
          expect(JSON.stringify(saved)).toBe(was);
        }
      } finally { seated.leave(); }
    }, 180_000);

    it(tier + ": poses rendered on the actual bodies, no displacement of the other hand, no game mutation", async () => {
      const seated = await seatThree(tier, false);
      const w = play().world;
      try {
        const log: string[] = [];
        for (const man of Object.keys(acts) as ManName[]) {
          const m = seated.men[man];
          const s = w.men[man];
          s.cards = "down";
          s.action = "idle";
          s.busyUntil = null;
          w.talk.speaking = [];
          delete s.gesture;
          m.drawAt(w, w.tick);
          const base = finger(m.root), left = finger(m.root, "L");
          for (const id of acts[man]) {
            const g = { id, cue: w.tick - 18 * k, since: w.tick - 18 * k, until: w.tick + 24 * k };
            s.gesture = g;
            g.since = w.tick - gestureAt(s, w.tick, k)!.rise * k;
            w.talk.speaking = [speech(id, man, g.since)];
            const pose = linePoseAt(w, man, w.tick, k);
            expect(pose?.id, man + " " + id).toEqual(id);
            const game = JSON.stringify(w.game);
            const result = m.drawAt(w, w.tick) as { order: string[] };
            const r = finger(m.root), l = finger(m.root, "L");
            const gap = r.distanceTo(new THREE.Vector3(...pose!.R.at));
            log.push(id + ":" + Math.round(gap * 1000));
            expect(gap, id).toBeLessThan(0.012);
            expect(result.order, id).toContain("line");
            expect(r.distanceTo(base), id).toBeGreaterThan(0.04);
            if (pose!.L) expect(l.distanceTo(left), id).toBeGreaterThan(0.06);
            else expect(l.distanceTo(left), id).toBeLessThan(0.02);
            expect(r.y, id).toBeGreaterThan(config.seat.tableHeightM);
            expect(JSON.stringify(w.game)).toBe(game);
          }
        }
        console.log("MEASURED", tier, "line fingertip shortfall in mm", log.join(" "));
      } finally { seated.leave(); }
    }, 180_000);
  }
});
