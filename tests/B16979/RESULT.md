# B16979: Sal, whole-step ownership

Tested 42308248323f302aa3bfd073f0a91f1239b25737 directly on fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3. Test-only, with no production changes or historical timing-limit changes. This run did not include the later B16987/B16994 wrist work. B16970 is a separate baseline comparison, not a dependency.

One unrendered traversal per stock seed, advancing the engine one tick at a time with all normal physics, real table state, list lengths, joined rough body and smooth face. The three traversals were shared by all 27 assertions. No replay, injected game decisions or alternate seeds.

| Seed | Ticks | Off-step | Deals picked and finished | Stationary card pairs | Lifted pairs | Maximum drift, mm | World/drawn money opportunities | Moving world/drawn |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 71,057 | 53,293 | 12 | 2,640 | 17,520 | 0.000108108 | 1,025 / 1,023 | 0 / 0 |
| 1987 | 121,132 | 90,849 | 23 | 4,880 | 32,280 | 0.000108151 | 2,147 / 2,048 | 44 / 32 |
| 3 | 101,285 | 75,964 | 18 | 3,680 | 24,400 | 0.000108061 | 1,650 / 1,650 | 24 / 24 |

The table tags cards before pickup. Before the first lift the cards must stay at the pick; every off-step and every lifted pair, including the pair into lift and through each release, keeps the 0.01 mm drift and table step bounds. No missing or late-joining cards. The maximum measured carry step was below 48.263 mm. Neither hand had any unclassified off-step motion over 0.01 mm.

The registered right key plan was present once, on seed 3. Reach since 100608, touch 100617, grab with cue 100618, release 100632, home 100668. All 16 inclusive contact draws used the table's ride and stayed within 29.585 mm of the ring (30 mm bar). Forty-five off-step key ticks included two with simultaneous money motion. The active key elbow peaked at 70.369 mm; this is not the hand step, which peaked at 43.075 mm. No isolated elbow motion. The free hand gets only the bounded entry transition. The 5 mm money and 2 mm stack penetration bars remain, with positive moving controls on 1987 and 3 and explicit stationary controls on 2.

## Evidence

- Setup, then a targeted seed 3 probe (3 min estimate / 6 cap) with strict TS. The real observations passed. The first negative probe asserted because one deliberate card slip filled the error list before the missing key tick. Its output is retained in negative-first.log. The corrected standalone probe was not repeated.
- Final scoped TS and changed-file Vitest (12 min estimate / 24 cap): TS exit 0, 27/27 passed, 630.73 seconds. See whole.log, terminal color removed. Three independent negative readers on the same real draws caught the injected 1.732 mm drift at 4265, skipped touch at 100618 and detached grip at 100617. The controls alter observations only.

    node_modules/.bin/tsc -p tests/B16979/tsconfig.json --noEmit
    node_modules/.bin/vitest run tests/scene.sal.body-wholestep.test.ts
