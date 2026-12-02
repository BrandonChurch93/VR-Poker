# HAND-OVER: Sal's built man in the game's scene (`src/scenes/sal/built/`)

Written Dec 2, 2026, 12:12 PM MT by the scene's first owner (started 10:54 AM MT). Every claim is
MEASURED (I ran it and read the number), STATED (another's word, not checked by me) or UNKNOWN.
Nothing here says how a picture, a face or a sound looks or sounds. No paid service was called.

## 1. What is pushed

Branch `agent/scene-sal`, tip `6cf145a4` at the time of writing (main merged up to `5613a334`). The
commit that adds this file comes after it; the hand-over mail names the last tip.

MEASURED on that tip: `npx tsc --noEmit` 0 errors; `npx vitest run tests/scene.sal` 4 files, 30 tests
passed; `npx vitest run tests/men` 2 files, 29 tests passed. The whole `npx vitest run`, run once,
alone on the machine, on commit `f4c82b82` (this file's first commit; 12:11 to 12:18 PM MT): 133 files
passed of 133; 1,465 tests passed, 2 skipped, of 1,467; 410.94 s (6 min 52 s by the clock).
Run once more, alone, on the pushed tip `f937af3f` (main's Join 30 `02c76266` merged in; 12:22 to
12:31 PM MT): 147 files passed of 147; 1,587 tests passed, 2 skipped, of 1,589; 556.35 s (9 min 17 s).

Files, all under `src/scenes/sal/built/` unless said:

| File | What it is |
|---|---|
| `index.ts` | The one door: `builtSal(options)` (the drawer the puppet's system takes), `builtState()`, `setStepped(on)`, `shippedFiles(site)`. |
| `shipped.ts` | `BUILT_FILES_ON_MAIN` (false today) and the four file names. |
| `load.ts` | `loadBuiltSal`: reads the two files, joins them, puts the look's materials on (`fileMaterials: true` keeps the files' own). |
| `man.ts` | `joinSal`: the joined man; `drawAt(world, tick)`; the order is action, faceAt, applyFace, applyBody, shoulders, breath; the look held still while the cigar changes hands (`LOOK_STILL`). |
| `wear.ts` | What he wears: `WORN` (file material name to the world's), `KEPT`, `PAINTED`, `wearWorld`. |
| `played.ts`, `table.ts`, `played.tool.ts` | Which performance of the body's file each thing of the game plays. `npm run sal:played` writes `PLAYED.md`, `cigar.json`, `seconds.json`. |
| `PLAYED.md` | The table for people: sections A to F. Section F is the seconds. |
| `cigar.json` | The step the cigar leaves his mouth for a hand and the step it is back. |
| `seconds.json` | The steps of every performance, and `drawn`: the seconds of the performance drawn for each action and variant. |
| `places.tool.ts`, `places.json` | `npm run sal:places`: his pinned points at rest (B205). `--hands` prints the hand-low measure. |
| `measure.ts`, `testing.ts` | The cigar's tip; joining from the disk for tests and tools. |
| `bench.html`, `bench.page.ts`, `bench.shots.mjs`, `bench.sheets.py`, `bench.pairs.py` | The bench page and its picture maker. Not part of the game's page. |

Outside the folder, as the brief allowed: `src/scenes/sal/index.ts` (one line: the drawer),
`src/scenes/sal/puppet/system.ts` (the option `drawer`, off by default), `src/scenes/sal/puppet/actions.ts`
(the seconds, the lead's B191), `package.json` (`sal:played`, `sal:places`). Tests:
`tests/scene.sal.played.test.ts` (7), `tests/scene.sal.loading.test.ts` (7),
`tests/scene.sal.joined.test.ts` (14), `tests/scene.sal.places.test.ts` (2).

## 2. The join, and what the page needs

- THE ONE LINE, in `src/scenes/sal/index.ts`, is in: `export const system = makeManSystem(SAL, { drawer: builtSal() });`.
  While `BUILT_FILES_ON_MAIN` is false the page asks for no file and draws the stand-in as before
  (held by `tests/scene.sal.loading.test.ts`).
- THE LOOK LOCK MUST WRITE four files into `public/assets/men/`: `sal-body.film.glb`,
  `sal-body.rough.glb`, `sal-head.film.glb`, `sal-head.rough.glb`, and set `BUILT_FILES_ON_MAIN = true`
  in `shipped.ts` in the same commit (the loading test fails if the two disagree). Then run
  `npm run sal:played` and `npm run sal:places` on those files and commit what they write.
- REVIEW STOP 1'S CLIP (`npm run clip`, `tools/clip.mjs`, not mine) needs one call from my code:
  `setStepped(on)` from `src/scenes/sal/built/index.ts` (true: the face in steps; false: smooth).
  STATED by the engine's owner: no line of `src/capture` calls it today, so a capture stays at steps.
  It also needs the four files on the page (above); with none, the clip shows the stand-in.

## 3. The two built files these numbers are of

- Head: `agent/blender-look` at `aa1544c9`, film sha256 `2a7f5f47e8a26047007afa1bed854e9159efd3ca450e0a8a02a05c70ae9d2c07`. In `out/work/look/ict_facekit/`.
- Body: `agent/blender-sal` at `ed027e27`, film sha256 `36ddc6814cc4cd3ca0613f43ab53b3a0693ce77eb3ca3eef8de46957dc159c81`, rough `a9a00d761369c0c6...` (MEASURED here, equal to the builder's). In `out/work/sal/`. The body before it (`69725caa`) is kept in `out/work/sal_69725caa/`.
- NOT built here: the head at `agent/blender-look` `e514dbbc` (STATED film sha256 `6cda1ced...35cc5`). No frame of it was made. The head at `5700592e` is in `out/work/h5700/`.
- A new file drops in with no change of code. Then: `npm run sal:played`, `npm run sal:places`, the tests. A new material name fails `tests/scene.sal.loading.test.ts` by name: add it to `WORN` or `KEPT` in `wear.ts`.

MEASURED on these two (the joined test): 126 performances; 51 bones; 68 face shapes (film), 53 (rough).
A night, seed 1987, 14,400 ticks: 3,600 changes of pose, every one on a tick 4 divides; sha256 over the
bones `6629e63477e404bfa50bd49bbe4b1b0d25e90fc8f6ae8ebaadfca23de70b9d81`, twice the same. A head turn of
0.3 rad asked moves the head's heading 0.3000 rad, only neck and head. A full breath lifts the chest
7.00 mm. Line D1.79 cut at its widest jaw: 0 faults. `PLAYED.md`: 153 rows of the game: 58 PLAYS,
20 UNKNOWN, 75 NONE.

## 4. Open pieces, in the order the lead gave

### 4.1 The cigar in his hand (first)

- DONE for one performance: `sal.action.idle-at-the-table.2`. My drawer hangs the head's cigar on the
  hand's hold (`sal_hold_R`) from step 5 and puts it back at step 49 (`cigar.json`, made from the body's
  record: the pose `puff_reach` reached twice). MEASURED: the tip jumps 0.00 mm at both changes; from
  frame to frame it moves 1.68 mm (step 4 to 5) and 1.81 mm (48 to 49); the most between two other steps
  is 208.48 mm (into step 18).
- SEEN, cause UNKNOWN: in my stills of that performance (head view) no cigar is seen at steps 5, 7, 12
  and 42 to 46, though the numbers put it in his right hand (tip at pixel 495, 543 of a 780 px still at
  step 5). The hand covers his mouth and nose there. Next step: a still from the side at step 12, and
  read where the tip is against the hand's mesh.
- NOT DONE: the three sips. The record has no key for the step. STATED by the body's builder, to use:
  sip.1: fingers close at step 9 (`glass_grab`), away 16, back 37, table 44. sip.2: 9, 14, 54, 61.
  sip.3: 9, 14, 24, 30. idle 2: 5, away 12, back 49 (on the pose from 48), home 58. The piece: in
  `played.tool.ts` `cigarOf`, read these from the record's `held` and `heldNames` rows (or ask the
  body's builder for a key), so `cigar.json` gets three more rows. `man.ts` then needs no change.
- STATED by the body's builder: at the take the hold moves 31.68 mm from step 4 to 5 in the file.

### 4.2 The seconds of his actions (B191)

- DONE, my side, in `puppet/actions.ts`: `seconds(args, drawn?)`. With `drawn = { unit, variant }` the
  9 actions he picks on his own (kind "business") take the seconds of the performance drawn for them,
  read from `seconds.json` part `drawn` (written by `npm run sal:played`). MEASURED: sip 2.20 s to
  3.67, 4.80, 2.73 s; puff his cigar 2.00 s to 2.93, 4.53, 3.53 s; fix his hair 1.40 s to 2.93, 4.53,
  3.53 s; square the deck 1.20, shoot his cuffs 1.60, smooth his jacket 1.60, play with his chain 1.60,
  drum the rail 1.20, eat a peanut 1.80 s to 2.93 s each.
- NOT IN, and not mine: the one caller. `src/scenes/sal/puppet/system.ts` line 103:
  `ticksOf(def.seconds(args), ctx)` becomes `ticksOf(def.seconds(args, { unit: ch.unit, variant: v }), ctx)`.
  STATED by the lead: the engine's owner puts it in with the looks' and the lines' places, so the takes
  move once. Until then the page plays as before. MEASURED without the line: the take `review.hand`
  (seed 27, 9,600 ticks) sha256 `70b31622bd02c65e81951b1186c130da04ab55e82421cb17ffab155686284186`.
  MEASURED with the line in, on this machine only, NOT committed (put in, run, taken out again; commit
  `f4c82b82`, head aa1544c9, body ed027e27):
  - take `review.hand`, seed 27, 9,600 ticks, 182,313,653 characters:
    sha256 `4dec7fb94345fb9bfdf31b40fc4816e1fe3424868224a21b913be8b158c3b86a` (27.8 s).
  - `npm run -s determinism -- --preset hand.whole`, seed 1987: every check passed in 40 s; its take,
    made twice, 6,840 ticks, 81,070,538 characters:
    sha256 `9831b613a00603c0f263424eeeff0eb31c7f204b387236e971e506ce105531a9` both times; state
    `8c8f3a35cabd`; frame 33 at the rough tier PNG `1b365d03f142`.
  - The same determinism run without the line, same commit: every check passed in 41 s; 6,840 ticks,
    80,893,182 characters, sha256 `6426c51e800b40c74ee5a75d39900257b8d960063e72a2e29467653512ac862f`
    both times; state `d6f9ff8c62c2`; PNG `1654ff145eed`.
  With the line in, `npx tsc --noEmit` gave 0 errors. `tests/men` and `tests/scene.sal` with the line
  in: NOT run, so UNKNOWN.
- Game, react and rest rows keep their seconds. The table of what each is cut or held by is
  `PLAYED.md` section F (game: 35 of 36 differ; react: 7 of 7 cut). The idle row (0.30 s) is as it was:
  the drawer holds step 0 of the home performance for it.

### 4.3 Where his head is (the lead's point 3: not mended)

MEASURED at rest (`places.json`), room metres: eyes -0.0014, 1.2768, -0.6590; mouth -0.0050, 1.2031,
-0.6048; cigar's tip 0.0547, 1.1868, -0.5375; head centre -0.0014, 1.2501, -0.7183, radius 0.1834;
grip L 0.0989, 0.8571, -0.5443; grip R -0.1528, 0.7884, -0.4687. The puppet's own places at tick 600
(idle): head -0.043, 1.291, -0.880; mouth -0.040, 1.229, -0.756; written at
`src/scenes/sal/puppet/system.ts` lines 114 and 115 (`s.head = tidy3(pose.head)`,
`s.mouth = tidy3(pose.mouth)`). From the puppet's head to the built eyes: 214.17 mm. Which of the two
the kit's seat numbers hold is UNKNOWN until read; it is the engine's next owner's (B205).

### 4.4 The shoulder turn (no reach rule now)

MEASURED: a shoulder turn of 20 degrees moves the right hand's hold 136.89 mm and turns the head
19.69 degrees. The turn is laid on the chest on top of every performance, so a hand that rests on a
thing leaves it. `npx tsx src/scenes/sal/built/places.tool.ts --hands` lists, per performance, the
steps where a hold is less than 0.06 m above the felt and inside the rim: 126 of 126 performances
have such a step (the right hand's home hold is 0.048 m above the felt, so this measure names all;
it is a height, not a reading of what the hand does).

### 4.5 From the engine's reading (not done)

- (e) With more than one sample a frame the drawer reads `frame.tick` alone, not the shutter
  (`index.ts` line 83). What a film frame does with that: UNKNOWN.
- (f) `setStepped` is called by no line of `src/capture` (STATED).
- `src/scenes/sal/parts.ts` still flags `sal.action.*` and `sal.act.*` as stand-ins from the puppet's
  step while the built man plays his own performances, so `info().standIns` names actions that are
  not stand-ins. The marks `sal.body`, `sal.head`, `sal.cigar`, `sal.skeleton`, `sal.clothes`,
  `sal.face-shapes` are likewise not changed when the built man is drawn.

### 4.6 What he wears (B202, one clay)

- Suit and the body's skin: the world's wool and clay. The head's skin: the world's clay with the
  file's paint on its points. Kept as the files have them: shirt, tie, square, button, ring, shoe, the
  eyes and the cigar (config/look.json has no entry for them).
- MEASURED, player's eye, at rest: suit's mean 129.3, 97.7, 92.0 (the files' own colours gave 206.9,
  172.5, 153.9; P1's copy, the back, 84.6, 66.4, 73.0). Cheek 223.3, 169.5, 122.0; back of the hand
  244.6, 233.1, 175.0: not one colour. STATED: the head's next build takes the world's colourA.
- THE STRIPE: SEEN on my tree: on a turned forearm the pale lines are wavy and not in the same place by
  two marked points at two steps. SEEN with the change of `src/world/materials.ts` from `agent/world`
  `3205bd14` laid on (a trial, not committed): straight stripes, each mark in the same place by the
  stripes at both steps. It comes with main; nothing of mine changes. Remake the stills then:
  `node src/scenes/sal/built/bench.shots.mjs --to out/work/x --only cloth,rest`.
- STATED by the body's builder: the 8 base colours of the body's file are screen values written into
  the linear field; the six kept materials will change when that is mended.
- NOT THERE in every still of mine: the room round him, the page's grade.

### 4.7 Head and shoulders (measured for the lead, no mend)

MEASURED in the files at rest: head's skin widest 0.2190 m; shoulder joints 0.4240 m apart; the jacket
at the shoulders 0.6740 m; the whole jacket 0.8097 m. Head over the jacket at the shoulders 0.325. The
mount's scale is 1, 1, 1. By rows of pixels: my front still 0.347 at the shoulders' corner; P1's copy
0.49 to 0.52. He sits with elbows out; P1's figure stands.

### 4.8 The neck (measured for the lead)

A ray through every 60th pixel of three stills meets the head's skin, then the shirt; none met nothing
between them and none met `sal_body`. SEEN from above: dark curved bands on both sides of the neck,
between the collar and the jacket; which mesh: UNKNOWN (`window.bench.whatAt(x, y)` on the bench page
names the mesh under a pixel).

### 4.9 Other things not on the built man

The stand-in's weight shift; the look variants' turning of the trunk; hands that stay put on a thing
(no reach rule); cards, glass and chips in his hands; the puppet's `places` (still from the stand-in's
pose); `face.breath.beat` (unused); idle 1's own breath together with the face's breath; the lids'
follow shapes when the look is held still; the answers and acts, which no code starts (61 performances
never started; `PLAYED.md` section C lists 14 things of the game with no performance).

## 5. Every command, with its minutes (MEASURED here)

| Command | Time |
|---|---|
| `npx tsc --noEmit` | about 20 s |
| `npx vitest run tests/scene.sal` | about 10 s |
| `npx vitest run tests/men` | 2 min 4 s |
| `npx vitest run` (whole, alone) | 6 min 52 s before Join 30; 9 min 17 s with it |
| `npm run -s take -- --preset review.hand --out <file>` | 28 s |
| `npm run -s determinism -- --preset hand.whole` | 41 s |
| `npm run sal:played` | about 1 s |
| `npm run sal:places` | about 10 s |
| `node src/scenes/sal/built/bench.shots.mjs --to <dir> --only rest,front` | 4 to 5 s |
| the same with `--only cloth,hand,neck` | 35 s beside a body build |
| `bash pipeline/blender/sal/make_body.sh` (in a worktree of `agent/blender-sal`) | 5 min 51 s alone; 11 min 6 s beside other work |
| the head's build (`pipeline/blender/look/`) | 2 min 51 s |
| `npm run take -- --preset review.hand --out <file>` | 29 s; the file is 182 MB |

The bench makes its own dev server on port 5197 and its own browser, and closes both. Do not save a
file under `src/` while it runs (the page reloads). Do not start it twice at once. The one 404 it
reports is `/favicon.ico` of the bench page.

### 4.10 Mail that came in my last ten minutes (not acted on in code)

- The head's builder, 12:30 PM MT (STATED): the head changed in colour only, `agent/blender-look`
  commit `e4126a14`; build `bash pipeline/blender/look/rebuild_all.sh --only=ict_facekit` (2 min 42 s
  STATED); film sha256 `6784b3a5b96c5471714168a55cddac5f3afe1d4c5092b0d29f00ed4903bd4de5`, rough
  `155fc8b5f002b4dcc59e1482197ccfe49c594fd7d94d98390b5a4f1231fac6a0`; the skin's point colour is now
  `config/look.json` `materials.clay.colourA`. The lead asks that the head's and the hand's boxes be
  read again on the built Sal with these files. NOT DONE: no frame of mine is of this head or of
  e514dbbc. All my numbers are of head aa1544c9.
- The body's fifth builder, 12:30 PM MT (STATED, nothing pushed yet): two new keys in each row of the
  record. `cigar`: {node, close, away, back, leaves}, each with step, seconds and pose, in four rows
  (idle 2: 5, 12, 49, 58; sip.1: 9, 16, 37, 44; sip.2: 9, 14, 54, 61; sip.3: 9, 14, 24, 30). `shows`:
  in every row, the list of the `business` words of `character.ts` the performance shows, `[]` where
  none. I answered YES to both shapes: read `close.step` as `out` and `back.step` as `back` in
  `cigarOf` (4.1), and pick the drawn seconds by `shows` in place of the number. I told him what my
  1.68 mm is (the drawn cigar's tip from step 4, in his mouth, to step 5, on `sal_hold_R`) and that I
  hang it at step 5 and put it back at step 49. The eight materials' colours go to linear light in his
  next build (the names stay), so `wear.ts` needs no change (STATED by him; not measured).

## 6. The next steps for a fresh owner, in order

1. Read `PLAYED.md`, then this file. Build the two files (section 3) or take them from the builders.
2. The cigar in the three sips (4.1), and the side still of idle 2 at step 12.
3. When the engine's owner has put the line into `system.ts` (4.2): run `tests/men`, make the take
   `review.hand` and `npm run -s determinism -- --preset hand.whole`, and send the lead both sha256.
4. When main has the stripe's mend (4.6): remake the cloth and rest stills and send them.
5. When the head's builder pushes the head with the world's colourA: build it, run the tests, remake
   the cheek and hand still (`--only hand,rest`) and send the two means.
6. The stand-in flags of `parts.ts` and (e), (f) of 4.5: ask the lead whose they are before a change.
7. At the Look lock: section 2.

Rules that bit me: a helper named `standIn(` under `src/scenes/sal/` is read as a part flag by
`tests/men.test.ts`; a background job needs `(set -m; cmd >log 2>&1 &)`; never chain a commit after a
test with `;`; run heavy things one at a time (a bench run beside a body build took ten times as long).
