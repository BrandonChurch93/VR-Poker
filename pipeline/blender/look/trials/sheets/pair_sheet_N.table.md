# Table to sheet N: T1 against T1 with m3 (all MEASURED on this machine, 2 December, 6:28 to 6:34 PM MT)

His left eye, file mm, unless said. "Before" is T1 (f16b0dc0), "after" is T1 with m3 (77fefd0e).

## What got worse, first

| what | face | T1 | T1 with m3 |
|---|---|---|---|
| the look's stand-in point, mm under the upper lid's edge, player's eye | the smile | +2.6 | +0.9 (seen, 1.7 mm nearer the lid) |
| the same | the laugh (face C) | +5.4 | +3.4 |
| the same, from the front | the smile | +4.3 | +1.8 |
| folds in the cheek's box over 40 / 60 / 90 degrees | the smile (X) | 301 / 84 / 12 | 305 / 89 / 12 |
| the same | cheekSquint alone at 1 (W) | 237 / 60 / 6 | 248 / 69 / 6 |
| the same | the laugh (face C) | 352 / 123 / 30 | 358 / 110 / 31 (over 60 is fewer) |
| the pupil seen, player's eye (share, eye_rows) | cheekSquint alone at 1 (W) | 0.73 | 0.69 |
| the upper lid's edge from the front (mm over the ball's middle) | the smile | +4.9 | +2.4 (the lid comes down: m3's aim) |

## The rest of the reads

| what | face | T1 | T1 with m3 |
|---|---|---|---|
| the lids' gap, player's eye / front | rest | 10.9 / 11.3 | 10.9 / 11.3 (no point of the rest moves) |
| the lids' gap, player's eye / front | the smile | 3.7 / 4.7 | 6.2 / 6.2 |
| the lids' gap, player's eye / front | the laugh (face C) | 6.0 / 6.9 | 8.2 / 8.8 |
| the lids' gap, player's eye / front | the scowl | 7.0 / 7.4 | 7.0 / 7.4 |
| the lids' gap | the blink (rest with eyeBlink 1) | 0.0 | 0.0 |
| the lower lid's edge, front | the smile | +0.2 | -3.9 |
| the pupil seen, player's eye / front (share) | the smile | 0.59 / 0.48 | 0.73 / 0.89 |
| the pupil's lower half seen, player's eye / front | the smile | 0.25 / 0.00 | 1.00 / 1.00 |
| the pupil seen, player's eye / front | the laugh (face C) | 0.53 / 0.40 | 1.00 / 0.99 |
| the stand-in point, front | the laugh (face C) | hidden | seen |
| the eye's open area, player's eye (mm2) | the smile / face C | 91.3 / 146.8 | 142.1 / 196.9 |
| pupil faces hidden, of 72, his left / his right eye, player's eye | the smile | 13 / 14 | 5 / 4 |
| the same, from the front | the smile | 24 / 24 | 0 / 0 |
| the same, player's eye; front | the laugh (face C) | 17 / 16; 30 / 30 | 0 / 0; 0 / 0 |
| the same, player's eye; front | the preset "open laugh" as it stands | 10 / 4; 16 / 13 | 0 / 0; 0 / 0 |
| the same | rest, the scowl | 0 | 0 |
| the same | the blink | 72 / 72 | 72 / 72 |
| stretch in the cheek's box, p99 | the smile / face C | 2.843 / 3.076 | 2.697 / 2.819 |
| points whose shape changed (over 0.01 mm) | cheekSquintLeft / Right, film | - | 1,458 / 1,458 (most 7.95 mm) |
| the same | cheekSquintLeft / Right, rough | - | 646 / 650 (most 7.8 mm) |
| shapes other than cheekSquint L/R that changed | film and rough | - | none |

## The checks

| check | result |
|---|---|
| the one command, `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | exit 0, 278 s (two still jobs ran beside it), no FAIL line |
| the gate, `FACES_HEAD_DIR=out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts tests/look.winding.test.ts tests/look.clay.test.ts` | 3 files, 14 tests, 14 passed |
| `npm run faces -- fetch` | the dictionary is the pinned one |
| `npm run faces -- check` | no FAIL, 2 NOT RUN (Vince's and Donnie's heads are not named) |
| `npx tsc --noEmit` | exit 0 |

The tools: `trials/eye_rows.py` (gaps, pupil shares, the point), `trials/rd.sh` (folds, stretch), and for the pupil's faces a
scratch copy of `pipeline/faces/strip_stills.py` of `origin/agent/faces` (function `eyes_and_lids`, a job with "measureOnly": true).
That file is not on this branch and was not changed. Its gap is the height of the seen part of the ball, not the lids' gap of eye_rows.
