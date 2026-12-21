# B16264 — independent B16262 join checks

All seven requested regression files passed, 47/47 cases. TypeScript and both stock inventory comparisons passed on the unmodified join. This was not a full suite or a radio wake check.

## Pin and limits

- lead/join-b16262 bb8d190d1fb9e75cdea02b4c8dfb7ad86001c1fd
- Tree 1904ed23c3fde09c46b6f860d1833220b23519f3
- Sole parent d74a3f10bc02ed780de90fa1eb8cd9e8fa3f7580

One sparse switch, existing dependencies, same package, lock and reference tree objects. The existing external reference copy passed all 15 checksum comparisons immediately before setup and each command, followed by a free-space check. Each of the three groups ran under its own process timeout. No retries. Worktree clean before and after the checks. Only evidence was then added.

| Dec 21 2026 UTC | Group | Elapsed | Estimate / hard stop | Free bytes immediately before |
|---|---|---:|---:|---:|
| 11:12:47 | Setup | 1.707 s | 60 / 120 s | 17,310,908,416 |
| 11:12:51 | Typecheck, game, shop/music | 15.218 s | 50 / 100 s | 17,310,371,840; 17,310,367,744; 17,310,367,744 |
| 11:13:08 | Serial Vitest | 92.166 s | 210 / 420 s | 17,310,367,744 |

## Commands

    npm run typecheck
    npm run sound:played -- --check
    npm run sound:played -- --shop-music --check
    node_modules/.bin/vitest run --no-file-parallelism --maxWorkers=1 --reporter=verbose tests/{B16251/fold-price,B16251/fold-guards,B16253/tape,B16254/slide,B16242/refund,B16242/cut,B16247/slide}.test.ts

Both inventories matched the generators and their own setup SHA256 values without a rewrite. Game: 89/89 played. Shop/music: 49 rows, 48 played; tape.load remains classified PLAYED BY THE CODE, NO FILE (PLAYED-SHOP-MUSIC.md:31). Passing the inventory comparison does not claim that asset exists.

## Regression observations

- B16251 fold-price 2 and fold-guards 22: home versus settled-short serve/delivery 10693/10921 and 10993/11221 by simulation input ticks. Both terminal totals 800, returned 0. The positive guard and 21 negative guards passed.
- B16253 tape 6: music, hiss, deferred starts, pre-roll and identity controls.
- B16254 slide 3: 80 model-centre comparisons, zero position errors including the tail and zero misses across the 69 audible moving windows. The unchanged shipped clip measured 1.18 s.
- B16242 refund 3 and cut 1: handling coincided with the visible hold, not the empty grab. Cutting before contact remained silent.
- B16247 slide 10: live paid delivery and nine exclusion/termination cases.

The setup log records the test and inventory digests. Its author metadata line is omitted; the checks and serial logs are unchanged. All timings are wall clock, not simulation ticks.
