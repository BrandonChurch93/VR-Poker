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
- The head file does not carry its own numbers yet (eye turn, blink shut value, the cigar's ride). The player reads them when they are there (`head.ts`: `extras.eyeTurnDegrees`, `extras.blinkShutAt` on the node `head`; `extras.rideM` on the node `cigar`). Until then: `HEAD_NUMBERS_STATED` in `live.ts`, and the cigar keeps its place.
- The rough head: its lids do not follow the eye (it lacks six of the eight `eyeLook*` shapes) and one point of the right eyeball shows in a blink. Both are with the head's builder. The test on the rough lid fails on purpose and must stay strict.
- Vince and Donnie: no head, no sheet. Their rest face is all 0 (STATED in `rest.ts`), their own thing has no node name yet (`OWN_THING` in `names.ts`).
- `startledAt` (a blink after a loud noise) and `lastLineId` are asked of the men's scenes (request 6). The player plays without them.
- The numbers of `LIVE` are starting numbers. No reviewer has judged one of them.

## 3. What was measured

All on this machine, Dec 2, 2026, between 4:50 and 5:10 AM MT.

- `npx vitest run tests/faces`: 30 tests; 26 pass, 3 skipped (no `public/faces/` on this branch), 1 fails (the rough head's right lid: 1 of 160 front points of the eyeball shows at `eyeBlinkRight` 1; the film head shows 0 and 0; open eyes show 51 and 53). With no head file built, the head tests skip and say so.
- On the real bake (`origin/agent/pipeline-faces` 31aface, unpacked to a scratch folder): 657 files read, 0 refused; the files' step digits equal the player's own rule at all 4 starts, 0 differences; 653 closures at 4 starts = 2,612 cases, each with a whole step that shows a frame of the closure through `faceAt`, 0 lost.
- On the same bake: every file cut at its widest jaw, at 4 starts = 2,628 cuts: at the next step the face is on the file's last frame, every mouth shape at that frame's value, 0 faults; and in no file is the jaw of the last frame wider than the first.
- On the same bake, every file played with the top temper, every tell and a grin, a puff and a brow of the body at 1: 84,163 faces, largest value 1, none under 0; 3,420 of them on a closure, each with every mouth shape at the file's own value.
- The head of round 4a (`origin/agent/blender-look` 5cc202a, built in a scratch worktree at 5:14 AM, 2 min 23 s): this folder reads it with no change, by names alone (4 parts, 68 shapes film, 47 rough; the eyeball now has 240 front points). In a blink at `eyeBlink*` 1 the film head shows 0 points of the left eyeball and 1 of the right; the rough head shows 2 and 3. The points sit about a third of the eye's radius under its centre, at the front. So on that head the lid test fails on both files.
- Blinks: gaps 2.10 to 5.90 s over 2,246 gaps (the config's range is 2 to 6); the nearest blinks of two men are 10 ticks apart (a blink is 9 ticks); in every blink the lids are fully shut for a whole face step.
- The same seed and input give byte-equal faces: 3 men, 3,600 ticks, drawn in two orders.
- Over 100,000 faces across the mood mixes, tempers, tells and body numbers: largest shape value 1.0, smallest 0.
- A cut line: `jawOpen` over 0.5 one tick before the cut; 0 at the next step, state `cut`, the file's last frame.
- `npx vitest run`, whole, alone on the machine, at 5:05 AM MT on 10d9ba1 plus this file: 77 files, 988 tests; 986 pass, 1 skipped, 1 fails. The one that fails is the rough head's right lid above, and no other. On a machine with no head file built that test skips.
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
| `npx vitest run` | The whole suite, alone on the machine | 4 minutes 15 seconds |

A still of the bench page: with the browser of `tools/lib/browser.mjs` as it is, `page.screenshot` does not come back on this page (MEASURED: timed out at 15 s and at 30 s). In the same browser started without the capture flags (no `--disable-frame-rate-limit`, no `--disable-gpu-vsync`) it comes back and shows the picture and the panel (MEASURED). With the capture flags, use the canvas: call `faceViewer.draw()` and then `canvas.toDataURL("image/png")` in the same `page.evaluate`.

The bench page with `&renderer=page` makes the renderer itself and calls `faceViewer.draw()` each frame, as the engine would. MEASURED: one canvas, 1280 by 720, the row on the head. The engine's real renderer is still UNKNOWN.

## 5. The three lines for the engine's owner

In `src/main.ts`, where the mode is `face`; `man`, `lineId` and `stepped` come from the address (for example `?mode=face&man=Sal&line=D1.79&stepped=1`):

```ts
import { mountFaceViewer } from "./faces/viewer";
const faceViewer = mountFaceViewer({ container, config, man, lineId, stepped, url: import.meta.env.BASE_URL });
// on leaving the mode: faceViewer.dispose();
```

With `renderer` left out, the viewer makes its own canvas inside `container` and draws on its own loop. If the engine passes its `renderer`, the engine calls `faceViewer.draw()` once a drawn frame and draws nothing of its own after it. The default path of a head is `<url>models/<man>/<man>-head.film.glb`; `headUrl(man)` overrides it. Where the shipped head will live is UNKNOWN.

## 6. The exact next steps for a fresh owner

1. `git fetch origin && git merge origin/main`. When `public/faces/` is on `main`, run `npx vitest run tests/faces`: the files test then runs with no `FACES_DIR` and must pass on every file.
2. When the lead says the head file carries `extras.eyeTurnDegrees`, `extras.blinkShutAt`, `extras.rideM`: rebuild the head, load the bench page and read the status line; it must say "eye numbers file". Then run `tests/faces.head.test.ts`: the lid test must pass on both heads, with nothing loosened. If the node or key names differ from the ones above, change `numbersOf` and `headOf` in `head.ts` and section 8 of the contract.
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
