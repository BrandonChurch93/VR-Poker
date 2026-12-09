# The mend named in Report 206 (B4620): the mix's guard reads, with the standing things, each thing on a way whose
# share by step is 1. man.ts alone.
man = "src/scenes/sal/built/man.ts"
s = open(man).read()
def put(old, new, n=1):
    global s
    assert s.count(old) == n, (old, s.count(old))
    s = s.replace(old, new)
put('''        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
''', '''        // The things on a way the mix already reads whole (a share by step of 1: a stack coming from his last step
        // before its path ends, a stack leaving until his first step after its path begins). The guard below asks
        // of them as of the standing things (the lead's B4620): read by the guard only once it stood, a stack that
        // landed between two steps brought the guard's taking on that tick, and his elbow swivelled with his hold
        // standing (seed 3 with the sound's list of Dec 8, 2026, tick 81,919: stack.Vince.4, its path's end 81,918,
        // the mix 3.95 mm in its box against 2.40, taken 0.2422 of the way, his right elbow 7.43 mm in the tick).
        // `way` is sorted, the most read first.
        const wholeOnWay = way[0]!.share >= 1 ? way.filter((m) => m.share >= 1) : undefined;
        // Lays six numbers on the pose as it came; the last word is whether his arm then stands in a standing thing.
''')
put('''          sipRig.clearRightStandingProps(safeWorld, undefined, _clearSeen);
          return _clearSeen.pen > CLEAR_GUARD_M;
''', '''          sipRig.clearRightStandingProps(safeWorld, wholeOnWay, _clearSeen);
          return _clearSeen.pen > CLEAR_GUARD_M;
''')
open(man, "w").write(s)
