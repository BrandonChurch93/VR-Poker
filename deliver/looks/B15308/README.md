# B15308 · Phase 6 coverage, not a gate waiver

Inventory only at U e6b26b725ec65f1f303e1af50750f91687817a7a. No game, assets, rules, tests or prior receipts changed. No game executions. 15 manifest rows checked on separate copies in out/ (14 configured pictures plus contact sheet). Sources below are private repository revisions and paths. Evidence is historical unless stated otherwise.

## What the rows mean

MEASURED by reading the tables: coverage.tsv contains 378 distinct item/NPC/stage keys, 18 × 3 × 7. Stage means ante, deal, before_draw, draw, after_draw, showdown, pot. Use the pre-input game stage of the activation or first hit; release, dispatch, physical card travel and reply need not coincide. A dash is unknown, never a pass. No third-party service, render, human reach or headset result is inferred.

- 15 aimed things: **314/315** distinct paid simulated uses or hits with settlement across F/J plus Q. Only Sal × darts × deal missing. This is not 314 complete performances or 314 integrated U runs.
- Boombox, flare and bottle rocket are room events. The 63 actor-indexed rows share just **21** paid uses. Three reactions to one flare do not make three strikes. Combined unique uses: 335/336. Keep the original three missed F dart timings even where Q supplements them.
- Base evidence: 33520076e47c686a5c482f39b772637fae0631ae deliver/looks/B15075/matrix.tsv (blob d7c1b460075bab32a872e64859ba7accf3f49013) and its README. Columns fixture_* are C only; history_* are the unaltered earlier observation fields, not necessarily the requested stage. coverage folds in extra_receipt, never overwrites old failures. extra_observation records separate successes or limits. Rows with a non-dash history_next_turn include old out-of-stage observations; for darts read the extra column.
- The historical paid answer column has 146 aimed action records, 105 dashes, plus lines, codes or failed gestures. A posture start is not completion; a receipt is weaker still. No extrapolation from other actors, scripted contacts or off-line poses. No judgment of visual quality.

## Why the script matrix is not enough

kit/08-BUILD-ORDER.md:114–122 requires buy/use, built acts, recovery, grip checks and judged views. kit/13-SHOP.md:21–25,35–42,44–85,108–118 adds safe money and hand, distinct tool behavior, immediate flinch for hits, return and cleanup. One representative use through end does not close all those conditions.

C 0400f69, B15029 3cdf724 joined.log and matrix.log, B15036 c9892f2 per the B15075 index: 180 joined and 126 short target rows supply the action; only nine stream rows use aimed foam. Those 315 rows name 224 started replies and 91 no-moment cases. 72 joined cue starts are not transferable to the paid trajectories.

- tests/shop.joined-comeback.test.ts:18–38,170–183,211–216: four longer stages, real game continuation with supplied uses. tests/shop-reaction-matrix/others.test.ts:26–48,78–90,179–194 supplies named uses in three shorter stages. Neither makes every endpoint a body motion. src/scenes/men/physicals.ts:57–61 checks seen or previously seen cue.
- tests/shop-reaction-matrix/boundaries.test.ts:125–171,199–204: fingers on the extinguisher; later contacts while cards travel can already be before_draw. tests/shop.section7-joined.test.ts:188–189,293–362 includes displacement and return; a clock started at pickup is not proof from loss of reach.
- Live input distinction: src/shop/hears.ts:73–79,259,417–434,1476–1491,1544–1565 reads loose throw identity, actual trigger, tool-specific range and spill destination. src/shop/system.ts:810–825,854–860 dispatches and carries the cause into the game. A shot or spill supplied by name skips its aim. A pose in src/scenes/men/lineplay.ts still needs a booking and enough free time in gesture.ts.

## Paid receipts by item

F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0 except J 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de single cracker. Numeric history_key 54 means B15054, room101 means B15101, etc. Original proof index: B15075 README, Receipt key, deliver/looks/B15xxx at the listed commit.

| Item | Actual route and receipt | Still separate |
|---|---|---|
| lighter | 90 6666a10 paid flame; five palms recovered below | Lean not palm. Donnie has no targeted line. |
| whiskey_bottle | 86 a298224 spills, 14 actor starts | 12 long tips, Vince onset unknown. |
| glass | 87 402e84e spills, lines | 14 long tips, Donnie code not movement. |
| beer | 67 08e35a3 spills | 14 long tips, not a jet. B15184 wrap is not a new use. |
| dice | 62 6381ea8 and 65 aa5da18 airborne hits | Immediate recoil separate from delayed start. |
| peanuts | 66 20818bc extraction and hits | 731 mm fixed-shoulder pickup. |
| darts | 109 dda5db7 21 releases, 18 distinct hits plus two Q below | No Sal deal hit or Vince palm proof. |
| ball | 70 3978fcd 13 catches, six body, two head | Sal deal and before_draw inside only with 30 mm extra. Keep subtype reds. |
| quarters | 82 f09d3ec crack and loose coin hits | Not intact roll, gathering or return from floor. |
| camera | 54 74b2d6a flash and print; B15060 e20784e separate paired deal-motion/wager poses | No all-stage completion or developed-pixel claim. |
| boombox | room88 0911043 floor play and duck | Not all stop, eject or playback paths. |
| hairspray | 61 79ff652 direct wet/dry | Ignition and soot separate; led combination tests/shop.hands-combinations.test.ts:398–444. |
| flare | room101 f4fbb14 strikes and line starts | Not all burnout or extinguishing paths. |
| firecrackers | 110 3bf344a J unlit pulled single | Not lit string or intact pack. Preserve B14861 and B14998 reds. |
| bottle_rocket | room107 3b80ed5 two-hand launches | Not every mount or object restoration. |
| extinguisher | 64 df2b6d3 pin, blast, frost, thaw | Cigar/soot and all extinguishing interactions not implied. |
| clippers | 108 71f08f409 paid cut and changed rough vertices | Long pickup, 15 initial starts, five later recoveries. |
| tonic | 81 7d2e8ae69 seven Sal growth actions, 14 uncut side replies including five gestures | G5.16/17 have no explicit scripted arm direction. Not regrowth. |

## Changed-path evidence and decisions

- Q 7594175b506ef163df656bebf353d59ac9411f7e. B15257 294e07459 tests/B15257/README.md final: Donnie and Vince hit at 1650, Sal at 1651 before_draw. All three attempts spent. Vince’s measured nearest wrist was 565 mm from the impact; no visible catch credit. tests/B15285/lock.test.ts is a table-output fixture only. Never repeat the flight, alter a clock or substitute a bounce for that catch.
- B15222 52ca11b31 pipeline/b15222/README.md: five measured palm returns on Q after B15090 and B15217. Spent. B15245 ffe3e1a62 tests/B15245/README.md: Donnie pot controller snap and gesture start through developed print and playable hand two. No full-pose inference.
- B15120 82bb476cc deliver/looks/B15120/README.md: recovered five paid clipper gestures. Donnie after_draw at 3629 still missed (871 > 768). B15214 52500f00e synthetic 120-tick window, not paid evidence. Its windows are exhausted. The original tests/B15120/earned.test.ts:241–262 paid path is **held**, not authorized for another run.
- B15304 8abf5bedf335eb84d22b8dabf8857cf5389141d8 tested the separate first-shuffle head lift with a scripted ante. No transfer to the seven paid Sal rows. Spent.
- **Distinct next route B15309:** pay for clippers and tonic by fingertip, cut Vince before payout, apply the opened paid tonic during pot. Measure use.tonic.grow.vince → G5.m10/G5.12 and smoothing hand (lineplay.ts:203–206), not merely restored hair or sound. Keep exact two charges, all four balances, 52 unique cards, settlement and hand-two ownership. B15081 Vince pot is whole hair, G5.17. B14791 7ec8b3961 and B14868 69ff148a8 deliver/looks/B14791 and B14868 README.md are ante repairs (scripted and mouse respectively); do not replay them. No matching paid pot-stage growth trajectory found. Donnie G5.11 two-hand regrowth is a different candidate only, not authorized.

The menu, actual grip geometry, retained fan, all §6 hand contacts, repeated temper, §7 protected-object deadline and unseen cleanup, judged views, sheet and clips are separate checks. This inventory does not reopen failed work or mark Phase 6 complete.
