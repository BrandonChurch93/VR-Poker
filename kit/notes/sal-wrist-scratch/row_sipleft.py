# tests/scene.sal.idle-start: row 2's mark comes out and the two names leave NOT_MET_SIP_LEFT (the lead's B4555 (1)).
p = "tests/scene.sal.idle-start.test.ts"
s = open(p).read()
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''// (0.3 mm over the bar; the bar is not moved for it). The mark stays, bound to the 2 by name, NOT MET.
''', '''// (0.3 mm over the bar; the bar is not moved for it). The mark stays, bound to the 2 by name, NOT MET.
// B4555, Dec 8, 2026: the cause of the 85.5 mm is read (Reports 200, 201): before the guard his wrist goes 63.1 mm
// in that step; the guard's push turns its side in one step (the grip's weight in it 0.337 then 0.838) because
// its ramp is 120 mm wide and his hold crosses it at 60 mm a step, and the turn adds 22.4 mm. The mend: the ramp
// 240 mm wide about the same middle, only for a sip begun out of an idle and mixed with nothing cut. Read with
// it: 0 of 2,200 starts, both wrists. By the lead's word (B4555 (1)) row 2's mark is out and the two names have
// left NOT_MET_SIP_LEFT; the row beside it stays and binds what it bound (no sip over the bar that is not named:
// none is named). No bar, limit or step count is moved.
''')
put('''const NOT_MET_SIP_LEFT: readonly string[] = [
  '"fold" variant 1, the idle 1 steps', // 85.5 mm in the sip's step 7, the sip's own 25.2 mm
  '"fold" variant 2, the idle 1 steps', // 85.5 mm in the sip's step 7, the sip's own 25.2 mm
];
''', '''const NOT_MET_SIP_LEFT: readonly string[] = [
  // Left with the mend of B4555 (Dec 8, 2026), where they read 85.5 mm in the sip's step 7, the sip's own 25.2 mm:
  // '"fold" variant 1, the idle 1 steps' and '"fold" variant 2, the idle 1 steps'. None is named now.
];
''')
put('''  // NOT MET, marked by hand (B2782, in B2231's way): the count read stands in the row's name and is bound by the row after it.
  (there ? it.fails : it.skip)(
    `row 2, his left wrist: NOT MET (B2798, after B2782), over the bar after ${NOT_MET_SIP_LEFT.length} of ${ENDED.length * IDLE_STEPS.length} sips: where a sip starts out of an idle under ${START_STEPS} steps old, ${clause}`,
''', '''  // Plain since B4555 (it was NOT MET, marked by hand, B2782 and B2798: 18 sips, then 2). The row after it stays.
  built(
    `row 2, his left wrist: where a sip starts out of an idle under ${START_STEPS} steps old, ${clause}`,
''')
open(p, "w").write(s)
