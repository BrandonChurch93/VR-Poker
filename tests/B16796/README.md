# B16796 · Joined audio scheduling and WebGL2

MEASURED on 0fccac00ec4e171909edb92ce905c5602b2c88be, tree 3c89f091ad92a2ce77190264fac83abe0aebaeb5. HEAD, index tree and empty porcelain including all untracked files checked before and after each validation. Logs collected outside the worktree; only this evidence was added afterward.

## Starts · 2026-12-21 UTC

1. 17:22:46–17:23:50 ENDED, estimate/limit 150/300 s. Depth-one blob-filtered single-branch clone of lead/join-b16789, no checkout until sparse patterns set (ready.log). npm ci --ignore-scripts --no-audit --no-fund. Explicit fetch of validated blob IDs failed (setup.log); normal lazy cat-file --batch-check --buffer resolved the same 16 IDs during setup. Stock prepareReferences verified the detached out/work copy against 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15/15 hashes and 14/14 configured pictures. No masters checked out. Disk reserve above 5 GiB throughout.
2. 17:23:56–17:24:16 ENDED, 100/200 s. Both commands exited 0. All 153 tests in eight files passed, including eight refused-wake cases and 15 fixed-answer cases. The stop, replacement, silent replacement and expiry paths disconnected the stale source at 2.0667 s before 2.3 s. Two fixed replies started at ticks 224 and 295 with offset zero and no wait. These are simulated scheduling checks, not native audio or headset measurements. No heldlines rerun.
3. 17:24:21–17:27:59 ENDED, 300/600 s. Unmodified room test blob 2fb2084325d3d290102f5b715d45ab35b1020eef, original browser launcher and 180/360 s tier limits. Exit 0, 2/2 passed. Rough compiled/linked 142/71 and film 216/108, wall RGB [117,84,60] and [116,83,59]. Both showed six slots, a developed photo drawn once, zero shader, console shader and GL errors. The build emitted a deprecation warning.

## Commands

```bash
node --max-old-space-size=4096 node_modules/typescript/bin/tsc --noEmit
node_modules/.bin/vitest run tests/B16784/wake.test.ts tests/B16788/lead.test.ts tests/B16782/chain.test.ts tests/livesound.{loader,player,return,pageshut,visibility}.test.ts --maxWorkers=2 --reporter=verbose --no-color
node_modules/.bin/vitest run tests/room.shaders.test.ts --reporter=verbose --no-color
```

## Sanitized logs · SHA-256

Local root and remote URL replaced; terminal color escapes and trailing spaces removed.

```
63ff111ae05e3f94e80f10660a805a4aac0b316a760065d96844f0da1116123a  deps.log
c731630357b223e0b035d8e78493711decb750dd6e15d0684fd124a7f4de17d9  focused.log
069796294a62aab268bb04aa58492de330b9692982ec2578092d28c4c882c488  objects.log
4c6c2eeff1c63cb0629530f98640ba230bceac22a30fd20b7dc4fd469a9dba13  ready.log
1b818966ca96cbbe5ba17898aa99f64836bd7bc71ef0e770eb69a761cae12745  room.log
45e12d810e73bbf0ca69a45104ca2fb3429f25c601c63722ffbb7ba6370b9416  setup.log
```
