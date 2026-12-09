# the same ONE change (B5273 (3)) at Donnie's line 635's else: the file for the commit, and the trial's hooked scratch copy
L = '/tmp/scratch/landP/donnie.man.ts'
H = '/tmp/scratch/p8/zz.donniemanP.ts'
OFF = "lookOffAt(sips, d, SIP_RELEASE.Donnie)"
A = "                yaw = known ? faceOf(walkTick, " + OFF + ", walkPace).shoulders.yaw : faceOf(lookTickBefore(s), " + OFF + ").shoulders.yaw;\n"
B = "                yaw = known ? faceOf(walkTick, " + OFF + ", walkPace).shoulders.yaw : faceOf(heldStartTick, " + OFF + ").shoulders.yaw;\n"
COMMENT = (
"                // THE WAY'S START IS READ AS THE TICK BEFORE WAS DRAWN (the lead's B5250 (3), B5273 (3), Dec 9, 2026; as on\n"
"                // Vince, his man.ts). `lookTickBefore` is a tick between two steps of his body; joined smooth the read took\n"
"                // the eased yaw of that tick, which was never drawn (as `heldTick` above, B4690 (1)). MEASURED on 8fc1c990\n"
"                // (seed 1987, rough, the list read first): the read of tick 51,907 answered -0.008103 rad joined in steps\n"
"                // and -0.008618 joined smooth, and the right wrist stood up to 0.1227 mm apart on the two joins over the\n"
"                // first 16 ticks of the ante's reach. Joined smooth the read is now taken at his body's last whole step of\n"
"                // then; joined in steps it is the tick it was. The row: tests/men.reachjoins.\n"
"                const startTick = lookTickBefore(s);\n"
"                const startFrom = startTick >= s.actionSince ? s.actionSince : s.before ? s.before.since : startTick;\n"
"                const heldStartTick = man.stepped ? startTick : startTick - sinceBodyStep(startTick, startFrom, k);\n")
s = open(L).read()
assert s.count(A) == 1
o = s.replace(A, COMMENT + B)
assert len(o.splitlines()) == len(s.splitlines()) + 10
open('/tmp/scratch/p12/donnie.man.trial.ts', 'w').write(o)
h = open(H).read()
a2 = 'tick, at: known ? walkTick : lookTickBefore(s), answer: yaw }'
assert h.count(A) == 1 and h.count(a2) == 1
g = h.replace(A, COMMENT + B).replace(a2, 'tick, at: known ? walkTick : heldStartTick, answer: yaw, at0: known ? walkTick : startTick }')
assert len(g.splitlines()) == len(h.splitlines()) + 10
open('/tmp/scratch/p12/zz.donnieman635.ts', 'w').write(g)
# the probe of the six bars, from Vince's
p = open('/tmp/scratch/p11/zz.trial627.test.ts').read()
def rep(p, a, b, n=None):
    c = p.count(a)
    assert c > 0 and (n is None or c == n), (a, c)
    return p.replace(a, b)
p = rep(p, 'const SITES = ["461", "476", "522", "555", "624 walk known", "627 else"];', 'const SITES = ["417", "434", "472", "514", "635 walk known", "635 else"];', 1)
p = rep(p, '627 else', '635 else')
p = rep(p, "Vince's line 627's else", "Donnie's line 635's else")
p = rep(p, "line 627's answer", "line 635's answer", 1)
p = rep(p, 'zz.vinceman627', 'zz.donnieman635', 1)
p = rep(p, 'zz.vincemanP', 'zz.donniemanP', 1)
p = rep(p, 'trial627.R.txt', 'trial635.R.txt', 1)
p = rep(p, 'p11/', 'p12/', 1)
p = rep(p, 'TRIAL 627 Vince', 'TRIAL 635 Donnie', 1)
p = rep(p, 'for (const seed of [3, 2, 1987])', 'for (const seed of [1987, 2, 3])', 1)
p = rep(p, 'Vince', 'Donnie')
p = rep(p, 'vince', 'donnie')
assert '627' not in p and 'ince' not in p, [l for l in p.splitlines() if '627' in l or 'ince' in l][:3]
open('/tmp/scratch/p12/zz.trial635.test.ts', 'w').write(p)
print('ok', len(o.splitlines()), len(g.splitlines()), len(p.splitlines()))
