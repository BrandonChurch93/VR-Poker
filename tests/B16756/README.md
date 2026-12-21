# B16756 · Independent dual-arm merge check

**Not a clean pass.** On c8fb65b5cbd8d41a52350034afdc02fa7865448e (tree 983b64dcc22d7e2b5a65860b61fa6acdfd94b4bc), full TypeScript checking passed, focused tests passed 21/23 and the unmodified room shader suite passed 2/2. Both failures are the same Vince peanut carry assertion on different tiers. The new dual-arm suite itself passed all seven tests.

## Failure boundary

tests/men.lineplay.test.ts:219 expects a.prior?.id to be H2.04 on the first Vince peanut approach at stage 3. Both tiers got undefined. The later lead-in share assertion and remainder of Vince’s withdrawal were not verified. Donnie’s earlier carry completed. See [joined output](join.log).

src/scenes/table/peanut.ts:144–150 takes a prior only if a gesture is active, unfinished and has begun by the next tick. The changed dual-arm branch in src/scenes/men/lineplay.ts:300–315 explicitly excludes peanut acts for that man. The only production diff from 3621e09e0629250c6bf2147fc239e8b9a985725f is lineplay.ts; no parent rebuild or comparison was performed. These findings do not establish whether the failure predates the merge. Neither the assertion nor product was changed.

## Scope and counts

CPU pose evaluations and sample counts below are not browser renders. No instrumentation, baseline module or injected substitute was added. All five focused suites use their own stock fixtures.

| File in tests | Passed | What was exercised |
|---|---:|---|
| B16747/dual.test.ts | 7/7 | Request 120/156: 79/43 paired images, 24 held each, none missing. Built rough and film: 83 input ticks × three CPU drawAt calls per tier, 79 paired comparisons each. Maximum left, right and shared matrix differences 0; peak wrist step 39.300 mm. |
| men.lineplay.test.ts | 6/8 | Two non-draw checks plus three cases per tier. Per tier: relight ticks 866–1330 plus one seek; 13 named acts plus three baselines. Peanut test failed before the Vince sequence finished; no complete render count claimed. |
| men.catches.test.ts | 2/2 | Six routes per tier via stock gameThrow, including two bounces. Each tier logged 122 held samples and 106 full-grip samples. Peak wrist step 54.130 mm. |
| men.gestures.test.ts | 4/4 | Per tier, 19 touch and 18 act routes, 1,824 full-contact samples. Peak logged wrist step 59.629 mm. |
| hands.bet.test.ts | 2/2 | Mouse seed 2, three ante origins then a two-stack bet, engine only. |
| room.shaders.test.ts | 2/2 | One frozen build, two independent browser tiers. Each used two room views plus seven eyes-frame still requests, not nine shader programs. |

The [shader log](shaders.log) reports rough 142 compiled / 71 linked with wall [117,84,60] and film 216 / 108 with wall [116,83,59]. All shader, console shader and GL error counts were zero; six print slots and one developed photo drawn per tier. The inlineDynamicImports warning was a deprecation notice.

## Reproduction and limits

The [setup log](setup.log) records Git blob checks on the clean detached revision, including 12 men's GLBs and all selected tests. Full src, tools, tests, public, config, script and sound directories present (7,722 files). The same detached copy of subtree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 passed the 15-entry manifest (blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0) and 14 configured keys. No approved originals were checked out. Only after the tests and clean status check was the evidence branch created.

```sh
export VRPOKER_REFERENCE_COPY=/home/user/workspace/out/work/B16712
unset B16747_PARENT
node_modules/.bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16747/dual.test.ts tests/men.lineplay.test.ts tests/men.catches.test.ts tests/men.gestures.test.ts tests/hands.bet.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
node_modules/.bin/vitest run tests/room.shaders.test.ts --maxWorkers=1 --no-file-parallelism --reporter=verbose
```

Three starts on December 21, 2026 MT. Setup 09:46:30–09:46:49, estimate/cap 2/4 min. Joined checks 09:46:53–09:49:14, 3/6 min. Shader 09:49:21–09:52:52, 5/10 min. Free space over 11 GB at launch against a 5 GiB reserve plus 2.5/1/2 GiB projected growth. One browser at a time, no retries. Logs use UTC with ANSI styling removed.
