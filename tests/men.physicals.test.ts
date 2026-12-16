import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { ThingDone } from "../src/game/events";
import { gestureAt } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { directionFor, eyesOnly, notePhysical } from "../src/scenes/men/physicals";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const night = { preset: "night.later", seed: 1987, autoplay: false };
beforeAll(async () => { await readTheList(); }, 90_000);

// Drop just this line on the boundary where the man reads the talk.
// The shop, the bet, the talk queue and the other two men keep stepping.
// The live case must still make the same stroke only once, even when
// his words don't start until his hand has already gone home.
const cases = [
  ["hands.hair.donnie", "Donnie", "H1.13"],
  ["hands.hair.vince", "Vince", "H1.14"],
  ["hands.grab.chain.donnie", "Donnie", "H1.17"],
  ["hands.pat.vince", "Vince", "H1.08"],
  ["use.hairspray.spray.donnie", "Donnie", "G4.03"],
  ["use.clippers.hair.vince", "Vince", "G5.06"],
  ["use.tonic.nothing.vince", "Vince", "G5.17"],
  ["use.tonic.nothing.donnie", "Donnie", "G5.16"],
] as const;
for (const [gag, man, id] of cases) {
  it(gag + ": one response on the thing's clock, with or without his words", () => {
    expect(directionFor(gag)).toBe(id);
    const play = (silent: boolean) => {
      const { engine } = startNight({ ...night, gag });
      const w = engine.world, s = w.men[man];
      let stamp = -1, first = -1, home = -1, spoke = -1, contact = 0, heard = 0;
      const starts = new Set<number>(), looks: string[] = [], wager: number[] = [];
      for (let t = 0; t < 1180; ++t) {
        if (silent) {
          w.talk.coming = w.talk.coming.filter(l => l.lineId !== id);
          w.talk.speaking = w.talk.speaking.filter(l => l.lineId !== id);
        }
        engine.step(1);
        const now = w.tick;
        for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === gag) stamp = h.happenedTick!;
        if (w.talk.started.some(l => l.lineId === id)) spoke = now;
        if (s.lineId === id) ++heard;
        const g = gestureAt(s, now, k);
        if (s.action === "ante") {
          wager.push(now);
          expect(g?.id).not.toBe(id);
        }
        if (g?.id !== id) {
          if (first >= 0 && home < 0) home = now;
          if (home > 0 && id === "H1.08") expect(s.lookAt).not.toBe("your-hand");
          continue;
        }
        expect(s.gesture?.event).toBe(gag);
        starts.add(s.gesture!.since!);
        if (first < 0) first = now;
        if (s.lookAt && looks.at(-1) !== s.lookAt) looks.push(s.lookAt);
        if (g.share !== 1) continue;
        const p = linePoseAt(w, man, now, k);
        if (eyesOnly(id)) expect(p).toBeNull();
        else {
          expect(p?.id).toBe(id);
          expect(!!p?.L).toBe(id === "H1.13");
        }
        ++contact;
      }
      expect(stamp).toBeGreaterThan(0);
      expect(s.replies?.seen[id]).toBe(stamp);
      expect(starts.size).toBe(1);
      expect(first).toBeGreaterThan(stamp);
      expect(home).toBeGreaterThan(first);
      expect(contact).toBeGreaterThanOrEqual(6 * k);
      expect(wager.length).toBeGreaterThan(0);
      expect(spoke).toBeGreaterThan(stamp);
      expect(heard === 0).toBe(silent);
      if (id === "H1.08") expect(looks).toEqual(["your-hand", "You"]);
      if (id === "G4.03") expect(looks).toEqual(["You", "show-left"]);
      if (id === "G5.06") expect(looks).toEqual(["show-right"]);
      if (id === "H1.14") expect(looks).toEqual(["cards"]);
      if (id === "H1.13" || id === "H1.14" || id === "H1.17") expect(first).toBeGreaterThan(wager.at(-1)!);
      else expect(home).toBeLessThan(spoke);
      return { first, home, contact, wager };
    };
    expect(play(true)).toEqual(play(false));
  }, 30_000);
}

it("coalesces repeated contact, queues a second target behind the ante, and forgets neither across a seek", () => {
  const { engine } = startNight(night);
  const w = engine.world, s = w.men.Donnie;
  engine.step(212);
  expect(s.action).toBe("ante");
  const post = (name: string, happenedTick: number) => {
    const e: ThingDone = { kind: "thing_done", name, man: "Donnie", tick: w.tick, hand: 1, happenedTick };
    notePhysical(s, "Donnie", e, w.tick, k);
    notePhysical(w.men.Vince, "Vince", e, w.tick, k);
  };
  const chain = "hands.grab.chain.donnie", cheek = "use.clippers.skin.donnie";
  post(chain, 209);
  post(chain, 209);
  post(chain, 210);
  post(cheek, 211);
  expect(w.men.Vince.replies).toBeUndefined();
  expect(s.replies?.waiting.map(r => r.cue)).toEqual([210, 211]);
  const starts: string[] = [];
  let last = "", cleared = false;
  for (let t = 212; t < 740; ++t) {
    engine.step(1);
    const g = gestureAt(s, w.tick, k);
    if (!g) { last = ""; continue; }
    expect(s.action).not.toBe("ante");
    if (last !== g.id) starts.push(g.id);
    last = g.id;
    if (!cleared && g.share === 1) {
      const since = s.gesture!.since, until = s.gesture!.until;
      post(chain, w.tick - 1);
      expect([s.gesture!.since, s.gesture!.until]).toEqual([since, until]);
      const copy = JSON.parse(JSON.stringify(s));
      expect(copy.replies).toEqual(s.replies);
      expect(gestureAt(copy, w.tick, k)).toEqual(g);
      cleared = true;
    }
    if (g.id === "cheek.donnie") post(chain, 209);
  }
  expect(cleared).toBe(true);
  expect(starts).toEqual(["H1.17", "cheek.donnie"]);
  expect(s.gesture).toBeUndefined();
  expect(s.replies?.waiting).toEqual([]);
});
