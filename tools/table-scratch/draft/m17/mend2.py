p='/tmp/wt2/src/scenes/table/letgo.ts'
s=open(p).read()
a='''    AHEAD_TALLY.talls++;
    const under = copy.p[1] - halfTallOf(copy);'''
b='''    // How tall it is as it is turned: halfTallOf reads its kind, its turn and whether it lies on its side, and
    // nothing else. Worked out when one of those is new; else the number of the tick before, which is the same.
    const cq = copy.q;
    const onSide = copy.data?.tip === true;
    if (!(cq[0] === tallQ[0] && cq[1] === tallQ[1] && cq[2] === tallQ[2] && cq[3] === tallQ[3] && onSide === tallOnSide)) {
      tallQ[0] = cq[0];
      tallQ[1] = cq[1];
      tallQ[2] = cq[2];
      tallQ[3] = cq[3];
      tallOnSide = onSide;
      AHEAD_TALLY.talls++;
      tall = halfTallOf(copy);
    }
    const under = copy.p[1] - tall;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''      const gaps = outlineGaps;
      const near = clearanceAt(st, copy.p[0], copy.p[2], r, under) < LET_GO.standClearM;
      AHEAD_TALLY.gaps += outlineGaps - gaps;'''
b='''      // clearBy says whether clearanceAt's least gap is under the margin, the same answer on every asking, and
      // asks an outline only where the thing's circle cannot tell (clearanceAt asked the first standing thing's
      // outline on every tick, whatever its circle said).
      const gaps = outlineGaps;
      const near = !clearBy(st, copy.p[0], copy.p[2], r, LET_GO.standClearM, under);
      AHEAD_TALLY.gaps += outlineGaps - gaps;'''
assert s.count(a)==1; s=s.replace(a,b)
a='''  const mm = `${LET_GO.standClearM * 1000} mm`;
  const clear = (atRest = false): string | null => {'''
b='''  const mm = `${LET_GO.standClearM * 1000} mm`;
  const tallQ: [number, number, number, number] = [NaN, NaN, NaN, NaN];
  let tallOnSide = false;
  let tall = 0;
  const clear = (atRest = false): string | null => {'''
assert s.count(a)==1; s=s.replace(a,b)
open(p,'w').write(s)
