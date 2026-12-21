# B16996 — ownership trace, 2026-12-21 MT

Base fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3; src e66b90fd7142974b654afbbd64acb76cbe480f78. No product edits. The old co-occurrence is missing, not the player's change event or Sal's standing break.

## What failed

The supplied before.txt is B16889 on 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523, ANSI stripped without final diffs. Both commits use the same table.fancarry.test.ts (blob 2587056c93e95db75431908445715eb778d19c29) and public/audio/manifest.json (c6816c8153126ecab13ea1157950b1a9bbeb37aa), not the same source tree. The original rows 5–6 and 8–10 pass; row 7 alone fails. Zero measured ticks and an undefined interval are not a measured 0 mm offset. In the original test :316–337 breakOn is filled only inside a named glass clearing. The first assertion at :467 requires this interval before testing any geometry.

Its :255–270 history distinguishes the Dec 16 seated case at 22944 from the Dec 18 standing case at 22940 on 644929cbe. The latter used manifest 48219cb8271a9cbd58860769acc8e16d03320886. The pose planner src/scenes/sal/built/plan.ts still has blob 6cb9186d942fa72750a44787eca87211883d6cf9. Several other systems changed; this is not a bisect or a claim about which change moved that sip.

## Why the two controls differ

kit/02-SUBJECT.md:78 and src/game/game.ts:1250–1269 require change when the player needs loose stacks, not a sip at the same time. src/scenes/table/index.ts:440–454 calls money.ts:353; src/scenes/sal/puppet/system.ts:915–938 asks built/rollbreak.ts:474–514 for the standing take of a roll beyond seated reach. The action and fineAskOf(args).kind === "roll" distinguish this standing take from the things' seated plan (rollBreakIn :717–750). Independently built/headdrawn.ts:505–512 calls planAt. built/plan.ts:451–493 walks a cut sip from homing or recent actions; :635–644 names a clearing on the ease or a qualifying carrying step. It is not implied by the roll action. Measure the whole clear interval, not just a no-carry suffix of a carried one.

- Seed 5: hand 4 roll_broken at game tick 22894 (published world 22895), zero rolls left and five loose stacks. Ante → idle since 22788 → standing break 22896 up to but not including 23296 → shuffle. Last sip before it starts at 20080; its clearing ends at 20187. Next sip starts at 28436. None of the four named clear intervals through 30000 overlaps a standing break. The cut-sip fan window 13944–14011 remains (31 fan ticks).
- Seed 26: hand 3 roll_broken at 17493 during sip from 17364. Standing break 17496 to 17896; named 17568–17635 inclusive. The rough built hold check independently observed 68 standing ticks, no seated plan, four carried ticks, 15.581 mm maximum upward discrepancy and 18.181 mm maximum Euclidean discrepancy.

## Independent starts

1. Setup 120/240 s estimate/cap. Verified the detached 15 hashes. A local Git size query induced an automatic repack that was stopped; the unindexed temporary pack was left alone. Isolated the exact selected blobs with local objects in RAM, no additional Git fetch or maintenance.
2. Diagnostic estimate/cap 900/1800 s. Import failed before tests (trace.log); supplied the missing tracked sound/sounds.json and companion dependency files.
3. Bounded diagnostic including real built draw, 1200/2400 s. scan.test.ts.txt is the source as run, kept outside test discovery. It uses readTheList and the production night.first capture autoplay. Controls run to 30000 or game over. Other seeds run until 100 ticks after the detected break ends, game over or 30000. No media rendered. Logs use [world tick, action/since/standing/clear/carry, until, variant, pose, step, previous action, since] or the game event and action. The diagnostic is not the full stock file.

## Outcome: unresolved positive

discovery.log is the complete third start (2233.23 s, exit 1). The time guard stopped the scan after 159 seeds: 5, 26, 61 through 217. Of those, 58 had a break action. Across 411 named intervals only seeds 26, 63, 75, 170 and 178 had any standing overlap. Each had 68 standing ticks and four carrying ticks. The diagnostic fails its final assertion: no complete standing interval with at least 40 ticks, no seated ticks and zero carry was found. This does not establish impossibility in other nights. The independently drawn 26 check passed before this assertion; no other seed was drawn in this diagnostic.

No migration is justified. Do not drop seed 5, select only the non-carry tail of a carried interval, substitute the existing synthetic seated fixture, or force the game to cut a sip. The stock test is unchanged. No game delta to merge.

Command (RAM checkout, detached reference copy supplied externally, diagnostic named scan.test.ts at launch):

```sh
B16996_SCAN=1 timeout 2400 node node_modules/vitest/vitest.mjs run --project unit tests/B16996/scan.test.ts --maxWorkers=1 --no-color --disableConsoleIntercept
```
