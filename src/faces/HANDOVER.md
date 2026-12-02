# Hand-over of `src/faces/`

Written by `face_player_builder`, Dec 2, 2026, MT. Branch `agent/faces`. Read `CONTRACT.md` in this folder first: it is the law of the folder; this file is only where the work stands.

Labels: MEASURED (run here and the number read), STATED (a page or a person says so), UNKNOWN.

## 1. What is pushed

| What | Where | State |
| --- | --- | --- |
| The contract | `src/faces/CONTRACT.md` | Pushed. Sections 1 to 10; the list of `faces.live.*` numbers is the table in section 7; the state of every request is section 10 |
| The types | `types.ts` | Pushed |
| The player | `face.ts` (`faceAt`, `blinkFace`), `line.ts`, `step.ts`, `performance.ts`, `live.ts`, `rest.ts`, `names.ts`, `index.ts` | Pushed. No three.js, runs in Node |
| The head in the browser | `head.ts` (`loadHead`, `headOf`, `applyFace`) | Pushed. Shapes and parts by name only |
| The store of files | `store.ts` (`loadPerformances`, `loadPerformance`, `loadFaceIndex`) | Pushed |
| The head read with no three.js | `glb.ts` (`readGlb`, `posed`, `eyeShowing`) | Pushed. For tests |
| The two views' data | `views.ts` (`shapesView`, `gazeView`) | Pushed |
| The viewer's inside | `viewer.ts` (`mountFaceViewer`) | Pushed |
| A bench page for the dev server | `viewer.html`, `viewer.page.ts` | Pushed. Not used by the game's page |
| Tests, no camera | `tests/faces.test.ts`, `tests/faces.live.test.ts`, `tests/faces.head.test.ts`, `tests/faces.helpers.ts` | Pushed |

No line was added to `package.json`: this folder has no npm script. Nothing outside `src/faces/` and `tests/faces*` was edited.

## 2. What is not done

- `?mode=face` is not wired: `src/main.ts` is the engine's owner's. The three lines are in section 5.
- No man's scene calls `faceAt` yet: `src/scenes/` is not this folder's. How to call it: `CONTRACT.md`, section 4.
- The viewer was run with its own canvas and with a renderer made by the bench page (`&renderer=page`). With the engine's own renderer: UNKNOWN.
- The sound in the viewer: the row's sound file is asked for and answers (MEASURED: 206 for `audio/opus/voice/D1.79.ogg`), and the row plays through to its end. Whether it is heard and how the mouth sits on it: UNKNOWN (the browser here is headless and muted).
- Nothing of the head is open on this folder's tests: on the head of `origin/agent/blender-look` 2aa71f1 the lid test and the cigar test pass on both files (section 3). They must stay as strict as they are.
- The head file's own numbers are read from the file (`headNumbersOf`, `rideMOf` in `names.ts`). `HEAD_NUMBERS_STATED` in `live.ts` is only the fall-back for a head file with none; with no `rideM` the cigar keeps its place.
- The cigar's place: the player takes the node's place in the file as its place with every shape at 0, and adds the ride of every shape. The head's script says the same (STATED: `pipeline/blender/look/build_head.py` at 8a77c1c, in `export`: it poses with no shape and leaves the cigar's own shape out of the ride). At Sal's rest face the film cigar then sits 0.5, 1.6, 1.7 mm from the file's place.
- No head is under `public/models/sal/` yet (it is written at the Look lock, STATED by the lead). Until then the viewer shows no head with its default path and says so in its status; on the bench the address names the file (`&head=`).
- The rough head carries 53 of the config's 68 shapes (MEASURED at 2aa71f1; it lacks 15, named by the head test's log). A shape the loaded head lacks is left out by `applyFace`; nothing fails.
- Vince and Donnie: no head, no sheet. Their rest face is all 0 (STATED in `rest.ts`), their own thing has no node name yet (`OWN_THING` in `names.ts`).
- `startledAt` (a blink after a loud noise) and `lastLineId` are asked of the men's scenes (request 6). The player plays without them.
- The numbers of `LIVE` are starting numbers. No reviewer has judged one of them.

## 3. What was measured

All on this machine, Dec 2, 2026, between 4:50 and 5:50 AM MT.

- `npx vitest run tests/faces`: 30 tests; 26 pass, 3 skipped (no `public/faces/` on this branch), 1 fails (the rough head's right lid: 1 of 160 front points of the eyeball shows at `eyeBlinkRight` 1; the film head shows 0 and 0; open eyes show 51 and 53). With no head file built, the head tests skip and say so.
- On the real bake (`origin/agent/pipeline-faces` 31aface, unpacked to a scratch folder): 657 files read, 0 refused; the files' step digits equal the player's own rule at all 4 starts, 0 differences; 653 closures at 4 starts = 2,612 cases, each with a whole step that shows a frame of the closure through `faceAt`, 0 lost.
- On the same bake: every file cut at its widest jaw, at 4 starts = 2,628 cuts: at the next step the face is on the file's last frame, every mouth shape at that frame's value, 0 faults; and in no file is the jaw of the last frame wider than the first.
- On the same bake, every file played with the top temper, every tell and a grin, a puff and a brow of the body at 1: 84,163 faces, largest value 1, none under 0; 3,420 of them on a closure, each with every mouth shape at the file's own value.
- The head of round 4a (`origin/agent/blender-look` 5cc202a, built in a scratch worktree at 5:14 AM, 2 min 23 s): this folder reads it with no change, by names alone (4 parts, 68 shapes film, 47 rough; the eyeball now has 240 front points). In a blink at `eyeBlink*` 1 the film head shows 0 points of the left eyeball and 1 of the right; the rough head shows 2 and 3. The points sit about a third of the eye's radius under its centre, at the front. So on that head the lid test fails on both files.
- The head of `origin/agent/blender-look` 8a77c1c (built in the scratch worktree at 5:20 AM, 2 min 30 s). `tests/faces.head.test.ts`: 8 tests, 5 pass, 3 fail (the lid test on each file, the cigar's ride on the rough file). Film: 68 shapes, 17,777 points; rough: 53 shapes (all eight `eyeLook*`, both `eyeBlink*`), 7,896 points. In a blink: left 0, right 1 of 240 front points, on both files; the right eye shows 0 at `eyeBlinkRight` 1.05 (film) and 1.02 (rough). Found on both files: `extras.eyeTurnDegrees` (30, 32, 22, 26), `extras.blinkShutAt` (1, 1), `extras.partNumbers` on `head`; `extras.ridesOn` and `extras.rideM` on `cigar` (47 shapes film, 51 rough); `_PART` on every point. The film cigar's longest ride is 30.7 mm at `mouthRight` 1; the rough one's is 1.8 mm at `jawOpen` 1.
- That head on the bench page: the status says "eye numbers file" and "cigar: rides 47 shapes (file)"; with `jawOpen` held at 1 the cigar's node sits (1.4, -15.1, -9.8) mm from its place in the file; with `mouthRight` at 1, (-29.6, 5.0, 6.5) mm. With the older head the status says "eye numbers stated" and "no ride in the head file".
- `npx vitest run tests/faces` with the 8a77c1c head, before join 22: 34 tests; 28 pass, 3 skipped (no `public/faces/` on the branch then), 3 fail (the lid test on both heads, the cigar's ride on the rough head).
- The pipeline's newest bake (`origin/agent/pipeline-faces` c3c6e66) in the scratch folder: 657 files read, 0 refused; 654 closures at 4 starts = 2,616, all with a whole step; 0 closures start before frame 4; 2,628 cuts, 0 faults; 84,163 faces, largest 1, none under 0; 3,432 on a closure, 0 opened.
- The head of `origin/agent/blender-look` 2aa71f1 (the right lid mended as a shape, the rough cigar's ride taken from its own lip; built in the scratch worktree at 5:37 AM): `tests/faces.head.test.ts`: 8 tests, 8 pass. In a blink 0 of 240 front points of either eyeball show, on both files. The cigar at `jawOpen` 1 ends 3.8 mm (film) and 6.2 mm (rough) from the skin that was beside it (at 8a77c1c the rough one ended 24.5 mm away). Rough: 53 shapes, 7,900 points, ride for 34 shapes; film: 68 shapes, 17,777 points, ride for 47 shapes. Every field of the file's own numbers still found on both.
- With `public/faces/` from `main` (join 22, 657 files) and that head: `npx vitest run tests/faces`: 34 tests, 34 pass, 0 skipped. The file tests: 654 closures at 4 starts, each with a whole step; 2,628 cuts, 0 faults; 84,163 faces, largest 1, none under 0; 3,432 on a closure, 0 opened.
- The rough head of 8a77c1c on the bench page (`&tier=rough`): 53 shapes by name, "eye numbers file", "cigar: rides 51 shapes (file)"; row `D1.79` played through playing, over, none.
- `faceAt` for three men costs 0.048 ms a frame stepped and 0.041 ms smooth (Node, this machine). The viewer bundled alone is 698,409 bytes with three.js inside, 184,780 gzipped.
- Blinks: gaps 2.10 to 5.90 s over 2,246 gaps (the config's range is 2 to 6); the nearest blinks of two men are 10 ticks apart (a blink is 9 ticks); in every blink the lids are fully shut for a whole face step.
- The same seed and input give byte-equal faces: 3 men, 3,600 ticks, drawn in two orders.
- Over 100,000 faces across the mood mixes, tempers, tells and body numbers: largest shape value 1.0, smallest 0.
- A cut line: `jawOpen` over 0.5 one tick before the cut; 0 at the next step, state `cut`, the file's last frame.
- `npx vitest run`, whole, alone on the machine, 5:40 to 5:45 AM MT, on b5b3e76 (this branch with `main` at beaa122 merged, the head of blender-look 2aa71f1 built in `out/work/look/ict_facekit/`): 87 files, 1,108 tests; 1,106 pass, 2 skipped, 0 fail; 4 min 12 s. The 2 skipped are in `tests/pipeline-faces.test.ts`, not this folder's. On a machine with no head file built, this folder's 8 head tests skip and say so.
- The whole run before that, 5:05 AM MT on 10d9ba1: 77 files, 988 tests; 986 pass, 1 skipped, 1 fails (the rough lid of the head of that hour).
- The bench page with `public/faces/` from `main` and no `&faces=` (5:45 AM), head of 2aa71f1: asked and answered 200: `/faces/index.json`, `/faces/D1.79.json`, `/audio/manifest.json`, the head file; 206: `/audio/opus/voice/D1.79.ogg`. Film: "eye numbers file", "cigar: rides 47 shapes (file)", with `jawOpen` held at 1 the cigar sits (3.0, -15.6, -9.3) mm from its place in the file. Rough (`&tier=rough`): 53 shapes, "cigar: rides 34 shapes (file)", (3.5, -17.4, -10.0) mm. Row `D1.79` played to its end on both; the face was 0.019 to 0.109 s behind the page's clock at about 10 pictures a second (software drawing).
- The viewer on the bench page, film head, the build's browser drawing in software: 68 shapes found by name; a test row held on its closure gives `viseme_PP` 1 and `jawOpen` 0; row `D1.79` played from Play to its end went through the states playing, over, none; a row with no file played as `no-file` with `jawOpen` 0 and Sal's clench at 1; the face stayed between 0.012 and 0.089 s behind the page's clock (one face step is 0.067 s).

## 4. Every command, with its time

| Command | What for | Time here |
| --- | --- | --- |
| `npm ci` | The packages | not timed |
| `pipeline/blender/look/rebuild_all.sh --only=ict_facekit` | Builds `out/work/look/ict_facekit/sal-head.film.glb` and `.rough.glb`, which the head tests and the bench page read. Not in the repo | about 2.5 minutes |
| `npx tsc --noEmit` | Types | under 1 minute |
| `npx vitest run tests/faces` | This folder's tests | 5 seconds |
| `mkdir -p out/work/faces-real && git archive origin/agent/pipeline-faces public/faces \| tar -x -C out/work/faces-real` | The pipeline's files into a scratch folder, before they are on `main` | seconds |
| `FACES_DIR=out/work/faces-real/public/faces npx vitest run tests/faces.test.ts` | The files tests on that folder | 8 seconds |
| `git worktree add --detach /tmp/look origin/agent/blender-look`, link `.tools` and `node_modules` into it, run the head's one command there, then `FACES_HEAD_DIR=/tmp/look/out/work/look/ict_facekit npx vitest run tests/faces.head.test.ts` | The head tests on a head built from another branch | 2.5 minutes, then 2 seconds |
| `npx vite --port 5199 --strictPort`, then open `/src/faces/viewer.html?man=Sal&line=D1.79&stepped=1&head=/out/work/look/ict_facekit/sal-head&faces=/out/work/faces-real/public/faces` | The bench page | starts in 1 second |
| `npx vitest run` | The whole suite, alone on the machine | 4 minutes 12 seconds (5:40 AM), 4 minutes 15 seconds (5:05 AM) |

A still of the bench page: with the browser of `tools/lib/browser.mjs` as it is, `page.screenshot` does not come back on this page (MEASURED: timed out at 15 s and at 30 s). In the same browser started without the capture flags (no `--disable-frame-rate-limit`, no `--disable-gpu-vsync`) it comes back and shows the picture and the panel (MEASURED). With the capture flags, use the canvas: call `faceViewer.draw()` and then `canvas.toDataURL("image/png")` in the same `page.evaluate`.

The bench page with `&renderer=page` makes the renderer itself and calls `faceViewer.draw()` each frame, as the engine would. MEASURED: one canvas, 1280 by 720, the row on the head. The engine's real renderer is still UNKNOWN.

## 5. The three lines for the engine's owner

In `src/main.ts`, where the mode is `face`; `man`, `lineId` and `stepped` come from the address (for example `?mode=face&man=Sal&line=D1.79&stepped=1`):

```ts
import { mountFaceViewer } from "./faces/viewer";
const faceViewer = mountFaceViewer({ container, config, man, lineId, stepped, url: import.meta.env.BASE_URL });
// on leaving the mode: faceViewer.dispose();
```

With `renderer` left out, the viewer makes its own canvas inside `container` and draws on its own loop. If the engine passes its `renderer`, the engine calls `faceViewer.draw()` once a drawn frame and draws nothing of its own after it. The default path of a head is `<url>models/<man>/<man>-head.film.glb`; `headUrl(man)` overrides it; `tier: "rough"` takes the `.rough.glb` beside it. The shipped head is to live at `public/models/sal/sal-head.film.glb` and `.rough.glb`, written by the head's one command at the Look lock and not before (STATED by the lead, 5:13 AM); that is the viewer's default path.

## 6. The exact next steps for a fresh owner

1. `git fetch origin && git merge origin/main`, then `npx vitest run tests/faces`: `public/faces/` is on `main` since join 22, so the files tests run with no `FACES_DIR` and must pass on every file (34 of 34 with a head built).
2. After every new head of `origin/agent/blender-look`: rebuild the head and run `tests/faces.head.test.ts`. All 8 must pass on both heads, with nothing loosened (they do at 2aa71f1). The bench page must still say "eye numbers file" and "cigar: rides ... (file)". If a node or key name of the head changes, change `headNumbersOf` and `rideMOf` in `names.ts` and section 8 of the contract.
3. When the pipeline's owner pushes closures with `first >= per`, nothing changes here; the files test keeps proving every closure has its step.
4. When the engine's owner has mounted the viewer: open `?mode=face` in a browser with sound, press Play on `D1.79` and on `D1.14`, and hand what is seen and heard to a reviewer. Say only what was measured.
5. When the men's scenes call `faceAt`: check that they pass `lastPerformance` and `head: head.numbers`, and that a cut line is at rest within one step in a real night (a test over `world.men.<man>` with a cut).
6. When Vince's and Donnie's heads and sheets exist: give `restOf` their `presets.neutral`, add their own thing's node name to `OWN_THING`, and run the lid test on their heads (the test loops over Sal's two files today).
7. When the lead moves the `LIVE` numbers into `faces.live` of the config: read them from `config.faces.live` in `live.ts`, delete them from `LIVE`, keep the names.

## 7. Rules that bit, so they do not bite again

- Commit before `git merge origin/main`: the merge refuses with staged changes.
- A test with tens of thousands of `expect` calls times out; compare by hand and throw one error with the first fault.
- A stepped face must read everything at the step's first tick, or it changes inside a step when a line starts part way through one.
- The build's capture browser runs its pictures faster than the clock (`--disable-frame-rate-limit`). A measure of real time on a page needs a browser started without that flag.
