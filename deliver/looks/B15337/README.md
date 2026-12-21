# B15337 · Sal, one loose quarter while dealing

One paid, airborne body hit in a live simulated hand. On X the shop reaction existed but the immediate recoil was absent. On the product change the same hit moves the head on the first whole puppet step, for four steps, then releases. No new sound, line, poker action, time or gesture booking. Not a rendered image, headset, anatomical reach or suite claim.

## Frozen scope

- Base X 39a6153eb82cbdbd89e0dfbcfd0e8b23f7c702eb. Private agent/quarter-recoil-b15337. External approved copy: 15 manifest hashes and 14 picture names checked. Both rigs used public/assets/men, no alternate head directory.
- Attempt 1: B15082 f09d3ec7f, historical F before_draw Sal row, later.log:24. That experiment established hit and delayed answer, not the immediate pose.
- Attempt 2: 2a96927e7135f30664fe4ba6ea4a566b84a39203 only adds tests/B15337. Retains B15082's single Sal before_draw input and settlement controls and uses B15079 proxy measurements from agent/sal-head-b15095. No existing tests edited. Red 1 failure, only immediate motion, 0 degrees on both tiers throughout. All earlier guards and controls passed.
- Attempt 3: 6ff2a7b9f37f02b0319378663342b69f6cb1b659 changes only src/scenes/sal/built/recoil.ts (blob 1dbc40f9bfee8ae9af73b70aab42c92f8a439b42). Green 1/1. Both runs tests/B15337 tree 39b58320451099473f18794b2d3b15416c6d4254. No attempts left.

## Observations

night.later 1060 byHands, autoplay off. Buy by named shop press, not menu touch. Normal poker shortcuts. Pinch and wrist trajectory, no forced hold, collision, use, actor or outcome. $10 charged once at 344, bought.1 served by 876, actual rail strike 1233, nine coins made 1234. The right hand held only made.1.5 for 77 ticks. Released 1790, 14 free samples, hit Sal at 1804 at 4.45858 m/s. Actor action deal since 1580; game stage before_draw, not the one-tick deal stage. Temper 0 to 1; lastHitOn Sal, lastHitTick and startledAt 1804. One use.quarters.hit.sal, game tick 1805. One later answer at 1960.

| Tick | Red turn, degrees | Green turn, degrees |
| --- | ---: | ---: |
| 1808 | 0 | 2.99789 |
| 1812 | 0 | 4.16366 |
| 1816 | 0 | 2.29007 |
| 1820 | 0 | 0.74949 |
| 1824 | 0 | 0 |

Rough and film head bone and contact pose agree on these deltas. Each reading compares the real frame against a read-only copy without the impact stamp and quarter cue. Chest and both hold matrices, eyes, shapes and breath matched in all 21 samples per tier. Peak movement disagreement: center 0.00035 mm, mouth 0.0002 mm, cigar 0.10982 mm. Negative observations include no receipt, other subtype, stale hit, late event, action begun after hit, held or cancelled coin, wrong owner of impact and invalid origin. Die and ball checks exercise existing recoil math, not new live flights.

All 5,609 steps check the deck. Matching SHA-256 e45c5210caa46c7c4cc9702d897645d561042be04c4f2fc19ee467a4d0b6477a covers the per-step fields in probe.ts: game happenings, pending and step number, speaking, Sal action and line clocks, cards and cash positions, orientations and holds. Not a whole-world checksum. The B15337 result lines including flight and settlement match byte for byte. $160 to You, push 5468, hand end 5608, You/Sal/Vince/Donnie $310/$160/$160/$160 plus $10 purchase. Physical balances reconciled.

## Execution ledger

Dec 20 MT, estimated 14 minutes / 28 cap overall. Free before each job >16,630,000 KiB. Node 20.20.2. Scoped tsc estimated 25 s, cap 50 each: 98756 initial TS2322 at probe.ts:79 (2.107 s); explicitly typed the invalid stamp list before freezing, passed 1.905 s; product pass 2.105 s. Vitest estimated 40 s / cap 80 each, one worker: 33846 red 20:24:03, exit 1 at 14.418 s; 70483 green 20:24:37, exit 0 at 14.422 s. Logs omit trailing blank lines. No new renders or other runs.

```sh
# With VRPOKER_REFERENCE_COPY pointing to the verified external copy:
timeout 50 node_modules/.bin/tsc --ignoreConfig --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15337/*.ts src/core/facts.d.ts
# Initial prefreeze typecheck also passed the option --noUncheckedIndexedAccess false.
export NO_COLOR=1 FACES_HEAD_DIR="$PWD/public/assets/men" FACES_BODY_DIR="$PWD/public/assets/men"
timeout 80 node_modules/.bin/vitest run tests/B15337/quarter.test.ts --maxWorkers=1 --no-color --reporter=verbose
```
