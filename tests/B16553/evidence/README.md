# B16553 — wet glass impact, seed 1987

Base `3b257458e3fafa1b0c8d85255aaf470ec4b51d70` → red `6518637f04efd2983a1434d79407c2d35c53ca11` → green `df273d87f2dba0e45af5d386f001f26a59ed7003`. The probe was unchanged (SHA256 `9bf051d8a066c957ed3ad3cc842e7df41b31446d666976b7d5ad6f0055905c4b`). Only src/sound/shop.ts changed after red.

The table logged Sal at tick 316 and Donnie at 467. [Red](red.log) shows take indices 0,0 in both live and capture. [Green](green-group.log) shows 1,0 in both, the same two coordinates, unity gain, and no other differences in the printed rows. These are event checks, not a listening judgment.

The two-take drink uses the physical hook's identity, not just its source or name. The first selection uses the night seed and tick without a stream draw; subsequent selections use the most recent play in the sound log. Controls cover 32 seeds, restored events, dry and unplaced hooks, slow or paused mouse releases, and hand-sound selection. No change to the sound reports, game tests, manifest or assets.

## Three groups on 2026-12-21 UTC

Reserve 5 GiB plus growth shown. The detached reference copy checked 15/15 before and after. No prior run specific to wet take selection was identified; B15898 explicitly excluded these hooks.

| Group | Estimate / cap | Growth budget | UTC | Free bytes before → after |
| --- | --- | --- | --- | --- |
| Setup | 120 / 240 s | 2 GiB | 15:10:56–15:11:22 | 15050764288 → 14185803776 |
| Red | 120 / 240 s | 1 GiB | 15:11:46–15:11:56 | 14185795584 → 14185791488 |
| Green + typecheck | 240 / 480 s | 1 GiB | 15:12:28–15:13:23 | 14185713664 → 14185668608 |

Setup used one no-checkout clone, sparse paths and an independent dependency copy after lockfile comparison. The initial comparison found the checkout not materialized; read-tree populated that same clone within the original setup deadline. No installation or second checkout.

Both runs used `node_modules/.bin/vitest run --project unit --maxWorkers=1` and `--reporter verbose`. Red ran tests/B16553/wet.test.ts alone (1 failed, 1 passed, exit 1). Green added tests/fast-drink/mouse.test.ts, tests/shop.wetglass.test.ts, tests/B16173/contact.test.ts, tests/sound.drinks.test.ts, tests/livesound.played.test.ts and tests/B16539/touch-sound.test.ts (44 passed). Before `node_modules/.bin/tsc --noEmit` free space was 14185668608 bytes. The green log includes the direct process statuses: Vitest 0 and TypeScript 0. The enclosing timeout status printed 0; the outer polling tool reported 1 despite those results. No retry.

Raw SHA256: red `a73278e9785c2fee45f207c90812f80116da37c2b0e15a30bfc9fdcffe45d75c`; green group `18b9d866fda02f891c3517edc339664a08a9aa4fdb6f5993b265e57da3e388be`.
