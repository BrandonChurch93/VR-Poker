import sys
root=sys.argv[1]
p=root+'/src/scenes/table/handsteps.ts'; s=open(p).read()
old='''  /** The hold's place in the room, in metres, on any tick from `touch` to `letGo`. */
  holdAt(tick: number): Vec3;
}

/** A scene's giver'''
new='''  /** The hold's place in the room, in metres, on any tick from `touch` to `letGo`. */
  holdAt(tick: number): Vec3;
  /**
   * The tick the thing comes to rest on the push's own clock (the giver's let go and the slide after it), said
   * when the let go here is LATER than the giver's: a drawn hand on a carried road (onmove.ts,
   * `withNamedTouch`). The slide after such a let go is shortened toward that tick, to no less than
   * `STEPS.lateLeastShare` of its own length (the lead's B2813 (2)(c), B2901 (3)). Absent: its own length.
   */
  arriveBy?: number;
}

/** A scene's giver'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  /** A thing that goes alone with a way from a hand still on it (`HandMove.ride`) starts no slower than this, in metres a tick. */
  goLeastFirstStepM: 0.01,
} as const;'''
new='''  /** A thing that goes alone with a way from a hand still on it (`HandMove.ride`) starts no slower than this, in metres a tick. */
  goLeastFirstStepM: 0.01,
  /**
   * After a LATE let go (`HandSteps.arriveBy`) the slide takes no less than this share of its own length, in
   * ticks. Its first step stays `goFirstStepM` and it still slows to its stop, less steeply the shorter it
   * is: at a half it would go at an even pace and stop in one tick (ruled out, B2901 (3)); at the whole it
   * is the slide as it always was. MEASURED in closed form at this share, ways of 0.2 to 0.475 m: the last
   * step before it rests 6 to 12 mm (50 mm at a half, 1.3 to 3.1 mm at the whole).
   */
  lateLeastShare: 0.75,
} as const;'''
assert s.count(old)==1; s=s.replace(old,new)
old='''/** Where it is `n` ticks into such a way of `ticks` ticks. */
const goAt = (a: Vec3, b: Vec3, n: number, ticks: number): Vec3 => {
  const u = Math.min(1, Math.max(0, n / ticks));
  const e = 1 - (1 - u) * (1 - u);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};'''
new='''/** Where it is `n` ticks into such a way of `ticks` ticks. `power` is the slowing's: 2 for a slide of its own length (`goPower`). */
const goAt = (a: Vec3, b: Vec3, n: number, ticks: number, power = 2): Vec3 => {
  const u = Math.min(1, Math.max(0, n / ticks));
  const e = power === 2 ? 1 - (1 - u) * (1 - u) : 1 - Math.pow(1 - u, power);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e];
};
/**
 * The ticks of the slide after a let go on tick `leaves`. Its own length (`goTicks`) unless the let go was
 * late (`arriveBy` said) and less than that is left to the clock's tick: then what is left, and no less than
 * `STEPS.lateLeastShare` of its own length.
 */
const goTicksBy = (a: Vec3, b: Vec3, least: number, firstStepM: number, leaves: number, arriveBy: number | undefined): number => {
  const own = goTicks(a, b, least, firstStepM);
  if (arriveBy === undefined || !(arriveBy - leaves < own)) return own;
  return Math.max(1, Math.max(arriveBy - leaves, Math.ceil(own * STEPS.lateLeastShare)));
};
/**
 * The power of the slowing of a slide of `ticks` ticks whose own length is longer: the one that makes its
 * first step `firstStepM`, (1 - 1/ticks)^power = 1 - firstStepM / way, between 1 (an even pace) and 2 (the
 * slide of its own length). The first step is the longest for every power of 1 or more.
 */
const goPower = (a: Vec3, b: Vec3, ticks: number, firstStepM: number): number => {
  if (ticks >= goTicks(a, b, 1, firstStepM) || ticks <= 1) return 2;
  const way = far(a, b);
  if (!(way > firstStepM)) return 2;
  return Math.min(2, Math.max(1, Math.log(1 - firstStepM / way) / Math.log(1 - 1 / ticks)));
};'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  const ticks = goTicks(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepOf(move, steps, leaves));
  const n = tick - leaves;
  return n >= ticks ? { p: [move.to[0], move.to[1], move.to[2]], part: "landed" } : { p: goAt(at, move.to, n, ticks), part: "goes" };
};'''
new='''  const firstStepM = firstStepOf(move, steps, leaves);
  const ticks = goTicksBy(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepM, leaves, cut === null ? steps.arriveBy : undefined);
  const n = tick - leaves;
  if (n >= ticks) return { p: [move.to[0], move.to[1], move.to[2]], part: "landed" };
  return { p: goAt(at, move.to, n, ticks, cut === null && steps.arriveBy !== undefined ? goPower(at, move.to, ticks, firstStepM) : 2), part: "goes" };
};'''
assert s.count(old)==1; s=s.replace(old,new)
old='''  return leaves + goTicks(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepOf(move, steps, leaves));
};'''
new='''  return leaves + goTicksBy(at, move.to, cut === null ? 1 : Math.ceil(STEPS.aloneLeastSeconds * tickHz), firstStepOf(move, steps, leaves), leaves, cut === null ? steps.arriveBy : undefined);
};'''
assert s.count(old)==1; s=s.replace(old,new)
open(p,'w').write(s)
p=root+'/src/scenes/table/onmove.ts'; s=open(p).read()
old='''    return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt } };
  }'''
new='''    // A let go later than the giver's: the slide after it is shortened toward the tick the stack comes to rest
    // on the push's own clock (handsteps.ts, `arriveBy`; the lead's B2813 (2)(c), B2901 (3)).
    if (ownLetGo && letGo > on.steps.letGo) {
      const arriveBy = landingTickOf(move.cutAt === null ? move : { ...move, cutAt: null }, on.steps, config.clock.tickHz);
      return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt, arriveBy } };
    }
    return { move: cutAt === move.cutAt ? move : { ...move, cutAt }, steps: { touch, letGo, holdAt } };
  }'''
assert s.count(old)==1; s=s.replace(old,new)
open(p,'w').write(s)
print("applied")
