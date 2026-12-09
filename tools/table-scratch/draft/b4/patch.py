import re
p='/home/user/workspace/VR-Poker/src/scenes/table/letgo.ts'
s=open(p).read()
a='''  /** True when it goes round what stands between (only when asked to: `round`). */
  round: boolean;
}'''
b='''  /** True when it goes round what stands between (only when asked to: `round`). */
  round: boolean;
  /** True when it comes by the lifted way: up where it lies, level over what stands between, down on the place asked for (B1396 4). */
  lifted: boolean;
}'''
assert a in s; s=s.replace(a,b)
a='''  const stay = (by: string): SlideBack => ({ ticks: 0, ends: from, arrives: far <= 1e-6, stoppedBy: far <= 1e-6 ? "" : by, shortM: far, round: false });'''
b='''  const stay = (by: string): SlideBack => ({ ticks: 0, ends: from, arrives: far <= 1e-6, stoppedBy: far <= 1e-6 ? "" : by, shortM: far, round: false, lifted: false });'''
assert a in s; s=s.replace(a,b)
a='''      return { ticks, ends: [to[0], to[1]], arrives: true, stoppedBy: "", shortM: 0, round: true };
    }
  }
'''
b='''      return { ticks, ends: [to[0], to[1]], arrives: true, stoppedBy: "", shortM: 0, round: true, lifted: false };
    }
  }
  // STOPPED BY A STANDING THING (B1396 4): it comes by the lifted way, where the place asked for is one it may
  // be set down on: the whole of it on the felt, off the ranking card, LET_GO.standClearM clear of every
  // standing thing as it will lie. Up where it lies, level LET_GO.liftClearM over the top of what stands
  // between, down on the place; turned as it lies all the way. Else it stops short, as before.
  if (ok < steps && by !== "" && by !== "the felt's edge" && outAt(to[0], to[1]) <= TABLE.feltRadius - LET_GO.edgeM && !overCardAt(to[0], to[1])
    && gapsAt(to[0], to[1]).every((g) => g.gap >= LET_GO.standClearM - 1e-9)) {
    const q = qUnit(t.q);
    const over = liftedWay(list, t, st, to, q);
    forget(t);
    const ticks = startGoWay(things, t, over.pts, q, over.turnOn);
    return { ticks, ends: [to[0], to[1]], arrives: true, stoppedBy: "", shortM: 0, round: false, lifted: true };
  }
'''
assert a in s; s=s.replace(a,b)
a='''  return { ticks, ends, arrives: ok === steps, stoppedBy: ok === steps ? "" : by, shortM: Math.hypot(to[0] - ends[0], to[1] - ends[1]), round: false };'''
b='''  return { ticks, ends, arrives: ok === steps, stoppedBy: ok === steps ? "" : by, shortM: Math.hypot(to[0] - ends[0], to[1] - ends[1]), round: false, lifted: false };'''
assert a in s; s=s.replace(a,b)
a='''//   - WHAT STANDS BETWEEN STOPS IT (B357: "A sliding thing never pushes another thing"): every thing that is not
//     flat, and every flat thing whose top is LET_GO.pileM over the felt or more (a stack, a pile). The thing's
//     own outline, as it lies, comes no nearer one of them than LET_GO.standClearM; it slides to the last place
//     of the line where that holds and lies there. Nothing is pushed.
'''
b='''//   - WHAT STANDS BETWEEN STOPS THE WAY ON THE FELT (B357: "A sliding thing never pushes another thing"): every
//     thing that is not flat, and every flat thing whose top is LET_GO.pileM over the felt or more (a stack, a
//     pile). The thing's own outline, as it lies, comes no nearer one of them than LET_GO.standClearM. Nothing
//     is pushed.
//   - STOPPED SO, IT COMES BY THE LIFTED WAY (the lead's B1396 (4), Dec 6, 2026: "when the way on the felt is
//     stopped by a standing thing, the thing comes home by the lifted way. Bars: 21 of 21 arrive for a stack, a
//     card and the keys; nothing else moves over 0.5 mm; the least gap to a standing thing 2 mm on every tick;
//     no step over 50 mm."): straight up where it lies, level LET_GO.liftClearM over the top of every standing
//     thing its widest reach passes within LET_GO.standClearM of, and straight down on the place asked for
//     (liftedWay, the way a let-go thing goes home by). Asked to go round, the way round on the felt is tried
//     first. Only where the place asked for is one it may not be set down on (part of it off the felt, over
//     the ranking card, or nearer a standing thing than LET_GO.standClearM) does it slide to the last place of
//     the line that is clear and lie there, as it did before that ruling.
'''
assert a in s; s=s.replace(a,b)
a=''' * What stands between stops it short (see above): `arrives` is then false and `stoppedBy` names it; with
 * nowhere to go at all `ticks` is 0 and it is not touched. With `round` it goes round what stands between
 * where there is a way round.
 */'''
b=''' * Where a standing thing stops the way on the felt it comes by the lifted way (`lifted`), and arrives. What
 * stops it short (the felt's edge, the ranking card, a place asked for that it may not be set down on): `arrives`
 * is then false and `stoppedBy` names it; with nowhere to go at all `ticks` is 0 and it is not touched. With
 * `round` it goes round what stands between where there is a way round, before the lifted way is taken.
 */'''
assert a in s; s=s.replace(a,b)
open(p,'w').write(s)
