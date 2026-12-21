# B15525 | Phase 6 reaction ledger

No-run audit of [AK ba3be6752](https://github.com/BrandonChurch93/VR-Poker/commit/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c), tree cf439d71ff3891e9ac6a25752f97acf1ea34933f, 20 December MT. Historical simulations support **335 of 336 distinct paid activation or first-contact keys through settlement**. This is not 335 projectile impacts, complete reactions, independent actor trials or AK passes. The [Phase 6 gate](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/kit/08-BUILD-ORDER.md#L114-L122) remains open.

## What counts

[cells.tsv](cells.tsv) has 18 items × 3 men × 7 requested stages = 378 unique rows. Deduplicate by distinct_key: 315 aimed + 21 room. Stage is the game state immediately before use or first hit, not release, dispatch, speech or the dealer's ongoing body movement. A dash means no value asserted. Settlement means a recorded hand end; only 195 distinct credited keys also carry an explicit next-turn tick in the selected base or Q timing replacement. No missing tick is a failure by itself.

| Historical tier | Distinct keys | With next-turn tick | Scope |
|---|---:|---:|---|
| Projectile | 125/126 | 20 | Dice, peanuts, ball, darts, one loose quarter, one unlit cracker. Includes two Sal ball head classifications with added allowance, not strict surface proof. |
| Spill proximity | 63/63 | 63 | Whiskey, glass and beer. Contact inferred by proximity, not a measured jet hitting a face. Forty long tips. |
| Cut | 21/21 | 21 | Changed hair; initial grip distances not anatomical reach. |
| Other activation | 105/105 | 84 | Flame, flash, spray, horn, tonic. Tonic on the two neighbours was uncut hair, not regrowth. |
| Shared room | 21/21 | 7 | Play, strike, launch. Each use appears under all three actors; no individual motion inferred. |

The nominal C matrix has 180 long and 126 short aimed scripted uses, nine aimed foam contact keys and 21 shared scripted keys. The original five stream runs rotate first target only for deal. The two later hits during card travel are before_draw; [B15036](https://github.com/BrandonChurch93/VR-Poker/blob/c9892f2261fab3c284aef60e90e5b028d972ecde/deliver/looks/B15036/README.md) separately rotated first target for showdown and pot. These four additions are not inserted into the C waits. Among the aimed C rows 224 say started, 91 no moment. Only 72 of the 180 long rows log a matching gesture cue. In the older paid answer column 146 aimed rows have an action record, 105 have a dash. Do not cross-credit these populations. [Joined receipts](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/tests/shop.joined-comeback.test.ts#L172-L188) permit preemption.

## Priority: a catch can spend a dart without a hand

The strongest recorded gameplay mismatch is Vince, not Sal's one-tick miss. In the [final Q observations](https://github.com/BrandonChurch93/VR-Poker/blob/294e0745932ccb4dee0f66d05e5ddc476fc3c9ae/tests/B15257/README.md), Vince was hit at 1650 in deal. The shop held the dart from 1651 until throw tick 1675, yet the closest sampled wrist was 565 mm from the impact. G3.05 began at 1696. The [offline bound](https://github.com/BrandonChurch93/VR-Poker/blob/b386a7ac4a2c70c9e66a333e24aed2b0d3203f17/pipeline/b15277/README.md) requires more than 381.6 mm of wrist travel against at most 360 mm in the six held steps. The historical hit counts; a palm catch does not. No timing retry, invented anticipatory reach, substitute bounce or relaxed motion limit.

The AK [admission check](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/shop/system.ts#L403-L412) returns true for non-Sal men. [The deal guard](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/shop/system.ts#L1054-L1068) is Sal-only. [Removal by the table](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/shop/stuck.ts#L333-L384) starts Vince’s hold and later board throw without checking a body receipt. A [right-hand target exists](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/scenes/men/lineplay.ts#L119-L136), but [pose admission](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/scenes/men/lineplay.ts#L263-L283) and [hand availability](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/scenes/men/gesture.ts#L44-L52) are stricter. Q and AK have identical gesture.ts, lineplay.ts and tests/men.catches.test.ts blobs, not identical system.ts or stuck.ts. This is a source risk, not a live AK diagnosis.

For a separate decision, not authorized here: study one non-deal Vince wager with the right hand occupied throughout the hold versus a free-hand control. Trace actual hand occupancy, dart identity, removal, sound, hold, board attribution, uninterrupted wager, response and settlement. A forced table report would be a subsystem check only. Do not change acceptance based on this audit or count a fallback as a catch.

## Coverage holes, not new failures

- Sal × darts × deal is uncredited. The three F deal releases first hit in before_draw. Q added Donnie and Vince at 1650; Sal was airborne at 1650 and hit at 1651 in before_draw. His later catch and settlement do not repair stage coverage. All starts spent. [B15285](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/tests/B15285/lock.test.ts#L1-L36) supplies table output rather than a player flight.
- [Donnie after_draw](https://github.com/BrandonChurch93/VR-Poker/blob/82bb476ccf07f06cf378620da1d829342716c251/deliver/looks/B15120/README.md) had a paid cut at 3629 and no measured gesture, despite words and settlement. Five other misses recovered. [B15214](https://github.com/BrandonChurch93/VR-Poker/blob/52500f00e/deliver/looks/B15214/README.md) is a synthetic 120-tick opening only. Paid case held; no repeat.
- AK's [overflow guard](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/src/shop/hears.ts#L1561-L1581) excludes glass-intercepted flow, but remaining spills still use held position. [B15491](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/tests/B15491/overflow.test.ts#L164-L178) is a focused negative/positive control, not validation of all 63 paid spill destinations.
- Keep [§6 and §7](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/kit/13-SHOP.md#L87-L118) separate: hands on men, immediate flinch, repeated temper and cooling, protected-object loss of reach to look and return, unseen cleanup and playable hand. A recovery clock started at pickup is not a loss-of-reach clock. Grip, judged views, stills and clips are separate.

## Measured waits from archived logs

[waits.tsv](waits.tsv) contains 623 dispatch records from 129 C scenarios at 60 Hz, all given one tick later. Of these, 525 started a first line and 98 had no moment. Each wait is first start minus dispatch. The overlap list includes intervals underway and starting ahead, not a claim that each blocked the answer. [The logging rule](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/tests/shop-replies/waits.ts#L30-L68) preserves causal event and tick.

| Run | Event | First line | Wait |
|---|---|---|---:|
| joined/clippers/after_draw | use.clippers.hair.vince at 3923 | G5.06 at 5403 | 1480 ticks, 24.67 s |
| short/bottle_rocket/showdown | use.bottle_rocket.spent at 4312 | G4.20 at 5585 | 1273 ticks, 21.22 s |
| stream/showdown/Vince | use.extinguisher.blast.sal at 4578 | G4.22 at 5849 | 1271 ticks, 21.18 s |

For the longest wait, G5.07 was underway, then A5.33, G5.03, A6.27, A3.10, cue G5.r01, B1.13, G5.04, A6.73, A6.29 and A7.01. Preserve queued answers. No inference about playback, all paid trajectories or permission to drop late speech.

[events.tsv](events.tsv) joins the [AK catalog](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/script/shop_events.json) to these two logs only. Of 125 names, 27 have no moment. The matrix logs contain 64 names: 19/21 buy, 36/54 use, 9/44 hands and 0/6 temper. The other 61 are not necessarily missing from other tests. In all seven recorded G3.04 first starts, G3.01 started earlier in that run. No G/H first-line ID repeated within one run. This cannot certify full-night transcripts or the [addendum](https://github.com/BrandonChurch93/VR-Poker/blob/ba3be675201f7ba9cd3cd32427ebede5fd1aac0c/kit/addenda/001-shop-lines.md#L159-L170).

## Reconciliation

The [nominal table](https://github.com/BrandonChurch93/VR-Poker/blob/3cdf724f852633cf9e170d3fcb55b2529de742dc/deliver/looks/B15029/coverage.tsv) supplies every actor/stage or room key. All 378 [B15075](https://github.com/BrandonChurch93/VR-Poker/blob/33520076e47c686a5c482f39b772637fae0631ae/deliver/looks/B15075/matrix.tsv) base rows match the corresponding historical fields in [B15308](https://github.com/BrandonChurch93/VR-Poker/blob/0b04b6020c61cf733b8485ad1d92cb7a428305dc/deliver/looks/B15308/coverage.tsv). Row pointers count the header as line 1. Old fields are not overwritten by replacements. Paid base identifies the credited use or latest timing attempt, not the source of all actor observations. F contributes 291 aimed plus 21 room; J adds 21 unlit singles; Q adds two deal hits. [Receipt key](https://github.com/BrandonChurch93/VR-Poker/blob/33520076e47c686a5c482f39b772637fae0631ae/deliver/looks/B15075/README.md).

The [joined log](https://github.com/BrandonChurch93/VR-Poker/blob/3cdf724f852633cf9e170d3fcb55b2529de742dc/deliver/looks/B15029/joined.log) and [matrix log](https://github.com/BrandonChurch93/VR-Poker/blob/3cdf724f852633cf9e170d3fcb55b2529de742dc/deliver/looks/B15029/matrix.log) match blobs 650d46cd017d3e2add9ddef6ebe54e160cfb5569 and 39a3578e7a8b9767b6f87ad566a7e5dadf1ec68a. The C and AK blobs for joined-comeback, others, boundaries and waits are identical. Runtime equivalence was not tested. No product, test, appearance, dialogue or pin changes.
