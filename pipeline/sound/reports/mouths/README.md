# The mouth against the sound, and the mouth files made again (the lead's mails B1291, B1298, B1301, B1311, B1315; Dec 5, 2026)

Written Dec 5, 2026, 10:45 PM MT by the sound's ninth owner. Labels: MEASURED (this owner ran it and read the number),
STATED, UNKNOWN. Nobody in the build can hear or see: nothing here says how a sound or a face is; only what tools read.

## What is in this folder

- `B1291-mouth-vs-sound.md`: the first reading (9:22 PM MT), on a scratch merge of `f37411b2` with the heads' `048b3f94`,
  never pushed: each word's start and end in the sound against the mouth's opening on the drawn rough heads, in two takes.
- `curves.ts.txt`, `analyse2.py.txt`: the two scripts of that reading, AS THEY RAN. They hold the paths of the machine
  they ran on (`/tmp/look/heads`, `/tmp/look/mouth`); change those before running. `.txt` so that no tool compiles them.
  They were sent to the faces' owner at 10:12 PM MT as the method for his bar (b).
- `nine_second.mjs.txt`, `nine_second.json`: the trial, writing nothing, of the second way (the hearings kept in
  `audio/records/words-heard.json`) on the 9 voiced rows whose word times had not passed. `two_second.mjs.txt`,
  `two_second.json`: the same on the rows the first trial left. Result: 7 rows placed, 4 NOT MET (below).

## Where the work itself is: the branch `agent/pipeline-sound-mouths`

Cut from `f37411b2e618ec4461c62c2415ed4510bda7d6f5` on the lead's word (B1298), pushed, NOT merged into
`agent/pipeline-sound` and not merged with main since `f37411b2`. The lead's word (B1323 (2), 10:49 PM MT): it goes to
main inside the heads' merge 9 and the join; after that `agent/pipeline-sound` merges main by name.
Its tip when this was written: `9b87ea1336aa08c68651e5c9fd770008ba45499a`. Commits, oldest first:

| commit | what |
|---|---|
| `08a41b58` | `tests/talk.mouthtimes.test.ts` alone, failing first: 568 rows, 2,940 words, 492 rows outside the bar |
| `b8b55070` | 125 rows of section A made again: `node pipeline/faces/faces.mjs --row <ids>` |
| `8cbea440` | the other 372 (25 of them from pulses; C6.21 among them) |
| `0003f75c` | six rows placed by the kept hearing of small.en (A9.11, A9.20, A13.06, B6.04, C11.06, D1.17): `SECOND_WAY.named` in `pipeline/sound/lib/retime.mjs`; shipped at no credits with `node pipeline/sound/sound.mjs ship --piece <key>`; the pinned numbers by `marknumbers.mjs` |
| `9167775f` | D1.13 placed by medium.en's word times (the lead's B1315 (5)): `SECOND_WAY.named.rules["D1.13"]` |
| `9b87ea13` | `tests/sound.laugh.test.ts`: the reading of eight files split in two tests (24.6 s idle before; 11.7 s and 13.3 s after); no limit touched |

MEASURED at the tip against `f37411b2`: 1,031 files; none under `src/`, none under `references/`; no opus, mp3, wav or glb.

## The bars

- (a) is a test, `tests/talk.mouthtimes.test.ts`: every word of every voiced row's mouth file within 0.10 s of the
  sound's word at start and at end, and the two lengths within 0.02 s. 4 of 4 tests pass at the tip.
- (b) is the faces' owner's: the mouth on the drawn head, by the method of `curves.ts.txt` and `analyse2.py.txt`.
- NOT MET, by name, with the list's length asserted in the test (4): A3.16 (Sal, "Forty to you.", the tools write
  "40 to you."), A10.30 (Donnie, "Aw, man.", the tools write "Oh, man."), D1.157 (Vince, "Jag älskar dig.", English
  tools), A5.07 (Vince, "One.", the tools write "1"). STATED by tools, heard by nobody. Their mouth files are made from
  the service's times; every other voiced row's from `checked` or `pulses`. The lead's word (B1315 (5)): they stand as
  the maker writes them. The caption's words are never changed to fit a take (B1165).

## Proven, idle machine (MEASURED, Dec 5, 2026, 10:23 to 10:40 PM MT)

- On the tip `9167775f`: this owner's 63 files, 784 tests, 754 passed, 30 skipped by their own conditions, 0 failed,
  no unhandled error, vitest exit 0.
- Scratch merge of `9b87ea13` onto the join's `fabf3178`, never pushed: one conflict, `tests/livesound.loader.test.ts`,
  the joiner's line taken (B1124); tsc 0; `table.dealjoin` 5 of 5 (file 108.4 s), `shop.economy-stress` 5 of 5
  (126.5 s; its 60 s test 45.2 s), `hands.playthrough` 5 of 5 (54.9 s), `talk.mouthtimes` 4 of 4; vitest exit 0.
  Named to the joiner in B446's form at 10:43 PM MT.
- Scratch merge of `9b87ea13` onto the heads' `f9299b35` (merge 8), never pushed: the same one conflict, the heads'
  line taken; tsc 0; 80 files, 889 tests, 871 passed, 18 skipped by their own conditions, 0 failed, vitest exit 0.
- NOT 0 FAILED there once the faces' pinned dictionary (`.tools/faces/cmudict.dict`) is on the machine:
  `tests/pipeline-faces.test.ts` fails 2 of 13, "the same input gives the same file": 94 rows, all Sal's, differ in 13
  expression channels (brows, eyeWide, cheekSquint, mouthSmile, mouthUpperUp, mouthLowerDown) and in no speech channel;
  `pipeline/blender/sal/sal.json` (Sal's presets, read by the maker) differs between `f37411b2` and `f9299b35`.
  STATED, not run on the heads' tip alone: it fails there without this branch too. Told to the faces' owner, the
  joiner and the lead; not this owner's to mend. On this branch's own tip the check passes with the dictionary.
  The lead's ruling (B1323 (1)): the faces' owner makes the 94 again in merge 9. The dictionary is git-ignored
  (`.tools/faces/cmudict.dict`, `npm run faces -- fetch`): without it the check skips itself.

## The two clips (sent to the lead as attachments; numbers only)

- Test Talk 15, the peanut in Sal's glass: 28.000 s, 840 frames, 1280x720, 19,101,647 bytes, sha256
  `add4ab74ee55744f80b1923db10e38dcbe498a7ca4ad05371d2d94d0a20fd9ee`; drawn on the heads' `048b3f94` with `f37411b2`,
  BEFORE the mouth files were made again and before the easing (`e8f72fa8`).
- Test Talk 16, one hand at the table: frames 3,015 to 3,915 of `review.hand` seed 27 (the take's sha256
  978e91a7...3bcd, the same on `048b3f94` and on `f9299b35`), the rows A5.27, A5.07, A5.20, A5.33, A6.11, A6.22, A6.66,
  A6.79 whole; drawing since 10:43 PM MT on the heads' `f9299b35` with `9b87ea13`'s mouth files. Its numbers are in the
  hand-over when it has ended.
