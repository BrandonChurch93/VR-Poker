# B16705 — first combined runtime check

MEASURED on lead/join-b16700 a872da67105c94e81646d74f153c9dcc210d6d44, tree 0f8eec131a172d60784144a65aa7901d442289d6. Not a green run. No changes to code, tests, pins, fixtures or limits. The receipt is a child of that pin.

## Results

- Full project `node_modules/.bin/tsc --noEmit`: exit 0, no diagnostics. No file arguments or custom tsconfig. Node 20.20.2, npm 10.8.2, Vitest 4.1.12.
- [Start 2 raw output](combined.log): 21 unfiltered unit files, 240 passed and 3 failed. All five joined regressions passed: recorded spray B16680 1, flow-stop B16681 2, spray handover B16688 2, paid deck B16690 3 and contact signature B16691 3. Also passed: B16641 2, B16644 7, B16674 8, B16145 14. B16685 was observation-only and is not a suite at this pin.
- Two more unit files, filter `hands at rest:|1,000-tick rapid physics`: both selected tests passed, including the table.audio-and-events:416 WeakMap guard. Filtered out the hands.skip scripted whole hand plus table.audio-and-events dealer reach, normal multi-hand play, distinct collision targets, and bit-exact determinism.
- Previously uncollected livesound.heldlines now collected with pipeline/sound/lib/heldnight.mjs, decode-ms.json and voice Opus files. Filter `seed [23]\b` selected seeds 2 and 3 including the seed 2 negative control. 8 passed, 1 failed, 4 seed 1987 rows filtered out (head loss, later lines, tail cuts and loader checks). No whole-hand determinism run, full night 1987 or shop.rocketrelease. Bounded fixtures can use 1987.
- Total start 2: 250 passed, 4 failed, 9 filtered, 24 files. [Start 3 raw output](complete-inputs.log): two repeated input-blocked cases failed; two distinct shader tests passed. Do not count repeated failures as additional unique cases.

## Failures and limits

- tests/table.hand-arrives.test.ts:474: the house card left but did not return asleep on the table within 3,600 steps. Expected back > 0, got -1. Same symptom as the B16674 receipt.
- tests/livesound.heldlines.test.ts:169: seed 2, x1, the older two wants produced zero held later lines; the negative control requires more than zero. Its subsequent assertion was not reached. All eight selected positive checks passed. No cause or audible outcome inferred.
- tests/B16270/flow.test.ts:82: pour and blast both read undefined.road before their moving-channel assertions. Two identity guards passed. Start 3 selected only `moves on either side of the handoff`, omitting those two identity guards. The added source WAVs matched tracked blobs 9d305b24af3b8afaf1297f671c85ed7d5bc812e9 and 6a6a73affa277b43ef37345b52419b3c911946b1. The same errors remained. Despite the log filename, those inputs were insufficient: shipped:true in tools/mix.mjs:219–228 skips WAV fallback. Git ls-files -t showed S for both pour.stream and ext.blast under public/audio/mp3/sfx (.mp3) and public/audio/opus/sfx (.ogg). Inconclusive on this checkout, not evidence of broken shipped audio. No further start.
- Unfiltered browser project tests/room.shaders.test.ts, one browser at a time: rough 142 compiled / 71 linked, wall RGB 117,84,60; film 216 / 108, RGB 116,83,59. Both developed a photo; zero shader, console shader and GL errors. This is the stock check only, not a visual approval, headset check, listening test or release gate.

## Execution

Dec 21, 2026, Mountain time. Each start reserved at least 5 GiB free beyond projected growth. Estimates / cutoffs in seconds:

1. Setup 600/1200, +6 GiB, 18 GiB available rounded; 09:07–09:09. Shallow blob-filtered sparse clone, no initial checkout. Detached copies under out/ from git ls-tree and git cat-file blob by ID, approved tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, all 14 configured names and all 15 SHA-256 rows matched. Manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No approved directory checkout. npm ci --ignore-scripts --no-audit --no-fund added 123 packages. Hydrated TS sources and imports, selected public assets and sparse sound inputs.
2. Combined 600/1200, +2 GiB, 17,541,677,056 bytes free; 09:09:37–09:18:06, exit 1. All named paths and exact arguments in the log (each -t expression is one argument).
3. WAV verification and stock shader 360/720, +2 GiB, 17,541,517,312 bytes free; 09:18:14–09:22:01, exit 1. Clean tree before browser work; all 15 detached hashes verified at end. No retries left.

Raw stdout/stderr with command and timestamp markers, stored outside the checkout during testing. SHA-256:

- combined.log: e2233afcc6f5a98aa2f3b569df0ca20c4edd36088a56bde293518f557f351bcd
- complete-inputs.log: d30b42428ea25f5bdd6aa51558b75df399386e47cfdf6188a3e6bba36f6f1fa5
