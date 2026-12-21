# B16972 | Joined tree verification

Not green. Clean detached fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3, tree e72e25cfbbd7894807c58a377bbc7210a192def2, before adding this evidence. All jobs ended. No fixes, relaxed checks, rerenders or deployment.

- Typecheck passed. Unit selection: 257 passed, 5 expected failures, 5 failures (894.15 s). All five failures are Sal walkhome-cutters row 6, left wrist: early cut bars and counts 3 and 5 versus 0 (plain and looking at Vince), plus Vince-facing late excess 45.974 mm versus 30 mm. Historical key and money controls passed. Not a standalone new B16948 fixture.
- B16966 passed 1/1 (25.38 s); explicit Vitest include for the mjs fixture.
- Browser selection: 11 passed including all 7 shader checks and 4 teeth-slit checks. Lip-crossing beforeAll timed out at 180000 ms; both cases skipped, not proven. Suite exit 1 (943.01 s).
- Play build passed in 21.5 s. Default hostcheck path failed before visiting because dist lacks index.html. Explicit play output passed 14/14, same build. No live host checked.

## Commands

Validated detached reference copy via VRPOKER_REFERENCE_COPY; historical B16837 inputs staged per tests/B16881. Logs named by command, in execution groups (some overlap).

```bash
npm run typecheck
export B16922_ROOT=out/work/B16881 NO_COLOR=1
node_modules/.bin/vitest run --maxWorkers=2 tests/B16914/ride.test.ts tests/B16922/{reservation,offline}.test.ts tests/faces.{unvoiced,wordless,wordless-start,wordless-syllables,head.vince}.test.ts tests/men.vince-pick.test.ts tests/scene.sal.{keys-take,keys-seek,money-top-landing,walkhome-cutters}.test.ts
node --input-type=module -e 'import {startVitest} from "vitest/node";const path="tests/B16966/record.test.mjs";const v=await startVitest("test",[path],{config:false,include:[path],watch:false,testTimeout:30000,maxWorkers:1});const files=v.state.getFiles();if(files.length!==1||files[0].result?.state!=="pass") process.exitCode=1;await v.close()'
node_modules/.bin/vitest run --project browser --maxWorkers=1 tests/room.shaders.test.ts tests/join.shaderconsole.test.ts tests/faces.vince-pick-{lip-crossing,teeth-slit}.browser.test.ts
npm run build:play
npm run hostcheck -- --skip-build --record ../evidence/host972.json
timeout 670s npm run hostcheck -- --skip-build --dist out/work/play/site --record ../evidence/playhost972.json
```
