# The first of the left's two (clearStandingGlass, src/scenes/sal/built/sip.ts): a stage 1 try's measure stops
# at the first point found inside. Run from the repo's root.
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''      const measure = (): void => {
        maxIn = 0;
        maxTopInY = 0;
''','''      // How deep the deepest point of his left arm's skin stands in the glass (`maxIn`) and how far under its
      // top (`maxTopInY`). `anyIn`: what a try of stage 1 asks, which is only whether any point is still more
      // than 0.1 mm inside; it stops at the first one found and places no more points, and its two numbers
      // are read by nobody (a try that clears returns; where none clears the arm is put back and measured
      // whole). The tries that found him still in measured every point to the end (the lead's B3371, B3811:
      // 0.165 ms a draw in the dearest 1,000 ticks of seed 2's night, film).
      const measure = (anyIn = false): void => {
        maxIn = 0;
        maxTopInY = 0;
''')
rep('''            const depth = inR < inY ? inR : inY;
            if (depth > maxIn) maxIn = depth;
''','''            const depth = inR < inY ? inR : inY;
            if (depth > maxIn) maxIn = depth;
            if (anyIn && maxIn > 1e-4) return;
''')
rep('''          upper.updateMatrixWorld(true);
          measure();
          if (maxIn <= 1e-4) {
            clearedLift = lift;
''','''          upper.updateMatrixWorld(true);
          measure(true);
          if (maxIn <= 1e-4) {
            clearedLift = lift;
''')
rep('''            upper.updateMatrixWorld(true);
            measure();
            if (maxIn <= 1e-4) hi = mid;
''','''            upper.updateMatrixWorld(true);
            measure(true);
            if (maxIn <= 1e-4) hi = mid;
''')
open(p,'w').write(s)
print('left1 mend laid')
