# pipeline/faces: hand-over

THE HAND-OVER OF TODAY IS `src/faces/HANDOVER.md`: one file for both folders (the face player and
this pipeline), kept by their one owner since Dec 2, 2026, 6:34 AM MT, on the branch `agent/faces`.
Read that first. This file stays as the first builder's record; where the two differ, that one holds.

Written Dec 2, 2026, by the builder of the faces pipeline, branch `agent/pipeline-faces`.
Times are Mountain Time. Every claim is labelled MEASURED (run here, number read), STATED (someone or
some page says so) or UNKNOWN. Nobody in this build has heard a sound or watched a face move.

## What this folder owns

| Thing | Where |
| --- | --- |
| The file format | `pipeline/faces/FORMAT.md` (format 1; the player reads it) |
| The bake and its checks | `pipeline/faces/faces.mjs`, `choice.mjs`, `lib/*.mjs`; npm script `faces` |
| The output | `public/faces/<row id>.json` and `public/faces/index.json` |
| The records | `pipeline/faces/records/bake.json`, `score.json`, `choice.json`, `rows/<row id>.json` |
| The numbers a person may tune | `style.json` (each man's size, the lead of the mouth), `moods.json`, `mood_words.json`, `wordless.json`, `own_words.json`, `phoneme_to_viseme.json` |
| The tests | `tests/pipeline-faces.test.ts` (13 tests) |
| Tools that never ship | `.tools/faces/cmudict.dict`, `.tools/models/wav2arkit_cpu/`, `.tools/venv-faces` (all git-ignored; licences in `licences/`) |

## Every command, with its time (MEASURED on 4 cores, no graphics card)

| Command | What it does | Time |
| --- | --- | --- |
| `npm run faces -- fetch` | the pinned dictionary into `.tools/faces/` (sha256 checked) | a few seconds |
| `npm run faces -- moods` | `row_moods.json` again from the script's `how` and `to` | under 1 s |
| `npm run faces -- --all` | every row's file, the index and the records | 2 s |
| `npm run faces -- --row <id>[,<id>]` / `--piece <key>` | one row, some rows, or one piece | under 1 s |
| `npm run faces -- check` | the checks of kit/14, section 9; lines PASS, FAIL, NOT RUN, INFO; exit 1 on a FAIL (`--strict`: also on NOT RUN) | 2.4 s |
| `npm run faces -- score` | the mesh scores alone, into `records/score.json` | 2 s |
| `npm run faces -- choice` | the three mouth routes on one voiced Sal line, into `records/choice.json` | 3 s (the model's first run on a line adds about 1 s) |
| `npm run faces -- sheet --row <id>` | a sheet of stills for each route (Blender), into `out/work/faces/sheets/<id>/` | 1 min 49 s for the three routes |
| `node pipeline/faces/player_sheet.mjs --row <id>` | the face player in the browser saying a row, every step one small frame, stepped and smooth, the lips' gap counted in pixels on each; into `out/work/faces/player/<id>/` (added by the second owner; needs Python 3 with Pillow and the head in `out/work/look/ict_facekit/`) | about 2 min 30 s a row |
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head (not mine; the scores need it) | 2 min 25 s |
| `npx vitest run tests/pipeline-faces.test.ts` | my tests | 4 s |

Flags: `--route letters|model|hybrid`, `--out <folder>`, `--dir <folder>` (check or score another bake),
`--sound-from <checkout>` (read the sound, its manifest and its timing from another checkout),
`--look-from <checkout>` (read the men's rest and mood faces and their built heads from another
checkout: for scoring a head before it is joined; bake into a scratch folder with `--out`, then
`check --look-from <checkout> --dir <that folder>`).

## When the head changes

The bake leans on shape NAMES only. It never reads the mesh. It does read the man's rest face and mood
faces by name from `pipeline/blender/<man>/<man>.json` (`presets`), so a change there changes the files. The scores lean on the mesh. When Sal's head moves, run the head's
one command, then `npm run faces -- check` and `npm run faces -- choice`. The head's file is named once:
`HEADS` in `faces.mjs`. Vince and Donnie have no head yet: add theirs to `HEADS` and their checks run.

## When the sound or the script changes

`npm run faces -- moods` (if `how` or `to` changed), `npm run faces -- --all`, `npm run faces -- check`,
commit `public/faces` and `pipeline/faces/records`. The same input gives the same bytes; a test proves it.

## Which timing

A voiced file says where its word times came from: `timing.from` is `checked` only when
`public/audio/manifest.json` says `items.<row>.timing.passed` is true. Otherwise it is `service` and
every score on it is marked not final and left out of the shares (kit/addenda/009, M27).

## The mouth's lead (one named number; the lead's decision B63)

`style.json`, `mouthLead.seconds` = 0.062. It is this folder's number, not a kit number: change it by
measuring. The first sound of a line, and of every word after a quiet of 0.15 s or more, starts that
much before the time the tool gives the word.

What it was measured from (MEASURED Dec 2, 2026, 5:04 AM MT): the lossless cuts
(`audio/voice/cuts/<row>.wav`) of the 69 voiced lines whose timing passed the check, read in slices of
0.01 s, a slice counted as sounding when within 40 dB of the file's loudest slice. On 29 words that
follow a quiet of 0.15 s or more, the tool's start of the word sits a median 0.062 s after the sound
returns (lowest -0.004 s, highest 0.231 s, 6 over 0.1 s). The word before such a quiet ends a median
0.151 s before the sound stops (lowest 0.033 s, highest 0.369 s). The manager's own measure on 59
lines gave 0.065 s and 0.148 s (STATED by the lead).

Two other ways were measured on Sal's 30 voiced lines and not kept: every sound 0.062 s early (29 of
30 lines at or over the jaw's 0.5, lowest 0.433) and holding a word's last sound to where the sound
stops (29 of 30, lowest 0.489; the switch `mouthLead.holdToTheSound` is left in, off). As kept: 30 of
30, lowest 0.544, median 0.763. With no lead at all: 30 of 30, lowest 0.554, median 0.753. So the jaw
check cannot tell the kept lead from none; its reason is the sound measure alone. Nobody has heard
it; kit/14, section 7 has it judged on Sal by reviewers who can watch with sound.

## Which mouth (the lead's decision B62)

The letters route makes every line. `npm run faces -- choice` on D1.79, main's checked timing, Sal's
head sha 95e3b668f3d1fcb6 (MEASURED Dec 2, 2026, 5:17 AM MT): letters closures 3 of 3, lip-to-teeth
2 of 2, jaw 0.68, passes every check; model 1 of 3, 2 of 2, 0.221, fails; hybrid 3 of 3, 2 of 2,
0.289, fails. The same on the head of 8a77c1c (5:39 AM MT): see the state below. The model and the hybrid route stay runnable by the same command (`--route`, `choice`,
`sheet`): run the choice again on the finished head. The sheets of stills went to the lead for fresh
reviewers; the motion itself was not watched.

## My own readings, where the kit gives no measure

- A closure is reached when the smallest gap between the lips at the middle of the mouth, inside the
  sound's span widened by one step each side, is at or under `closedGapShareOfOpen` of the gap with
  `viseme_aa` at 1.
- A lip-to-teeth sound is reached when the top of the lower lip stands at or above the edge of the
  upper teeth. This is read on the mesh, by HEIGHT ONLY, at the middle of the mouth. It does not prove
  the lip touches the teeth, and the check's printed line says so. For knowing, the check also prints
  the point-to-point distance from the lower lip to the upper teeth at those sounds (0.77 to 4.59 mm,
  median 2.01, on Sal's head sha 95e3b668f3d1fcb6; 2.81 mm at rest, 1.06 mm with `viseme_FF` alone;
  on the head of 8a77c1c, sha 0c8ca1ecb0e05bbf: 0.56 to 4.35 mm, median 1.33; 1.54 mm at rest, 1.23 mm
  with `viseme_FF` alone). On the older head `viseme_FF` at 1 left 0.65 mm between the lips, so by
  height an F could not be told from a closure. Whether the F shape touches the teeth is the head's own check (the head's builder
  has the numbers).
- The jaw number is the correlation, frame by frame, of how far the chin point drops on the mesh with
  the loudness of the sound in 40 ms windows, at lag 0.
- Pitch is not used for the accents. The words a man leans on are chosen by the loudest moment of each
  word (a small word counts less, a word in capitals more); a silent row uses the word's length.
- Vince and Donnie have stand-in rest faces in `moods.json`; nobody made theirs yet.

## State at the hand-over (Dec 2, 2026, 5:55 AM MT)

Pushed on `agent/pipeline-faces` (origin/main 800070d merged in; Sal's head built from main's
scripts, the head's commit 8a77c1c, film file sha256 0c8ca1ecb0e05bbf...):
- FORMAT.md (format 1), the bake, the three routes, the checks, the choice, the sheets' command.
- `public/faces`: 657 files and `index.json`, 2,721,832 bytes, the largest E2.04 at 18,566 bytes
  (MEASURED). 69 voiced lines on checked timing; 3 on the service's timing, not final, left out of
  every score: A5.07, C6.21, D1.13; 4 wordless sounds; 581 silent rows. With the head of 8a77c1c all
  294 of Sal's files changed and no other: the bake never reads the mesh, but it reads Sal's rest
  face and mood faces from `pipeline/blender/sal/sal.json`, and that file changed.
- `npm run faces -- check` (MEASURED): no FAIL. 657 of 657 rows have a file with shapes of their man;
  68 shapes of Sal's files are on Sal's head; closures 31 of 31 (min 0.98); lip-to-teeth by height 25
  of 25 (min 0.95); jaw 30 of 30 lines at or over 0.5, lowest 0.573 (D2.84), median 0.775; top value 1
  (max 1); 654 closures keep a step of their own for all 4 starts on the step grid; 657 rows made
  again give the same bytes. The worst twenty lines are printed by the command and kept in
  `records/score.json`.
- `npm run faces -- choice` on that head (open gap 27.917 mm, tolerance 1.4 mm): letters closures 3
  of 3, lip-to-teeth 2 of 2, jaw 0.695, passes; model 1 of 3 (widest 5 mm), 2 of 2, 0.21, fails;
  hybrid 3 of 3, 2 of 2, 0.29, fails.
- Tests (MEASURED): `npx tsc --noEmit` clean; `tests/pipeline-faces.test.ts` 13 of 13. The whole
  `npx vitest run`, alone on the machine, at de226da (5:50 AM MT): 1,105 passed, 2 failed, 88 files,
  4 min 20 s. Both failures are one test that is not this folder's: `tests/faces.head.test.ts`, "lids
  close fully in a blink", on Sal's film head and rough head as built from main's scripts (8a77c1c).
  It runs only where the head is built. The head's builder STATES it is mended on its branch.
- Scored ahead of its join, with `--look-from` (not committed as the record): the head of
  origin/agent/blender-look at 2aa71f1, film file sha256 fa25a9b647bafd5d... The bake with that
  branch's `sal.json` gives all 657 files the same bytes. Check: no FAIL; closures 31 of 31;
  lip-to-teeth by height 25 of 25; jaw 30 of 30, lowest 0.691, median 0.795. Choice: letters 3 of 3,
  2 of 2, jaw 0.729, passes; model 1 of 3, jaw 0.062, fails; hybrid jaw 0.141, fails. On that head
  `viseme_FF` at 1 leaves a lip gap of 4.52 mm with the lower lip's top 0.04 mm above the teeth's
  edge, so an F is told from a closure by height; point to point 1.46 mm at rest, 1.05 mm on the F.

Not done, and NOT RUN:
- Vince and Donnie have no head: their 42 voiced lines are baked but not scored on a mesh, and their
  rest faces in `moods.json` are stand-ins. When a head exists: add it to `HEADS` in `faces.mjs`, put
  the man's true rest face in `moods.json`, run `npm run faces -- --all` and `-- check`.
- The three lines whose timing did not pass are baked from the service's letters. When the sound's
  owner passes them, `npm run faces -- --all` picks the checked timing up by itself.
- Nobody watched the motion or heard a line. The lead of the mouth, each man's size in `style.json`
  and the moods are starting numbers for reviewers who can.

Next steps for a fresh owner, in order:
1. `git fetch origin && git merge origin/main`, `npm ci` if needed, `npm run faces -- fetch`.
2. Build Sal's head: `pipeline/blender/look/rebuild_all.sh --only=ict_facekit`.
3. `npm run faces -- --all && npm run faces -- check && npm run faces -- choice`; read the lines.
4. If the head's sha changed, also `npm run faces -- sheet --row D1.79` and send the sheets to the lead.
   When the head of 2aa71f1 lands on main, do steps 2 to 4 once so the committed record stands on it.
5. Before a push: `npx tsc --noEmit`, `npx vitest run tests/pipeline-faces.test.ts tests/faces.test.ts`,
   and `git status --short references/approved` must print nothing.
