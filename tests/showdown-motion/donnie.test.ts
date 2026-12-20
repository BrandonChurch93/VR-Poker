import { beforeAll, expect, it } from "vitest";
import { Quaternion, Vector3 } from "three";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { faceActsAt } from "../../src/faces/acts";
import type { BuiltDonnie } from "../../src/scenes/donnie/built/man";
import { lossAt } from "../../src/scenes/donnie/loss";
import { bendAt, FOLD } from "../../src/scenes/men/dip";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { readTheList } from "../../src/sound/testing/listread";

const k = config.clock.tickHz / config.clock.puppetStepHz;
beforeAll(async () => { await readTheList(); });

// Find the pot independently of Donnie's animation. A missing or late reaction must fail.
function lossToSal() {
  const { engine } = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
  const w = engine.world, s = w.men.Donnie;
  while (!w.game.over && w.tick < 40_000) {
    engine.step(1);
    if (!w.game.happenings.some(e => e.kind === "pot_ended" && e.endedBy === "showdown" &&
        e.winners[0] === "Sal" && e.lostAtTheEnd.includes("Donnie"))) continue;
    expect(faceActsAt(w, "Donnie", w.tick, config)).toContainEqual(expect.objectContaining({ id: "F1.41", since: w.tick }));
    engine.step((k - w.tick % k) % k);
    expect(s.action).toBe("lean back");
    expect(s.lookAt).toBe("Sal");
    expect(s.showdownLoss).toEqual({ since: w.tick, short: false });
    return { engine, w, s, start: w.tick };
  }
  throw new Error("No shown loss to Sal in seed 3");
}

it("keeps both grips and the outside-sip head limit through the full loss to Sal on both rigs", async () => {
  const { engine, w, s, start } = lossToSal();
  const rigs = await Promise.all([seatThree("rough", false), seatThree("film", false)]);
  try {
    const rows = rigs.map(rig => {
      const body = rig.men.Donnie as unknown as BuiltDonnie;
      body.stepped = false; // the page's live look
      const hands = Object.values(rig.bones.Donnie);
      let previous: Quaternion | undefined, peak = 0, at = -1, drop = 0, grip = 0;
      return {
        draw() {
          const t = w.tick, mount = body.body.mount;
          // Draw-only control: identical clip and live look, without the extra bend.
          body.drawAt({ ...w, men: { ...w.men, Donnie: { ...s, showdownLoss: undefined } } }, t);
          const up = mount.getWorldPosition(new Vector3());
          const marks = hands.map(b => b.getWorldPosition(new Vector3()));
          const shown = body.drawAt(w, t);
          expect(shown.sipOff).toBe(0);
          expect(shown.order.includes("shown loss")).toBe(lossAt(s, t, k) > 0);
          const q = mount.getWorldQuaternion(new Quaternion()).normalize();
          const angle = previous ? previous.angleTo(q) : 0;
          if (angle > peak) { peak = angle; at = t; }
          previous = q;
          drop = Math.max(drop, up.y - mount.getWorldPosition(new Vector3()).y);
          hands.forEach((b, i) => { grip = Math.max(grip, marks[i].distanceTo(b.getWorldPosition(new Vector3()))); });
        },
        check() {
          console.log("Donnie to Sal", rig.tier, { start, at, peak, drop, grip });
          expect.soft(peak, rig.tier + " at " + at).toBeLessThan(0.24); // B5189
          expect(drop).toBeGreaterThan(0.12);
          expect(grip).toBeLessThan(1e-5);
        },
      };
    });
    for (let i = 0; i <= 26; i++) {
      if (i) engine.step(k);
      rows.forEach(row => row.draw());
    }
    expect(s.showdownLoss).toBeUndefined();
    rows.forEach(row => row.check());
  } finally { rigs.forEach(rig => rig.leave()); }
}, 120_000);

it("a real fist interrupts that loss; one duck starts on the first upright step before the next ante", () => {
  const { engine, w, s, start } = lossToSal();
  engine.setSource({
    name: "scripted",
    at(t) {
      const input = stillInputs(t, config), dt = t - start - 4 * k;
      if (dt < 0 || dt >= 30) return input;
      const hand = input.hands.right, p = hand.wrist.p, goal = s.headDrawn!.p;
      const u = Math.min(1, (dt + 1) / 10, (29 - dt) / 18);
      for (let i = 0; i < 3; i++) p[i] += u * (goal[i] - p[i] - (i === 1 ? 0.03 : 0));
      hand.curl = [1, 1, 1, 1, 1];
      return input;
    },
  });
  let hit = -1, duck = -1, home = -1, line = -1, peak = 0;
  while (!w.game.over && w.tick < start + 2_000 && s.action !== "ante") {
    engine.step(1);
    const t = w.tick, amount = lossAt(s, t, k);
    if (w.game.happenings.some(e => e.kind === "thing_done" && e.name === "hands.fist.donnie")) {
      expect(hit).toBe(-1);
      hit = t;
      expect(s.dip?.cue).toBe(hit);
      expect(amount).toBeGreaterThan(0);
    }
    if (hit >= 0 && duck < 0 && !amount) {
      expect(s.dip?.since).toBe(t);
      expect(t - hit).toBeLessThanOrEqual(12 * k);
      duck = t;
    }
    if (duck >= 0) {
      expect(s.showdownLoss).toBeUndefined();
      if (s.dip) expect(s.dip.since).toBe(duck);
      else if (home < 0) home = t;
    } else expect(s.dip?.since).toBeUndefined();
    peak = Math.min(peak, bendAt(s, t, k));
    if (w.talk.started.some(r => r.lineId === "H1.06")) line = t;
  }
  console.log("Donnie interrupted", { start, hit, duck, home, line, ante: w.tick });
  expect(hit).toBeGreaterThan(start);
  expect(peak).toBe(FOLD);
  expect(home - duck).toBe(30 * k);
  expect(line).toBeGreaterThan(hit);
  expect(s.action).toBe("ante");
  expect(w.tick).toBeGreaterThan(home);
}, 120_000);
