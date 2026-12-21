# B16539 · Hand sound verification

December 21, 2026, Mountain time. These are transcriptions of the process outputs returned to the author, not independent reruns or byte-certified log files. JSON preserves escaped ANSI sequences and combines successive stdout chunks. The original tool truncated red stderr by 148 tokens; the omission is marked, not reconstructed. Red stdout contains both failures. Green ended with an empty successful poll (exit 0); the final command was tsc and produced no diagnostics. Exit statuses are those of the timeout-wrapped shell, with errexit enabled.

- Root: /home/user/workspace, Linux, Node v20.20.2, Vitest 4.1.12. Times inside logs are UTC.
- Sparse base: 99852cea494cc8643517859340c9c6b13539765f (lead/join-b16532, depth 1 blob:none). Red ran on that HEAD plus the new test, then committed as ff4419d04c5163a59cb7464aeaf22542bb92a5bb. Green ran on that test commit plus the shop.ts change, then committed as 1f2bba32ac13316a09678e93e4595c58c0c42795. No other product edits.
- Source, test TS, project manifests, kit text and supporting JSON only as needed. No reference images, pre-commit hook or full media set in the sparse checkout. Vitest Node API config:false avoids Vite's reference setup. No browser, real audio device, mixing, or perceptual assessment. FakeAudio verifies which buffers the live player starts.
- First group: Git init/fetch (18G free reported by df -BG, projected 2 GiB, 300s estimate/600s timeout), sparse materialization (150s/300s). While materializing, two Git-only prefetch shortcuts failed (bad revision, then unsupported from-promisor option across xargs chunks); diff-tree prefetch completed and the checkout finished normally. No installation or tests in that group.
- Second group: 18,588,143,616 bytes available beforehand, 1 GiB projected, 120s estimate/240s timeout. Installation succeeded; baseline exited 1 at the two expected assertions (same buffer twice; no selected take). 08:08:28 MST Vitest start.
- Third group: 18,127,421,440 bytes available beforehand, under 0.5 GiB projected, 90s estimate/180s timeout. Vitest 37/37, focused strict typecheck only, exit 0. 08:08:51 MST Vitest start.
- No overruns or reruns. Evidence-only branch created afterward with 18,127,388,672 bytes available, under 1 MiB projected. No new verification processes.

## Commands inside the timed bash -ec groups

Red:

```bash
git sparse-checkout add /config/look.json /audio/FORMAT.json /pipeline/blender/{donnie,sal,vince}/body.json /pipeline/blender/sal/sal.json /pipeline/heads/vince/presets.json /tools/emulator/*.ts /tests/B16180/rocket-sound.test.ts /tests/B16539/
npm ci --no-fund --no-audit
df -BG .
node --input-type=module -e 'import {startVitest} from "vitest/node"; const v=await startVitest("test",["tests/B16539/touch-sound.test.ts"],{config:false,watch:false,run:true,reporters:["verbose"]}); await v.close()'
```

Green:

```bash
git sparse-checkout add /tests/touch-answers/live.test.ts
df -B1 .
NO_COLOR=1 node --input-type=module -e 'import {startVitest} from "vitest/node"; const v=await startVitest("test",["tests/B16539/touch-sound.test.ts","tests/shop.touch-again.test.ts","tests/shop.noises.test.ts","tests/livesound.log.test.ts","tests/B16180/rocket-sound.test.ts","tests/touch-answers/live.test.ts"],{config:false,watch:false,run:true,maxWorkers:2,silent:true,testTimeout:60000}); await v.close()'
df -B1 .
./node_modules/.bin/tsc --ignoreConfig --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --strict --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client src/core/facts.d.ts tests/B16539/touch-sound.test.ts
```
