import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { SpokenLine } from "../src/core/world";
import type { ThingDone } from "../src/game/events";
import { gestureAt } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { alreadyAnswered, directionFor, eyesOnly, notePhysical } from "../src/scenes/men/physicals";
import { SHOP_GAGS } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";
import { MOMENT, MOMENTS } from "../src/talk/data";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const night = { preset: "night.later", seed: 1987, autoplay: false };
beforeAll(async () => { await readTheList(); }, 90_000);

// B10204. His hand and his receipt are still read inside the ticks written here from the start (1180, and 1080 for
// Sal). His words are read to the end of the gag's own take (src/shop/gags.ts) where that is longer: since the dealer's
// hand takes the price before the reach (B9264, B9290), a call about the ante can come due while a purchase is being
// answered, and his words wait for it. No row is shorter than it was.
const HAND_TICKS = 1180, SAL_TICKS = 1080;
const hz = clockNumbers().tickHz;
const rowTicks = (gag: string, written: number) => Math.max(written, Math.round((SHOP_GAGS[gag]?.seconds ?? 0) * hz));
const causeGap = Math.round(config.talk.betweenCausesSeconds * hz);
const longestWait = Math.round(Math.max(...Object.values(config.talk.gapSeconds).map(v => v ?? 0)) * hz);
const levelOf = (l: SpokenLine) => MOMENT.get(l.momentId ?? "")?.level ?? Infinity;
const spoken = (l: SpokenLine) => l.what === "line";

// kit/11-TALK.md, section 4: a lower level waits for a higher one and never talks over it; a line of level 1 or 2 is
// not stopped; another cause starts talk.betweenCausesSeconds after the last at the earliest (rule 7).
// `said` is every line started in the row, `beside` the other lines being said on the tick his started.
// His words start over nothing and are not cut. Where a line of a higher level was said after the thing and before
// his words, they start no sooner than the tick that line lets go (its end, or rule 7 after its start), and on that
// very tick wherever no wait of his own could still be running (the longest wait written is talk.gapSeconds' longest).
// Nothing here says how late that tick is.
const inTurn = (said: readonly SpokenLine[], beside: readonly SpokenLine[], id: string, stamp: number) => {
  const mine = said.find(l => l.lineId === id);
  expect(mine).toBeDefined();
  if (!mine) return;
  expect(mine.cutTick).toBeNull();
  expect(beside.map(l => l.lineId)).toEqual([]);
  for (const l of said) if (l !== mine && spoken(l) && l.startTick <= mine.startTick) expect(l.cutTick ?? l.endTick, l.lineId).toBeLessThanOrEqual(mine.startTick);
  const front = said.filter(l => l !== mine && spoken(l) && levelOf(l) < levelOf(mine) && l.endTick > stamp && l.startTick < mine.startTick).at(-1);
  if (!front) return;
  const free = Math.max(front.endTick, front.startTick + causeGap);
  expect(mine.startTick).toBeGreaterThanOrEqual(free);
  if (free >= stamp + longestWait) expect(mine.startTick).toBe(free);
};

it("the turn check itself: a tick early, a tick late and a line beside his are each caught", () => {
  const game = MOMENTS.find(m => m.level === 1)!.id, answer = MOMENTS.find(m => m.level === 2)!.id;
  const line = (lineId: string, momentId: string, startTick: number, endTick: number): SpokenLine => ({ lineId, speaker: "Sal", what: "line", startTick, endTick, cutTick: null, momentId });
  const row = (start: number) => [line("bought", answer, 861, 1075), line("call", game, 1075, 1215), line("his", answer, start, start + 300)];
  inTurn(row(1215), [], "his", 940);
  expect(() => inTurn(row(1214), [], "his", 940)).toThrow();
  expect(() => inTurn(row(1216), [], "his", 940)).toThrow();
  expect(() => inTurn(row(1215), [line("other", answer, 1200, 1300)], "his", 940)).toThrow();
  expect(() => inTurn(row(1215).map(l => (l.lineId === "his" ? { ...l, cutTick: 1300 } : l)), [], "his", 940)).toThrow();
  expect(() => inTurn(row(1215).slice(0, 2), [], "his", 940)).toThrow();
  // A short call: rule 7 after its start is later than its end. No call in front: nothing is asked of the tick.
  inTurn([line("call", game, 130, 189), line("his", answer, 220, 400)], [], "his", 60);
  expect(() => inTurn([line("call", game, 130, 189), line("his", answer, 219, 400)], [], "his", 60)).toThrow();
  inTurn([line("bought", answer, 220, 596), line("his", answer, 596, 900)], [], "his", 350);
});

// Drop just this line on the boundary where the man reads the talk.
// The shop, the bet, the talk queue and the other two men keep stepping.
// The live case must still make the same stroke only once, even when
// his words don't start until his hand has already gone home.
const cases = [
  ["hands.slap.donnie", "Donnie", "H1.03"],
  ["hands.pat.donnie", "Donnie", "H1.09"],
  ["hands.drink.donnie", "Donnie", "H1.12"],
  ["use.lighter.flame.vince", "Vince", "C9.04"],
  ["temper.vince.2", "Vince", "H2.04"],
  ["temper.donnie.2", "Donnie", "H2.06"],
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
      const said: SpokenLine[] = [];
      let beside: SpokenLine[] = [];
      // What the row had read when the ticks written for his hand were up.
      const read = () => ({ stamp, seen: s.replies?.seen[id], strokes: starts.size, first, home, contact, wager: [...wager], looks: [...looks] });
      let hand: ReturnType<typeof read> | undefined;
      for (let t = 0; t < rowTicks(gag, HAND_TICKS); ++t) {
        if (t === HAND_TICKS) hand = read();
        if (silent) {
          w.talk.coming = w.talk.coming.filter(l => l.lineId !== id);
          w.talk.speaking = w.talk.speaking.filter(l => l.lineId !== id);
        }
        engine.step(1);
        const now = w.tick;
        for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === gag) stamp = h.happenedTick!;
        if (w.talk.started.some(l => l.lineId === id)) spoke = now;
        for (const l of w.talk.started) {
          said.push(l);
          if (l.lineId === id) beside = w.talk.speaking.filter(o => o !== l && spoken(o));
        }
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
      // His hand, inside the ticks written for it.
      hand ??= read();
      expect(hand.stamp).toBeGreaterThan(0);
      expect(hand.seen).toBe(hand.stamp);
      expect(hand.strokes).toBe(1);
      expect(hand.first).toBeGreaterThan(hand.stamp);
      expect(hand.home).toBeGreaterThan(hand.first);
      expect(hand.contact).toBeGreaterThanOrEqual(6 * k);
      expect(hand.wager.length).toBeGreaterThan(0);
      if (id === "H1.08") expect(hand.looks).toEqual(["your-hand", "You"]);
      if (id === "G4.03") expect(hand.looks).toEqual(["You", "show-left"]);
      if (id === "G5.06") expect(hand.looks).toEqual(["show-right"]);
      if (id === "H1.14") expect(hand.looks).toEqual(["cards"]);
      if (id === "H1.13" || id === "H1.14" || id === "H1.17") expect(hand.first).toBeGreaterThan(hand.wager.at(-1)!);
      // His words, to the end of the row: no second stroke comes with them, however late they are.
      expect(stamp).toBe(hand.stamp);
      expect(s.replies?.seen[id]).toBe(stamp);
      expect(starts.size).toBe(1);
      expect([first, home, contact, looks]).toEqual([hand.first, hand.home, hand.contact, hand.looks]);
      expect(spoke).toBeGreaterThan(stamp);
      expect(heard === 0).toBe(silent);
      if (["H1.08", "G4.03", "G5.06", "G5.17", "G5.16"].includes(id)) expect(hand.home).toBeLessThan(spoke);
      inTurn(said, beside, id, stamp);
      return { first: hand.first, home: hand.home, contact: hand.contact, wager: hand.wager };
    };
    expect(play(true)).toEqual(play(false));
  }, 30_000);
}

for (const [gag, id, lean] of [
  ["use.lighter.flame.sal", "C9.03", "lean in"],
  ["hands.fist.sal", "H1.04", "lean back"],
] as const) {
  it(id + ": the same answer without dialogue, no second lean with it", () => {
    const play = (silent: boolean) => {
      const { engine } = startNight({ ...night, gag });
      const w = engine.world, s = w.men.Sal;
      let stamp = -1, words = false;
      const answers = new Set<number>();
      const said: SpokenLine[] = [];
      let beside: SpokenLine[] = [];
      // What the row had read when the ticks written for his answer were up.
      const read = () => ({ stamp, seen: s.replies?.seen[id], waiting: [...(s.replies?.waiting ?? [])], answers: [...answers] });
      let answer: ReturnType<typeof read> | undefined;
      for (let t = 0; t < rowTicks(gag, SAL_TICKS); ++t) {
        if (t === SAL_TICKS) answer = read();
        if (silent) {
          w.talk.coming = w.talk.coming.filter(l => l.lineId !== id);
          w.talk.speaking = w.talk.speaking.filter(l => l.lineId !== id);
        }
        engine.step(1);
        for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === gag) stamp = h.happenedTick!;
        for (const l of w.talk.started) {
          said.push(l);
          if (l.lineId === id) beside = w.talk.speaking.filter(o => o !== l && spoken(o));
        }
        if (s.lineId === id) {
          words = true;
          expect(s.action).not.toBe(lean);
        }
        if (s.action === "answer" && s.args[0] === gag) answers.add(s.actionSince);
      }
      // His answer, inside the ticks written for it.
      answer ??= read();
      expect(answer.stamp).toBeGreaterThan(0);
      expect(answer.seen).toBe(answer.stamp);
      expect(answer.waiting).toEqual([]);
      expect(answer.answers.length).toBe(1);
      // His words, to the end of the row: no second answer comes with them.
      expect(stamp).toBe(answer.stamp);
      expect(words).toBe(!silent);
      expect(s.replies?.seen[id]).toBe(stamp);
      expect(s.replies?.waiting).toEqual([]);
      expect([...answers]).toEqual(answer.answers);
      inTurn(said, beside, id, stamp);
      return answer.answers;
    };
    expect(play(true)).toEqual(play(false));
  }, 60_000);

  it(id + ": a second touch does not lose the first receipt; a line on its own still moves him", () => {
    for (const cue of [10, 12, 15, undefined]) {
      const { engine } = startNight(night);
      const w = engine.world, s = w.men.Sal;
      engine.step(8 * k - 1);
      const first: ThingDone = { kind: "thing_done", name: gag, man: "Sal", tick: 11, hand: 1, happenedTick: 10 };
      notePhysical(s, "Sal", first, 12, k);
      notePhysical(s, "Sal", { ...first, tick: 12, happenedTick: undefined }, 13, k);
      notePhysical(s, "Sal", first, 14, k);
      const copy = JSON.parse(JSON.stringify(s));
      expect(copy.replies).toEqual({ seen: { [id]: 12 }, previous: [{ id, cue: 10 }], waiting: [] });
      const answered = cue === 10 || cue === 12;
      expect(alreadyAnswered(copy, id, cue)).toBe(answered);
      w.talk.speaking = [{ speaker: "Sal", lineId: id, setOffTick: cue, what: "line", startTick: w.tick, endTick: w.tick + 100, cutTick: null, momentId: null }];
      engine.step(1);
      expect(s.lineId).toBe(id);
      expect(s.action === lean).toBe(!answered);
    }
  });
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
