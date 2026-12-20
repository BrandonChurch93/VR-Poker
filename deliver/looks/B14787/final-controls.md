# Final control pass — B14787

Runtime d717e8e3bafaf75a3ee1612d5c8441c3a76034f2; fb64d9ea05246f668007d71059c1c424f8373951 adds only a separate Vince red test. Baseline 75051c3d4 has the unmodified 802f114e2 runtime. all-controls.json records each baseline/final pair directly from replay.mjs. Both tiers, ordinary poses, stamped records (including calculated landings), game views and happenings matched byte for byte. No right-reserve payment in these extra controls. The right-reserve case is seed 3 in the main record, not included in the counts below.

| Seed | End tick | Stamp records | Ordinary stack draws |
|---|---:|---:|---:|
| 2 | 71057 | 377 | 5496 |
| 9 | 144248 | 887 | 11736 |
| 93 | 112223 | 622 | 8600 |
| 1987 | 121132 | 791 | 10472 |

Final rerun: ./node_modules/.bin/vitest run --maxWorkers=1 tests/men.reach.test.ts — 10/10, 632.05 seconds. Rough and film three whole nights (2, 1987, 3) each: 0/268 Donnie and 0/205 Vince first free steps longer than the last held step. Maximum free 58.0 mm each, maximum stack stride 59.1/59.2 mm respectively. hand.whole seeds 2/5/9 also passed. Historical failures recorded in README.md remain red.

Static inspection: all 18 PUSH_STEPS entries are nonempty; track construction selects only these names. sharesAt and lateTable already read the first pair. All nine applicable Donnie clips are single grabs lasting 6 or 7 strides: denominators 5/6 and 3/4. Horizontal radius squared has lower bound (target.x − pot.x)² − 0.094². Run check-clips.mjs with node --import tsx from the red checkout 75051c3d4. The original pure giver was evaluated at the rail centre, a 3 mm scatter ring and 45 mm classification boundary, 36 headings per ring and heights 0.755 through 0.995 m every 6 mm. 26,937 samples per tier. Minimum release X 365.258 / 365.267 mm rough / film, minimum radicand 0.1246839968 / 0.1246904151 m², minimum pre-shove Z travel 16.247 / 16.441 mm. This is sampled coverage, not a proof about future tracks or unbounded source heights.
