# the ONE change of B5250 (3) at Vince's line 627's else: the file for the commit, and the trial's hooked scratch copy
L = '/tmp/scratch/landP/vince.man.ts'
H = '/tmp/scratch/p8/zz.vincemanP.ts'
OFF = "lookOffsAt(sips, d, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, SIP_RELEASE.Vince)"
COMMENT = (
"          // THE WAY'S START IS READ AS THE TICK BEFORE WAS DRAWN (the lead's B5250 (3), Dec 9, 2026: \"the smallest change\n"
"          // at line 627's else that makes the read answer the yaw the join drew on the read's tick\"). `lookTickBefore` is\n"
"          // a tick between two steps of his body; joined smooth the read took the eased yaw of that tick, which was never\n"
"          // drawn (as `heldTick` above, B4690 (1)). MEASURED on 8fc1c990 (seed 3, rough, the list read first): the read of\n"
"          // tick 52,327 answered 0.023093 rad joined in steps and 0.026398 joined smooth, and the right wrist stood up to\n"
"          // 0.7881 mm apart on the two joins over the first 16 ticks of the ante's reach. Joined smooth the read is now\n"
"          // taken at his body's last whole step of then; joined in steps it is the tick it was. The row: tests/men.reachjoins.\n"
"          const startTick = lookTickBefore(s);\n"
"          const startFrom = startTick >= s.actionSince ? s.actionSince : s.before ? s.before.since : startTick;\n"
"          const heldStartTick = man.stepped ? startTick : startTick - sinceBodyStep(startTick, startFrom, k);\n")
s = open(L).read()
a = "          return faceOf(lookTickBefore(s), " + OFF + ").shoulders.yaw;\n"
assert s.count(a) == 1
o = s.replace(a, COMMENT + "          return faceOf(heldStartTick, " + OFF + ").shoulders.yaw;\n")
assert len(o.splitlines()) == len(s.splitlines()) + 10
open('/tmp/scratch/p11/vince.man.trial.ts', 'w').write(o)
h = open(H).read()
a1 = "          const __z = faceOf(lookTickBefore(s), " + OFF + ").shoulders.yaw;\n"
a2 = 'site: "627 else", tick, at: lookTickBefore(s), answer: __z }'
assert h.count(a1) == 1 and h.count(a2) == 1
g = h.replace(a1, COMMENT + "          const __z = faceOf(heldStartTick, " + OFF + ").shoulders.yaw;\n").replace(a2, 'site: "627 else", tick, at: heldStartTick, answer: __z, at0: startTick }')
assert len(g.splitlines()) == len(h.splitlines()) + 10
open('/tmp/scratch/p11/zz.vinceman627.ts', 'w').write(g)
print('ok', len(o.splitlines()), len(g.splitlines()))
