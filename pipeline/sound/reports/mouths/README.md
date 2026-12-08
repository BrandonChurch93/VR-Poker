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

## After that night: batch 5, the rows NOT MET, the clips 16 to 18 (written Dec 6, 2026, 1:13 AM MT)

What is above was true at 10:45 PM MT, Dec 5. Where this section differs, it wins.

- THE TIP of `agent/pipeline-sound-mouths` is `7a50055028873ee67898632687c850cf2daa3871`, one commit over `9b87ea13`:
  A5.07's one word placed by the file's own envelope (the lead's B1337 (2), taken by B1356 (2)): `ENVELOPE` in
  `pipeline/sound/lib/retime.mjs` (A5.07 alone; only the lead adds a row), handed through `pipeline/sound/timing.mjs`
  (the `envelope` field of a row's timing) and `pipeline/sound/lib/ship.mjs` (`TIMING_ENVELOPE` on the listen-first
  list). MEASURED: the file sounds 0.15 to 0.72 s and the word is put there (the service's 0.23 to 0.63 s); UNKNOWN
  whether all of it is the word. Tests: `tests/sound.retime.test.ts` 35, `tests/sound.marknumbers.test.ts` 12,
  `tests/talk.mouthtimes.test.ts` 5 of 5; the pins of `tests/talk.wordtimes.test.ts` by the tool (565 passed, 535 keep
  word times, 3 not passed).
- WHERE IT RIDES: `9b87ea13` in the heads' merge 9 (`28322425`), `7a500550` in merge 14
  (`3c156fc53186b8a5b406e400af70e36584b54410`). Not on main at 12:58 AM MT, Dec 6 (`8dd2eaa3`).
- THE SOURCE OF A ROW'S TIMING (the lead's B1343 (3)): the sound's timing alone, the cut's json and the list's
  `timing.state` and `timing.by`. The mouth file's `timing.from` stays `checked` for A5.07; the faces' maker is not
  edited for it.
- NOT MET is 3 rows now, not 4: A3.16, A10.30, D1.157. The lead's B1356 (2): they ship as they are; nothing is
  bought. What would mend each at no credits, with every dry run: `notmet/README.md`.
- THE TAKE of the peanut clips 17 and 18: `peanut_take.mjs.txt`, the scratch script as it ran (never committed as
  code). Sha256 of the take it made: `e9d379bfbee38de50e4dac1b23650e8845e6292222933818a7690871b64f0b63`.
- THE CLIPS' NUMBERS are in `pipeline/sound/HANDOVER.md`, first section. Test Talk 16's record says `drawnAlone: true`
  though three of this owner's test files ran beside it from 10:47 to 10:52 PM MT.

## The three mends of B1368 and the reading of B1375 (written Dec 6, 2026, 2:28 AM MT)

Where this section differs from what is above, it wins.

- THE TIP of `agent/pipeline-sound-mouths` is `9752e565a7b09c54c31d058b79a0e6d366dec0ed`, one commit over `7a500550`:
  A3.16, A10.30 and D1.157 are placed at no credits (the lead's B1368), no sound file changed; 568 of 568 rows pass.
  What each is, with its numbers and its UNKNOWN: the first section of `pipeline/sound/HANDOVER.md`.
- WHERE IT RIDES: in no merge of the heads yet; named to the faces' owner at 2:28 AM MT, Dec 6, proven in scratch on
  his merge 16 (`27e6db8a`). Not on main (`8863ae34` at 2:25 AM MT).
- `notmet/` holds the dry runs made BEFORE the mends were built. They are records, not the code: the code is
  `pipeline/sound/lib/retime.mjs` (`afterSilence`, `HEARD_WORDS`), `pipeline/sound/timing.mjs`, `pipeline/sound/hear.mjs`
  (`--languages`) and `pipeline/sound/row-languages.json` on the mouths' branch.
- `gaps/` holds the reading the lead asked for in B1375: `gaps.merge14.txt` (the heads' merge 14, `3c156fc5`),
  `gaps.main.txt` (main, `8dd2eaa3`) and the script as text, `gaps.mjs.txt`. Numbers only; nobody saw a mouth or heard
  a file for it.
  Added Dec 6, 2026, 4:42 AM MT, for the bar of the lead's B1398 (4) and B1409 (2) (in no row with words does the
  mouth stay shut and still, at 0.02, for over 0.5 s unbroken while the file sounds): `gaps.merge18.txt` (the heads'
  merge 18, `8cc14861`: 1 row with words, A10.39 0.6 s) and `gaps.scratch-4bd5686b-with-afcac706.txt` (a scratch
  merge, never pushed, of the mouths' `afcac706` into the heads' `4bd5686b`, the heads' side of the four made files
  taken and the heads' maker, with its Patch B, run for H1.12 and C11.14: 0 rows with words). The line to read in each
  is the one that starts "(2) jaw not more than 0.02 over its rest".
- THE READ OF RECORD (the lead's B1445 (1), B1450 (6)), made 5:39 AM MT, Dec 6: `gaps/gaps.merge20.txt`, the same tool
  on the heads' merge 20 as pushed, `2ee45f78f47a92442d377d0ad5ef7b72c3d29219` (it holds `afcac706`), in a detached
  scratch tree, 5:38:35 to 5:39:10 AM MT, exit 0. At 0.02: 0 rows with words hold the mouth shut and still for over
  0.5 s unbroken while the file sounds (the bar of B1409 (2): MET BY COUNT); 1 row without words does (D2.r01
  0.517 s); 16 rows hold more than 0.5 s of it in all, broken or not; with the game's spans left out 0 rows
  unbroken and 6 rows in all (A10.13 0.533, A10.39 0.583, D1.124 0.7, E4.09 0.533, F1.03 0.667, H1.12 0.667; 5 of
  them with words). The five lines of the reading at 0.02 are the same, letter for letter, as on the scratch tree.

## The five scratch readers of the mouths' draw, made again (the lead's B2180 (5), B2367 (3); written Dec 7, 2026, 5:55 AM MT)

Where this section differs from what is above, it wins. Everything in it is a READING: it sets no bar and mends
nothing (B2080 (5)). The jaw's channel only. How a mouth looks: UNKNOWN; nobody in the build saw one for this.

- `b2180/readers/`: the five readers and the file they share, AS THEY RAN, as `.mjs.txt` so that no tool compiles them
  (take the `.txt` off, keep the six in one folder). They hold no path of the machine; each takes its files by flag,
  written at its head. `lips` (1): the lips' gap in mm from a row's face file laid on the man's head, by the faces'
  own measure (`pipeline/faces/lib/mouth.mjs`). `filejaw` (2): the first frame of the face file with the jaw over the
  rest band against the first drawn tick over it. `jawcmp` (3): the drawn jaw laid on the file's jaw, frame by frame.
  `livecmp` (4): the small draw's jaw against the clip's. `waits` (5): the first rows' waits, the small draw against
  the clip. The rest band (5 of 255), the 0.003 of "the same" and the 0.2 / 0.5 / 1.0 mm are this owner's numbers and
  no bar (B2097 (1)).
- `b2180/inputs/`: what the readers read. `pm-first20.read.json` (the plate's reader's record of the clip
  `pm-first20`: `night.first`, seed 3, 6,000 ticks, its first 20 rows, E1.01 to E2.01), `live600.json` and
  `pm20.live.json` (the small draw's records, by `platesound.mjs --mouths`; the second names its frames 64x36),
  `drawn-jaw.json` (the clip's drawn jaw, 1,800 frames,
  cut on Dec 7 from the clip's state file: frame and jaw only, with the clip's own lines about itself).
- THE CLIP'S OWN TREE IS GONE. The clip was drawn Dec 6, 2026, 8:59 to 9:20 PM MT from a site the state file names
  `399243c1b+changes` (3,613 files, sha256 `b798d0fa...6f21`): the join's `399243c1` with changes not committed then.
  What those changes were: UNKNOWN; that tree was not kept. The readings below marked "on 399243c1" were made on a
  scratch tree of the files the readers read (the 20 face files, `pipeline/faces/lib/`, the six heads), each the same
  blob as in commit `399243c1b60fa01740b067bb9b00c5974364738d` (MEASURED by `git hash-object`, 35 of 35).

MEASURED (the numbers are counted from the files of this folder, Dec 7, 2026, 5:54 to 5:55 AM MT):

- KEPT, Dec 6 (`b2180/kept-dec6/`, as the files stood that night): `jawcmp` 1,488 frames read in 20 rows: 1,449 the
  same, 7 held at rest (one frame each in E1.02, E1.05, E1.06, E1.07, E1.12, E1.13, E1.22), 32 other. `filejaw`: 20
  rows; 14 of them hold no drawn tick (the file was written 9:06 PM MT, before the clip's end at 9:20 PM MT; whether
  that is why is not proven). `lips`: rest gap Donnie 0.54 mm, Sal 0.752 mm, Vince 0 mm.
- MADE AGAIN ON 399243c1's FILES, Dec 7, 2:46 to 2:48 AM MT (`b2180/on-399243c1/`): `jawcmp` 1,488 read, 1,449 the
  same, 7 held at rest in the same 7 rows, 32 other: THE KEPT COUNTS COME AGAIN. 18 of the 20 rows are the same
  letter for letter; E1.08 and E1.10 differ only in how 21 of the named values are rounded (4 places kept, 3 now).
  `filejaw`: the file's first frame over the band is the same in 20 of 20 rows; all 20 now hold a drawn tick.
  `livecmp`: 301 of 301 frames of the small draw give the same jaw to 0.0001 for every man read; 0 differ. `waits`:
  20 of 20 rows leave rest on the same tick in both readings; the ten longest waits are the same rows with the same
  ticks (E1.06 8, E1.14 8, E1.01 6, E1.08 6, E1.02 5, E1.05 5, E1.07 5, E1.11 5, E1.22 5, E1.03 4).
- THE LIPS' REST GAPS DO NOT COME AGAIN. On 399243c1's files: film heads Donnie 1.311, Sal 0.566, Vince 0 mm; rough
  heads Donnie 0.371, Sal 0.752, Vince 0 mm. Kept: Donnie 0.54, Sal 0.752, Vince 0. Sal's and Vince's kept gaps are
  the rough heads' of 399243c1; Donnie's kept 0.54 is neither head's. Of the kept reading's 20 rows, 4 (all Sal's)
  are the same letter for letter as the rough heads' reading and none as the film heads'. THE CAUSE IS UNKNOWN and
  none is pinned here (B2367 (3)). The same reader on two scratch trees of that night (`b2180/lips-other-trees/`:
  `112bee78`, `d8a2cec3`, both never pushed) gives the same six gaps as 399243c1's files, not the kept ones.
- ON THE BRANCH'S OWN FILES AT `7e66faf4`, Dec 7, 2:46 AM MT (`b2180/on-7e66faf4/`), against the same clip's drawn
  jaw: `jawcmp` 1,488 read, 1,315 the same, 26 held at rest in 12 rows, 147 other; `filejaw` the same as on 399243c1
  in 20 of 20 rows; `lips` rest gap Donnie 1.311 (film) and 0.371 (rough), Sal 0 on both heads, Vince 0. This lays an
  OLDER draw on NEWER files and says nothing of a draw of today; why the files differ is not read here.
- THE READERS RUN AGAIN FROM THIS FOLDER'S FILES, Dec 7, 5:54 AM MT: the six commands, with `inputs/` and the scratch
  tree of 399243c1's files, each exit 0, wrote `jawcmp`, `filejaw`, `lips`, `lips` on the rough heads, `livecmp` and
  `waits` byte for byte as kept in `b2180/on-399243c1/` (`cmp`, 6 of 6).

UNKNOWN: how any mouth looks; what the clip's uncommitted changes were; why Donnie's kept rest gap was 0.54 mm; why
14 rows of the kept `filejaw` held no drawn tick. Kept off the branch, on the owner's machine only, until the lead
has taken the join (B2070 (3)): the clip's `sound.wav` (sha256 `09d2814d...c35a`) and its state file.

