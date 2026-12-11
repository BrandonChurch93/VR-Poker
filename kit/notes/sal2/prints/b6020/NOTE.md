# B6020 trial 494f1fb52c4bd6919c4e6b9fd9740132a3b66ad4 (agent/sal2-keys-even-trial, one commit over a484f8f5), prints, 8:43 PM MT Dec 10, 2026
Changed files: src/scenes/sal/built/keys.ts, src/scenes/sal/built/man.ts (both Sal's scene's, mine). handsteps.ts not changed. No table file, no test.
TWO THINGS NOT IN THE WORDS AS PUSHED (a9349e3a), found on scratch before the commit (MEASURED, the whole-step probe, seed 3):
1. The plan's way begins at the hold read before the body's turn (man.ts, before applyBody); that hold stood 70 mm from the hold as the clip is
   drawn, and the first whole step read 118.45 mm with the plan's place handed on as it is. In man.ts the place handed on is the plan's place plus
   (the clip's hold as drawn - the same hold read right after the lean) times (1 - weight). After it the first step read 52.62 mm.
2. The reach has no rise (new KEYS_REACH_RISE_M = 0; KEYS_WAY_RISE_M 0.04 stands for the way home, KEYS_CARRY_RISE_M 0.03 for the carry). With the
   40 mm rise the right hold's whole steps on the reach read 52.62 to 68.90 mm; with none 55.14 to 64.59 mm.
Files here: wholestep.seed3.txt, wholestep.seed7.txt (each whole step: left hold L, right hold R, right elbow E, mm), touch.txt, keys-part.rows.txt,
body-wholestep.rows.txt, bodymask.rows.txt, state.txt (disk before each run).
