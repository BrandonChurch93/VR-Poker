# The mend of measurePen in clearRightStandingProps (src/scenes/sal/built/sip.ts), named in Report 151. Run from the repo's root.
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''      const measurePen = (): number => {
        let maxPen = 0;
''','''      // How deep the deepest point of his right arm's skin stands in the roll or a stack. `anyIn`: what a try
      // of the elbow or of the lift asks, which is only whether any point is still inside; it gets the first
      // one found, and no more points are placed. The tries that found him still in measured every point to
      // the end for a depth nobody read (the lead's B3371, B3712: 0.238 ms a draw in the dearest 1,000 ticks
      // of seed 2's night, film). The first measure of a call is made whole: its depth is `did.pen`.
      const measurePen = (anyIn = false): number => {
        let maxPen = 0;
''')
rep('''                  const pen = penY < penR ? penY : penR;
                  if (pen > maxPen) maxPen = pen;
''','''                  const pen = penY < penR ? penY : penR;
                  if (anyIn) return pen;
                  if (pen > maxPen) maxPen = pen;
''')
rep('''              const pen = qx < qy ? (qx < qz ? qx : qz) : (qy < qz ? qy : qz);
              if (pen > maxPen) maxPen = pen;
''','''              const pen = qx < qy ? (qx < qz ? qx : qz) : (qy < qz ? qy : qz);
              if (anyIn) return pen;
              if (pen > maxPen) maxPen = pen;
''')
rep('''        upperR.updateMatrixWorld(true);
        return measurePen();
      };
''','''        upperR.updateMatrixWorld(true);
        return measurePen(true);
      };
''')
rep('''        if (measurePen() <= 0) break;
        lift += 0.008;
''','''        if (measurePen(true) <= 0) break;
        lift += 0.008;
''')
open(p,'w').write(s)
print('pen mend laid')
