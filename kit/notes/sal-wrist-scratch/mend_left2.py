# The second of the left's two (clearStandingGlass, src/scenes/sal/built/sip.ts): the measure after the arm is
# put back before stage 2 is the first measure's; it is not made again. Run from the repo's root.
p='src/scenes/sal/built/sip.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a))
    s=s.replace(a,b)
rep('''      measure();
      if (maxIn <= 1e-4) return false;

      hand.getWorldPosition(_pHandOrig);
''','''      measure();
      if (maxIn <= 1e-4) return false;
      // The first measure's two numbers, for stage 2 (see "Restore before Stage 2"). Kept inside this call only.
      const firstIn = maxIn;
      const firstTopInY = maxTopInY;

      hand.getWorldPosition(_pHandOrig);
''')
rep('''        upper.updateMatrixWorld(true);
        measure();
      }
''','''        upper.updateMatrixWorld(true);
        // His arm is as it came in (the three turns copied back), so its measure is the first measure's again:
        // the two numbers are taken from it and the points are not placed a second time (the lead's B3811;
        // on the three nights every such measure gave the first one's two numbers to the bit).
        maxIn = firstIn;
        maxTopInY = firstTopInY;
      }
''')
open(p,'w').write(s)
print('left2 mend laid')
