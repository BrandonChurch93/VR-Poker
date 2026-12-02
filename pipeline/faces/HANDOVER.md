# pipeline/faces: hand-over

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
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Sal's head (not mine; the scores need it) | 2 min 25 s |
| `npx vitest run tests/pipeline-faces.test.ts` | my tests | 4 s |

Flags: `--route letters|model|hybrid`, `--out <folder>`, `--dir <folder>` (check or score another bake),
`--sound-from <checkout>` (read the sound, its manifest and its timing from another checkout).

## When the head changes

The bake leans on shape NAMES only. The scores lean on the mesh. When Sal's head moves, run the head's
one command, then `npm run faces -- check` and `npm run faces -- choice`. The head's file is named once:
`HEADS` in `faces.mjs`. Vince and Donnie have no head yet: add theirs to `HEADS` and their checks run.

## When the sound or the script changes

`npm run faces -- moods` (if `how` or `to` changed), `npm run faces -- --all`, `npm run faces -- check`,
commit `public/faces` and `pipeline/faces/records`. The same input gives the same bytes; a test proves it.

## Which timing

A voiced file says where its word times came from: `timing.from` is `checked` only when
`public/audio/manifest.json` says `items.<row>.timing.passed` is true. Otherwise it is `service` and
every score on it is marked not final and left out of the shares (kit/addenda/009, M27).

## The mouth's lead (one named number)

`style.json`, `mouthLead.seconds` = 0.062. The reason and the two ways that were measured and not kept
are in the note beside it. Nobody has heard it; kit/14, section 7 has it judged by reviewers with sound.

## My own readings, where the kit gives no measure

- A closure is reached when the smallest gap between the lips at the middle of the mouth, inside the
  sound's span widened by one step each side, is at or under `closedGapShareOfOpen` of the gap with
  `viseme_aa` at 1.
- A lip-to-teeth sound is reached when the top of the lower lip stands at or over the edge of the
  upper teeth. On Sal's head `viseme_FF` at 1 leaves 0.65 mm between the lips, so by this measure an F
  cannot be told from a closure (sent to the lead for the head's builder).
- The jaw number is the correlation, frame by frame, of how far the chin point drops on the mesh with
  the loudness of the sound in 40 ms windows, at lag 0.
- Pitch is not used for the accents. The words a man leans on are chosen by the loudest moment of each
  word (a small word counts less, a word in capitals more); a silent row uses the word's length.
- Vince and Donnie have stand-in rest faces in `moods.json`; nobody made theirs yet.
