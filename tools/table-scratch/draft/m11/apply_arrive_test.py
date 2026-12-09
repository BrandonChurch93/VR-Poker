import sys
root=sys.argv[1]
p=root+'/tests/table.touchlate.test.ts'; s=open(p).read()
old='''import { STEPS, forgetNoSteps, registerHandSteps, registerTouchTick, type HandMove, type StepsGiver, type TouchNamer } from "../src/scenes/table/handsteps";'''
new='''import { STEPS, forgetNoSteps, landingTickOf, registerHandSteps, registerTouchTick, type HandMove, type StepsGiver, type TouchNamer } from "../src/scenes/table/handsteps";'''
assert s.count(old)==1; s=s.replace(old,new)
s=s.rstrip()+'''

// THE ARRIVAL AFTER A LATE LET GO (the lead's B2813 (2)(c): "the arrival stays on the clock's tick while the
// slide left is at least half its own length, else late by the difference"; B2901 (3), Dec 7, 2026: "my
// choice is (c), the slide between half and whole its length with the first step held at 50 mm and the
// slowing kept, so the 60 mm row never reads red and a stack still comes to rest softly. ... (b) is out: a
// stop in one tick reads as a snap.").
// With the first step held at 50 mm a slide of half its own ticks is an even pace: it has no slowing left.
// So the least is a share of its own length between the two (STEPS.lateLeastShare).
describe("the arrival after a late let go (B2813 (2)(c), B2901 (3))", () => {
  /** The stack's steps after the tick `letGo`, in metres, to its rest; and the tick it is at rest from. */
  const slideOf = (got: Vec3[], letGo: number) => {
    const steps: number[] = [];
    let rests = -1;
    for (let tick = letGo + 1; tick <= END; tick++) {
      const step = far(got[tick - FIRST]!, got[tick - FIRST - 1]!);
      if (far(got[tick - FIRST]!, TO) === 0 && rests < 0) rests = tick;
      if (rests < 0 || tick === rests) steps.push(step);
    }
    return { steps, rests };
  };

  it("a stack let go late by 1 to 72 ticks comes to rest on the clock's tick while that leaves the slide the least share of its own length or more, else after the least share of it; the first step of the slide is its longest and 50 mm or less, the steps never grow, the last is under 15 mm; not late, it is the slide as it was to the last bit", () => {
    const { move } = stampedStack(null);
    const s = madeUp(move)!;
    const plain = placesWith(null, null);
    const clockRests = slideOf(plain, s.letGo).rests;
    const own = clockRests - s.letGo;
    const least = Math.ceil(own * STEPS.lateLeastShare);
    expect(clockRests).toBe(landingTickOf(move, s, clock.tickHz));
    expect(own, "the slide's own length, in ticks").toBeGreaterThanOrEqual(8);
    expect(placesWith(null, lateBy(0, null)).map((p) => p.join(","))).toEqual(plain.map((p) => p.join(",")));
    const lines: string[] = [];
    for (const late of [1, 2, 3, 4, 8, 16, 40, 72]) {
      const got = placesWith(null, lateBy(late, null));
      const letGo = s.letGo + late;
      const r = slideOf(got, letGo);
      const n = r.rests - letGo;
      const want = Math.max(own - late, least);
      const first = r.steps[0]!;
      const last = r.steps[r.steps.length - 1]!;
      let grows = 0;
      for (let i = 1; i < r.steps.length; i++) if (r.steps[i]! > r.steps[i - 1]! + 1e-12) grows++;
      lines.push(`late ${late}: the slide ${n} ticks (its own ${own}, the least ${least}); at rest ${r.rests - clockRests} ticks after the clock's tick, ${own - n} sooner than a slide of its own length; first step ${(first * 1000).toFixed(1)} mm, last ${(last * 1000).toFixed(1)} mm, steps that grow ${grows}`);
      expect(n, `late ${late}: the slide's ticks`).toBe(want);
      expect(r.rests - clockRests, `late ${late}: ticks after the clock's tick`).toBe(Math.max(0, late - (own - least)));
      expect(first, `late ${late}: the first step`).toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
      expect(Math.max(...r.steps), `late ${late}: the longest step`).toBe(first);
      expect(grows, `late ${late}: steps longer than the one before`).toBe(0);
      expect(last, `late ${late}: the last step before it rests`).toBeLessThan(0.015);
    }
    console.log(`MEASURED a stack of Vince's, the made-up giver (a way of ${(far(plain[s.letGo - FIRST]!, TO) * 1000).toFixed(0)} mm after the let go, its own slide ${own} ticks, first step ${(far(plain[s.letGo + 1 - FIRST]!, plain[s.letGo - FIRST]!) * 1000).toFixed(1)} mm, last ${(far(plain[clockRests - FIRST]!, plain[clockRests - 1 - FIRST]!) * 1000).toFixed(1)} mm):\\n  ${lines.join("\\n  ")}`);
  });

  it("night.first played to its end, seeds 2, 1987 and 3, the made-up giver at the three seats, every move of a stack let go 24, 40, 60 or 72 ticks late in turn: each slide is its least share or what the clock leaves, never its own length; no step of a slide is over 50 mm; no stack is at rest later than its hand is late", { timeout: 600_000 }, () => {
    const LATES = [24, 40, 60, 72] as const;
    const lines: string[] = [];
    const held: (() => void)[] = [];
    for (const seed of [2, 1987, 3]) {
      let nthMove = 0;
      const lates = new Map<string, number>();
      const lateOf = (move: Readonly<HandMove>): number => {
        const key = `${move.thing}|${move.first}`;
        if (!lates.has(key)) lates.set(key, LATES[nthMove++ % LATES.length]!);
        return lates.get(key)!;
      };
      const namer: TouchNamer = (move) => lateBy(lateOf(move), null)(move, 0, null as unknown as World);
      for (const man of MEN) takeAway.push(registerHandSteps(man, madeUp));
      for (const man of MEN) takeAway.push(registerTouchTick(man, namer));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world;
      type Seen = { first: number; at: Vec3 | null; letGo: number; own: number; clockRests: number; late: number; rests: number; longest: number; last: number; cut: boolean };
      const seen = new Map<string, Seen>();
      const done: Seen[] = [];
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        night.engine.step(1);
        const tick = world.tick;
        for (const t of world.things.list as Thing[]) {
          if (t.kind !== "stack" || typeof t.data.mvSeat !== "string" || t.where === "away") continue;
          const on = stepsOnMove(world.things.list, t);
          if (!on || on.alone) continue;
          const first = Number(t.data.mvFirst);
          let m = seen.get(t.id);
          if (!m || m.first !== first) {
            const late = lateOf(on.move);
            const letGo = on.steps.letGo + late;
            const from = on.steps.holdAt(on.steps.letGo);
            const sits: Vec3 = [on.move.from[0] - on.steps.holdAt(on.steps.touch)[0], on.move.from[1] - on.steps.holdAt(on.steps.touch)[1], on.move.from[2] - on.steps.holdAt(on.steps.touch)[2]];
            const own = Math.max(1, Math.ceil((2 * far([from[0] + sits[0], from[1] + sits[1], from[2] + sits[2]], on.move.to)) / STEPS.goFirstStepM));
            m = { first, at: null, letGo, own, clockRests: on.steps.letGo + own, late, rests: -1, longest: 0, last: 0, cut: false };
            seen.set(t.id, m);
            done.push(m);
          }
          if (on.move.cutAt !== null && on.move.cutAt <= m.letGo) m.cut = true;
          const drawn = drawnOnMove(world, t, tick);
          const at: Vec3 | null = drawn ? (drawn.hidden ? null : drawn.p) : [t.p[0], t.p[1], t.p[2]];
          if (tick > m.letGo && m.rests < 0 && m.at && at) {
            const step = far(m.at, at);
            m.longest = Math.max(m.longest, step);
            if (far(at, on.move.to) < 1e-12) {
              m.rests = tick;
              m.last = step;
            }
          }
          m.at = at;
        }
      }
      while (takeAway.length) takeAway.pop()!();
      const over = world.game.over;
      held.push(() => expect(over, `seed ${seed}: the night was played to its end`).toBe(true));
      const read = done.filter((m) => !m.cut && m.rests > 0);
      const range = (xs: number[]) => (xs.length ? `${Math.min(...xs)} to ${Math.max(...xs)}` : "none");
      const n = read.map((m) => m.rests - m.letGo);
      const sooner = read.map((m) => m.own - (m.rests - m.letGo));
      const afterClock = read.map((m) => m.rests - m.clockRests);
      const laterThanHand = read.filter((m) => m.rests - m.clockRests > m.late).length;
      const asLateAsHand = read.filter((m) => m.rests - m.clockRests === m.late).length;
      const notLeast = read.filter((m) => m.rests - m.letGo !== Math.max(m.clockRests - m.letGo, Math.ceil(m.own * STEPS.lateLeastShare))).length;
      const longest = Math.max(...read.map((m) => m.longest));
      const last = Math.max(...read.map((m) => m.last));
      lines.push(`seed ${seed}, ${world.tick} ticks: ${done.length} moves of a stack with steps, ${done.filter((m) => m.cut).length} of them cut by the table at or before the late let go (they go alone), ${read.length} read; the slide's own length ${range(read.map((m) => m.own))} ticks, the slide as drawn ${range(n)} ticks, ${range(sooner)} ticks sooner than its own length; at rest ${range(afterClock)} ticks after the clock's tick (the hand ${range(read.map((m) => m.late))} late); as late as the hand ${asLateAsHand}, later than the hand ${laterThanHand}; the longest step of a slide ${(longest * 1000).toFixed(1)} mm, the longest last step ${(last * 1000).toFixed(1)} mm`);
      held.push(() => {
        expect(read.length, `seed ${seed}: slides read`).toBeGreaterThanOrEqual(20);
        expect(notLeast, `seed ${seed}: slides that are neither what the clock leaves nor the least share`).toBe(0);
        expect(laterThanHand, `seed ${seed}: stacks at rest later than the hand is late`).toBe(0);
        expect(asLateAsHand, `seed ${seed}: stacks at rest as late as the hand (a slide of its own length)`).toBe(0);
        expect(longest, `seed ${seed}: the longest step of a slide`).toBeLessThanOrEqual(STEPS.goFirstStepM + 1e-9);
      });
    }
    console.log(`MEASURED three nights, each move of a stack let go 24, 40, 60 or 72 ticks late in turn (the made-up giver; no man's own hand is read here):\\n  ${lines.join("\\n  ")}`);
    for (const bar of held) bar();
  });
});
'''
open(p,'w').write(s)
print("applied")
