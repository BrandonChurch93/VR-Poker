def rep(s,a,b,n=1):
    assert s.count(a)==n, (a[:70], s.count(a))
    return s.replace(a,b)
p='src/scenes/sal/built/moneyway.ts'
s=open(p).read()
s=rep(s,'''  share: number;
  coming: boolean;
}
''','''  share: number;
  coming: boolean;
  /** The first and the last tick of its path. */
  t0: number;
  end: number;
}
''')
s=rep(s,'''        share: 1 - (tick - t0) / (end - t0),
        coming: false,
''','''        share: 1 - (tick - t0) / (end - t0),
        coming: false,
        t0,
        end,
''')
s=rep(s,'''(out ??= []).push({ id: t.id, kind: t.kind, p: at.p, q: at.q, share: (tick - t0) / (end - t0), coming: true });''',
'''(out ??= []).push({ id: t.id, kind: t.kind, p: at.p, q: at.q, share: (tick - t0) / (end - t0), coming: true, t0, end });''')
s=rep(s,'''/**
 * The top the lift reads:''','''/**
 * A WAY'S SHARE AS HIS BODY STEPS (the lead's B3224 (2), B3246 (2); Dec 7, 2026). The clear swivels his right
 * elbow by a thing's share, and a share that goes on every tick moves his elbow on every tick (MEASURED 5.70,
 * 11.03 and 12.56 mm in one off-step tick, seeds 2, 1987 and 3: the swivel's change, the lift 0 to 0.5 mm of it).
 * His body does not move between its whole steps (B2864), so the clear reads the share as it stood on his body's
 * last whole step, and so that his arm has given way BEFORE the thing lands it reads the way as done on his last
 * whole step at or before the way's end: 0 until his first whole step after the way begins, 1 from his last
 * whole step at or before its end, evenly between (a leaving thing: 1 down to 0). It changes on his whole steps
 * alone. `last`: his body's last whole step at or before the tick drawn; `lastOfEnd`: the same for the way's
 * end. A way with no whole step of his after its first tick is read by the tick, as before.
 * A closed form of the way and the two ticks: nothing is kept between two drawings.
 */
export const moneyShareByStep = (m: MoneyOnWay, last: number, lastOfEnd: number): number => {
  if (!(lastOfEnd > m.t0)) return m.share;
  const done = Math.min(1, Math.max(0, (last - m.t0) / (lastOfEnd - m.t0)));
  return m.coming ? done : 1 - done;
};

/**
 * The top the lift reads:''')
open(p,'w').write(s)
p='src/scenes/sal/built/man.ts'
s=open(p).read()
s=rep(s,'''      // The stacks of his and his roll on a way (the lead's B2905 (A); moneyway.ts), the most read first.
      const way = moneyWay.filter((m) => m.share > 0 && (m.id === "roll.Sal.0" || m.id.startsWith("stack.Sal."))).sort((x, y) => y.share - x.share);
''','''      // The stacks of his and his roll on a way (the lead's B2905 (A); moneyway.ts), the most read first, each by
      // its share as his body steps (B3224 (2), B3246 (2); `moneyShareByStep`): the clear's swivel of his elbow
      // goes on his body's whole steps alone.
      const lastStep = safeTick - sinceBodyStep(safeTick, s.actionSince, k);
      const way =
        moneyWay.length === 0
          ? moneyWay
          : moneyWay
              .filter((m) => m.id === "roll.Sal.0" || m.id.startsWith("stack.Sal."))
              .map((m) => ({ ...m, share: moneyShareByStep(m, lastStep, m.end - sinceBodyStep(m.end, s.actionSince, k)) }))
              .filter((m) => m.share > 0)
              .sort((x, y) => y.share - x.share);
''')
s=rep(s,'import { moneyLiftShare, moneyOnWay, moneyTopWithWay, type MoneyOnWay } from "./moneyway";','import { moneyLiftShare, moneyOnWay, moneyShareByStep, moneyTopWithWay, type MoneyOnWay } from "./moneyway";')
open(p,'w').write(s)
print('ok')
