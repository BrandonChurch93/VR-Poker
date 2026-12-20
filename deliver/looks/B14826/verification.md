# B14826 — private rank latch join

52/54 checks passed. Both failures are stock mouse house-card pickups after Tab. Neither is a ranking-card interruption. This is not a green suite.

## Identity

Local detached 52296c6269e4399e2a4c3c7991b70fd5dc9e57b7, tree 10a0eb5e26310d0a01c82b4a15769ffd00c6ee00. See receipt.log for the raw body, parents and object IDs. With first parent d5fe7e2f6a21610dec5d3b4ebc1711878df8294f checked out, used git merge --no-ff --no-commit 4bc10f3d7bf1f3fba724b9d0b443e48c8eb36a0d, then committed the unmodified automatic result. No conflicts. One latch hunk in src/hands/sources/mouse.ts and tests/rank-interrupt/night.test.ts only. The src/hands tree is 34d47cb4e7e3954cfae99a51da94ec157dcc9042.

Before checkout, archived first-parent references/approved to a fresh external out/fresh copy, verified all 15 entries with sha256sum -c MANIFEST.sha256 and all 14 configured PNG names. No reference or config delta in the join; approved originals excluded from the sparse worktree. Set VRPOKER_REFERENCE_COPY to the absolute external copy. At least 12 GiB available before checks. Clean working tree before and after. Proof branch separately based on 802f114e207b3ee382032ad9355de4de2dd112cf; no private ancestry.

## Measurements

Each row is a separate unfiltered command: `node_modules/.bin/vitest run tests/<target> --retry=0 --reporter=verbose --maxWorkers=1`. Wall times include startup; raw stdout, stderr, space and exit are in the corresponding log. No reruns.

| Target | Passed | Wall s |
|---|---:|---:|
| rank-arm | 4/4 | 32.258 |
| rank-interrupt | 14/14 | 54.877 |
| shop-release-intent | 5/5 | 14.540 |
| empty-approach | 2/2 | 17.446 |
| hands.mouse-readhand.test.ts | 4/6 | 36.349 |
| hands.mouse-price.test.ts | 11/11 | 95.963 |
| hands.mouse-drag-ante.test.ts | 3/3 | 16.532 |
| house-card-tap | 5/5 | 53.489 |
| hands.house-card.test.ts | 2/2 | 29.065 |
| room.shaders.test.ts | 2/2 | 292.613 |

The first failure was house Tab+0, then Tab+6: hands.mouse-readhand.test.ts:104, 1.6149376029896476 mm against a 1 mm cap. The no-Tab house and all three rank cases reported 0.00 mm. Separate hands.house-card carry was 0.306 m on each mouse side with 505 fully blended ticks and zero points between faces on either tier.

All 14 rank interruption traces had empty first-fault maps and one $10 ante each. Reported peak arm and drawn reach were 559.999 mm, latch and eye drift 0 mm. Both blur-empty controls intentionally had no pickup. The other 12 returned home. The shader audit compiled/linked 142/71 rough and 216/108 film, with zero shader, console-shader or GL errors. Wall samples were [117,84,60] and [116,83,59]. Both drew the developed print.

## Setup and local package

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run typecheck
npm run build:play
node tools/hostcheck.mjs --strict --skip-build --dist out/work/play/site --record /home/user/workspace/latch14826-out/out/host.json
```

Install 5.532 s; typecheck passed in 8.797 s. Build 26.200 s, 128 files, 143,805,806 bytes. The separate strict hostcheck used the stamped package as-is, hence no rebuild within hostcheck. It passed 14/14 in 17.251 s. The build stamp records empty changes. No deployment or live check.
