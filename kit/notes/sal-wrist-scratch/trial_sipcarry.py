# SCRATCH TRIAL, never committed: the standing glass's guard's work on the steps before (GLASS_CARRY, B2220 (4),
# B2517 (3)) is kept for a sip begun out of an idle and mixed with nothing cut too, where today it is kept only
# where a cut sip's reaching pose still holds the mix. On only where globalThis.__zzSipCarry is true.
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''      if (mixTopElapsed >= 1 && leftArm.hand && cutReachShare() > 0) {''',
'''      const sipCarry =
        (globalThis as unknown as { __zzSipCarry?: boolean }).__zzSipCarry === true &&
        now.as === "PLAYS" && !!SIP_GLASS_WINDOWS[now.name] && !cutSipEase && !carryingCutSip && s.cut !== true && s.before?.action === "idle" && o.sipGuardByShare !== false;
      if (mixTopElapsed >= 1 && leftArm.hand && (sipCarry || cutReachShare() > 0)) {''')
put('''          const shareBack = cutReachShare(wBack);''', '''          const shareBack = sipCarry ? wBack : cutReachShare(wBack);''')
put('''addScaledVector(leftArm.shed, 4 * wBack * (1 - wBack) * (1 - shareBack)));''', '''addScaledVector(leftArm.shed, 4 * wBack * (1 - wBack) * (sipCarry ? 1 : 1 - shareBack)));''')
put('''          const justBack = cutReachJust(back);''', '''          const justBack = sipCarry ? false : cutReachJust(back);''')
open(p, "w").write(s)
