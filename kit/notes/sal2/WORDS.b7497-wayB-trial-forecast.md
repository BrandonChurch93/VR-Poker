# B7497 (4), (5): Way B as one trial on scratch: what is typed, how it differs from the grant's letter, each risk met or left open, the bars in words, the forecast (11:43 PM MT, Dec 12, 2026)

FOUND BY FILE BEFORE TYPING, SAID FIRST: THE KEPT NUMBER AS WAY B WORDS IT CANNOT BE WRITTEN BY THE PUPPET SYSTEM
- Way B's number is "the yaw of the tick before" as drawn. The look's shoulders' yaw is read against a SEAT
  (src/faces/live.ts 664: turnTo(seat, aims.shoulders)); the seat is the midpoint of his eyes on the rig at the frame's
  pose (man.ts 2048 to 2056 of d13ae142). src/scenes/sal/puppet/system.ts holds no rig and no seat: it can write the
  shoulders' aim POINT (lookFromNow, three numbers) but not the yaw as drawn. A yaw read there with a seat built from
  config would differ from the drawn one by an amount NOT READ.
- THE DEFAULT I TAKE, said and not asked: WAY B READ FROM THE STATE, NO KEPT NUMBER. The reader in man.ts alone asks
  the faces' own turnAt (face.ts 360, not changed) for the grid's shoulders' yaw on the part's first tick and on the
  tick before, from the state as it stands, with the frame's own seat. It is a function of the state, the seed and
  the tick alone, so a frame drawn alone equals the frame in a run.
- THIS IS LESS THAN THE GRANT'S LETTER: no line in src/core/world.ts, none in the puppet; man.ts alone (29 lines of
  diff: 2 import lines, 1 constant, 22 lines of the reader, 2 lines where the yaw is laid). If the lead holds that a
  trial without the field is not Way B, the trial is set aside and the start's numbers with it.
- WHERE IT IS NOT WAY B WHOLE: it serves only while the look that ran across the part's start still runs
  (lookSince before actionSince). A look begun on the part's first tick or inside the part: as before, and what was
  still kept falls in one step. That case is what a kept number would serve; LEFT OPEN.

WHAT IS TYPED (scratch branch agent/sal2-keys-yaw-kept-trial, parent d13ae142f0b325be609ca707d06838cde1f95a18, B1's
own tree; man.ts sha cbd1bd3f1087)
On the ticks of "take the keys", stepped, with no face handed in: the yaw laid on his chest (man.ts 2355, 2366) is
the grid's yaw + takeYaw + kept, where kept = (grid's yaw on the tick before the part - grid's yaw on its first
tick) x (1 - n / 8), n = whole steps since the part began, 0 from the 8th step. So on the first tick the yaw on top
is the tick before's; then one eighth of it goes at each whole step. It changes on whole steps alone.
THE PAPER'S "by the tick's own turn" IS NOT TYPED: a turn on every tick would move his body between its steps (B2864).

THE ENGINE'S OWNER'S LINES, 2 (iii)
- slice-keys (a key written conditionally or out of order): MET by not arising; no key is written.
- the writer must read tick T - 1: MET by not arising; there is no writer.
- world.men changes only on puppet steps: MET by not arising; the state is not changed.
- tools/determinism.mjs and new takes' bytes: no byte of a take changes (the state is the same); the DRAWN frame on
  those ticks changes. determinism.mjs NOT RUN (not granted).
THE FACES' OWNER'S RISKS, 1
- B2864, the body between its steps: MET BY DESIGN (whole steps alone); tests/scene.sal.body-wholestep.test.ts is
  NOT RUN: 399.5 s by my kept print of B6490, over the 300 s line. LEFT OPEN as a reading.
- the gaze sum, the eyes re-aimed: LEFT OPEN. His head rides his chest, so for 8 steps his head is turned by the kept
  yaw (2.1 deg at the most on these nights, easing to 0) and his eyes are aimed as if it were not there.
- parity with headsum, headdrawn and turnAt; the five faces tests; cross-man parity; eye stops: LEFT OPEN, NOT RUN.
- src/faces: no line changed; turnAt is called, twice a frame on at most 32 ticks of the part.
NOT RUN AT ALL: npx tsc (a second process; the one start is the test run), every other file of record.

THE BAR, IN WORDS, AS IT STANDS (not reworded, the 30 not moved)
B1. On the action's first tick on nights 11, 14, 16, 27 the hold's step is 30 mm or less.
Read here on nights 14 and 27 alone; nights 11 and 16 NOT READ in this start (their kept yaw is 0.00 by print).

THE START (ONE process, alone, no retry): the probe of B7476 as it was (4 tests: nights 14 and 27, each sound null and
sound laid; no sounded row of Sal's falls there) and tests/scene.sal.slice-keys.test.ts, on the trial's tree with
src/scenes/table/keysend.ts of 7ed25e2f laid in the working tree and put back after.
FORECAST
W1. B1's tick, night 14: 6.7 mm, low 5.0, high 10.0 (today 32.3). Night 27: 8.5 mm, low 6.5, high 11.5 (today
    32.8). About 3 in 5 both inside. Sound laid the same as null to 0.1 mm.
W2. The step at age 4 (today 74.5 and 82.4 mm): 71 to 80 and 79 to 88 (about 1 in 2); it carries one eighth of the
    kept yaw on top of the grid's own step. If it reads over today's, that is said first.
W3. The tick before the part (age -1): as today, 0.0 and 2.8 mm.
W4. The probe: exit 0, 4 passed (it asserts nothing). slice-keys: GREEN, 1 test (about 9 in 10; no state changes).
W5. Seconds: low 40, high 120; bound 150. Root's least 2,060 MB or over; memory's least 4,500 MB or over.
A RED OR A FALL IS A FINDING TO MAIL, NOT A THING TO MEND. The trial is not offered, not named; MET is not said.
