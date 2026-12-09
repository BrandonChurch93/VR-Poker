# The mend named for B (Report 201), as a script: the turn of the standing glass's guard's push toward the grip
# is spread over a ramp 240 mm wide (120 as it stands), about the same middle, for a sip begun out of an idle
# and mixed with nothing cut only. Laid on a clean tree; nothing else is touched.
import re
def put(p, old, new, count=1):
    s = open(p).read()
    assert s.count(old) == count, (p, old, s.count(old))
    open(p, "w").write(s.replace(old, new))
sip = "src/scenes/sal/built/sip.ts"
man = "src/scenes/sal/built/man.ts"
put(sip, '''  clearStandingGlass(world: SipWorld, towardGrip?: boolean | number, justCut?: boolean): boolean;''',
'''  clearStandingGlass(world: SipWorld, towardGrip?: boolean | number, justCut?: boolean, wideTurn?: boolean): boolean;''')
put(sip, '''    clearStandingGlass(world, towardGrip = false, justCut = false) {''',
'''    clearStandingGlass(world, towardGrip = false, justCut = false, wideTurn = false) {''')
put(sip, '''        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : u);''',
'''        // `wideTurn` (a sip begun out of an idle and mixed with nothing cut; man.ts says which): the weight's
        // ramp is SIP_TURN_WIDE_M wide about the same middle (20 mm past the glass's middle) where `u` is 120 mm.
        // His hold crosses the glass at 60 mm a step there, so `u` went 0.000, 0.421, 0.921 on three steps and
        // the push changed its side in one (-0.29, 0.61, -0.73 then 0.81, 0.15, -0.57: his left wrist 85.5 mm
        // in the sip's step 7, 60.3 over the sip's own; tests/scene.sal.idle-start row 2, a sip out of an idle
        // of 1 step after "fold"). The direction the grip's side pushes in alone keeps `u`.
        const uTurn = wideTurn ? Math.max(0, Math.min(1, (nearDx - 0.02 + SIP_TURN_WIDE_M / 2) / SIP_TURN_WIDE_M)) : u;
        const gm = gripShare * (justCut ? Math.max(0, Math.min(1, (nearDx + 0.16) / 0.12)) : uTurn);''')
s = open(sip).read()
anchor = "const _pHandOrig = new THREE.Vector3();\n"
assert s.count(anchor) == 1
s = s.replace(anchor, '''/** How wide the ramp is over which the standing glass's guard turns its push toward the grip for a sip begun out of an idle and mixed, metres (see `clearStandingGlass`, `wideTurn`). */
const SIP_TURN_WIDE_M = 0.24;
''' + anchor)
open(sip, "w").write(s)
# man.ts: the guard at the draw's end is told where the sip is mixed out of an idle (the case B2798 tells apart).
put(man, "sipRig.clearStandingGlass(safeWorld, towardGrip, justCut)", "sipRig.clearStandingGlass(safeWorld, towardGrip, justCut, sipMixed)", 4)
put(man, """      // "shuffle" at seed 3 tick 35,036 put a second step of that wrist over 60 mm).
""", """      // "shuffle" at seed 3 tick 35,036 put a second step of that wrist over 60 mm).
      // B4555: there, and there alone, the guard is told so (`sipMixed`, its fourth argument), and spreads the turn
      // of its push toward the grip over a ramp twice as wide (sip.ts, `wideTurn`): by the share alone the push
      // still changed its side in one step where his hold crossed the glass at 60 mm a step (85.5 mm of his left
      // wrist in the sip's step 7 after "fold" and an idle of 1 step; tests/scene.sal.idle-start row 2).
""")
