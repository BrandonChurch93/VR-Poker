# B4342 (4): Sal's head's step of 0.3030 rad at tick 57712 (night.first seed 2), Dec 8, 2026

All MEASURED on the upper line's caee82d67 unless marked. Scratch: scratch/b4342.zz.headstep.test.ts.txt (a whole
night, the mount's turn by drawn step; env PRESET, SEED, FROM, TO, NEAR, BAR, LAUGHOVER=0, DUMP=ticks) and
scratch/b4342.zz.cutrow.test.ts.txt (F1.04 said at rest; env ID, TIERS, SEEDS). Copy either to tests/ to run:
`FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/zz.<name>.test.ts --project unit`.

- The night: 17,907 puppet steps read, 12 over 0.20 rad, the most 0.3030 at tick 57712 (the holds' builder's
  number). The other 11: laugh.3 (9644, 9660, 57584, 57600: 0.2055 to 0.2294), deal-the-draw.1 steps 8 and 9
  (46064/68, 50908/12, 67304/08: 0.2029 to 0.2219), laugh.1 step 3 (50384: 0.2208).
- What happens: Sal says his own row F1.04 (a sound, 213 ticks, beats 15..178) from 57527. Runs of the laugh
  follow one another (variant 2 from 57540, variant 1 = sal.action.laugh.2 from 57636 until 57732). The puppet
  stops the laugh by the row's beats (src/scenes/men/laughs.ts laughStepOf: stopAt = min(178 + 5, 213 - 2) = 183,
  the first puppet step at or after it is the row's tick 185 = 57712), 20 ticks before the run's own end, on the
  clip's step 18 of 24.
- Part 1, 0.1869 rad: the laugh laid over his rest (src/scenes/men/laughover.ts, called in man.ts after the face
  and the body are applied). From the stop's step it lays the trunk's turns of the stopped run's NEXT step (19) at
  size 1.00. laugh.2's own mount pitch is 0.1047 at steps 17 and 18 and 0.2932 at step 19 (chest 0.1999 to
  0.3884): the clip's own largest step falls on the stop.
- Part 2, 0.1160 rad: the face's head pitch let go in one step (src/faces/face.ts with src/faces/live.ts,
  LAUGH_DOWN_HEAD_PITCH_CAP_BY_MAN Sal -2 deg, LAUGH_PITCH_CAP_EASE_TICKS 16). The cap holds the whole head
  pitch while the laugh is his action and eases only over the last 16 ticks before the action's `until`
  (57716..57732); the stop at 57712 comes before the ease begins, so face.head pitch goes -0.1396 to -0.0252
  in one step. The laid-over laugh is not seen by the cap (the face's seat is read before it is laid).
- After it: laid size 0.857, 0.714, 0.571 ..., and a second step of 0.1010 rad on the row's tick 201 (57728).
- The cheap row (tests/scene.sal.laugh-stop-headstep.test.ts, branch agent/sal2-laugh-stop-headstep-row): seeds
  1987 and 3 give the same 0.3030 on the row's tick 185, film and rough; seeds 2, 5, 9 pick other runs (0.1541 to
  0.2055).
- UNKNOWN: other rows with beats (F1.03, D2.*) stopped inside laugh.2's steps 18 to 19; the other men.
