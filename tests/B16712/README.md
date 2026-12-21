# B16712 · Independent join qualification

Pass for this development join, not release approval. The full TypeScript check exited 0 and the six unmodified test files passed 28/28. No concrete draw-order or non-live sample leak found. This is a source trace plus controlled integration tests, not a listening test, physical headset session or full night.

## Candidate and setup

December 21, 2026, Mountain Time. Fresh branch from 68ec7b7aa2b4b0c509abc40f09d89dee0337fb2e (tree 72a98c430664286ea1982daf95e816ba9522e81f, parent a872da67105c94e81646d74f153c9dcc210d6d44). Both test jobs ran before these evidence files were added. No production, test, config or dependency pin edits.

- Start 1 at 09:11:40, preflight complete 09:12:41. Estimate 480 s, cutoff 960 s. Free 18 GiB at setup; projected below 10 GiB. Exact-SHA depth-one blobless fetch. Copied the 16 objects of subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 by blob ID into out/, not a checkout of originals. Detached copy in out/work/B16712: manifest Git blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, sha256sum -c 15/15, stock prepareReferences verified all 14 configured files (P1–3, F1–3, L, V1–3, T, H3–5). VRPOKER_REFERENCE_COPY pointed at this copy.
- Non-cone checkout of root excluding references, out, audio and pipeline/{look,heads,faces}, adding back audio/*.json, pipeline/heads/**/*.json, pipeline/faces, pipeline/look/bench/hands_tools and pipeline/look/**/*.{ts,mjs,json}. Node 20.20.2, npm ci --no-audit --no-fund --ignore-scripts then npm run prepare. Clean Git status. All 7,703 files of src, tools, tests, public, script, config and sound present, including all 2,290 tests-directory files. Verified selected tests, src/scenes/sal/puppet/system.ts, audio/FORMAT.json, Vince presets, shipped manifest and all 12 men's GLBs against HEAD. B16706/mesh.test.ts 03273e20522cd687745537e9673db1e108904a44; room.shaders.test.ts 2fb2084325d3d290102f5b715d45ab35b1020eef.
- Start 2 at 09:12:45–09:13:26, estimate 150 s, cutoff 300 s including kill grace. Start 3 at 09:13:29–09:17:05, estimate 300 s, cutoff 600 s including grace. Over 17 GB free each launch, projections 1 and 3 GiB respectively. No retry. Logs use UTC; ANSI styling stripped.

## Commands and results

```sh
export VRPOKER_REFERENCE_COPY="$PWD/out/work/B16712"
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16706/mesh.test.ts tests/B16435/fan.test.ts tests/join.fans.test.ts tests/table.carryfan.test.ts tests/capture.fencedsound.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
node_modules/.bin/vitest run tests/room.shaders.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

[join.log](join.log): 2 mesh, 16 original fan, 2 join, 2 table, 4 fence tests. Across 18 combinations (three men, three lift offsets, two tiers), 1,110 active comparisons against the five submitted instance origins. Per-case peak mesh vs simulation differences ranged 116.495–340.823 mm. Maximum connected fake panner errors in mm: first write 6.94e-15 (variants 0/1), active 2.487e-13, tail 2.483e-13, fence 0, bypass 0, XR/shutter 2.483e-13; threshold 0.001. Variant 2 first checks the mismatched-frame fallback, then breaks ownership at age 35. Original nine headless cases: initial, delayed, moving maxima 0 mm. First-deal-only seed 16435, Donnie/Vince/Sal marks 4530/4548/4564, zero error, stopped at 4565.

[shaders.log](shaders.log): stock serial WebGL2 SwiftShader rough/film, 142/216 compiled, 71/108 linked. No compile/link, console shader or GL errors; walls [117,84,60] and [116,83,59]. Both tiers had six active print slots and a developed picture drawn once. Vite emitted a deprecation warning, not a shader error.

## Production trace on the tested commit

- src/core/systems.ts:91–116 supplies the table and sound. src/core/world.ts:1251 puts things before men before sound; src/core/engine.ts:50–61,74–90 orders the engine list, steps all systems at t and advances to t+1. src/sound/system.ts:1054–1056 runs stepCardFans just after marks; src/sound/card-fan.ts:15–74 follows the original hand, action and five card identities, advancing lift.next for that increment.
- src/capture/api.ts:397–398,492–519,546–552,563–571,692–737 builds from engine.systems. Live desktop and XR submit frame -1, next null. Each desktop shutter sample constructs its own frame; even a caption-adjusted world is constructed before dispatch. src/capture/gamescene.ts:84–85 and src/core/engine.ts:50–52 pass the exact same world and frame objects to all slots within that draw. src/scenes/table/index.ts:1342–1344 forwards both; draw.ts:2183,2242–2246 records the same pos passed to m.put, not the simulation coordinate.
- src/sound/card-fan.ts:79–136 resets on each table draw, checks live mode, tick, seed, shutter, frame and next, then consumes once by world and frame identity with all five slots and the same active event. src/sound/index.ts:237–247,280–281 skips capture and numbered frames and requests samples only while seated in live mode before night end. Probe and face pages intentionally alias live engine mode (src/core/address.ts:9; src/capture/api.ts:65,255), not a capture path.
- src/capture/fencedsound.ts:10–20 sends only sound with a fresh frame after a followed tick. src/sound/player.ts:968,1569,1662–1666 uses the displayed centre when present, otherwise the event's world centre before first display; after display it holds the last panner through missing samples and release. The mesh fixture uses controlled live worlds and a connected fake graph; the shader suite independently exercises capture rendering, not actual audio output.
