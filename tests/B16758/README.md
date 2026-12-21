# B16758 · No H2.04 was in progress

The [original assertion](../men.lineplay.test.ts#L219) expects a previous hand gesture on the third peanut. In the [bounded trace](B16758-j2.log) H2.04 was never raised, selected, started or cut. The game chose the second peanut response instead. The absence of a prior was already determined before the table took the third peanut. No production, original test, clock, seed, line, or configuration change.

## Three accepted impacts

[prior.test.ts](prior.test.ts) starts night.later seed 1987 with the sound list and uses the original release recipe: supply the right-hand closure, release velocity aimed from the player's head at Vince's current drawn head and hand receipt. No injected contact, shop order, script selection or pose in this trace. Ordinary table physics and engine systems run until the first completed reply image, not the rest of the night. No GLB seating, reach registration, draw tier, other man's run or browser; the existing two-tier failure remains a separate result.

| Release | Actual hit | What followed |
|---:|---:|---|
| 300 | 316 | peanut.0. The ante keeps Vince busy. The first glance C6.07 starts at 324. |
| 416 | 434 | peanut.1. Temper 2, ownWarning = hands.peanut.vince at 434. Only hands.peanut.vince → C6.m03 raised. C6.09 enters the queue and its physical glance starts on image 436. |
| 532 | 549 | peanut.2. The shop asks the table at 549. On image 550, Vince is idle, free, with no gesture. The table consumes the request on tick 550. Image 551 has the same id and no prior. Independently consuming the saved image-550 world with stepPeanutReplies gives an identical act. |

[Temper rule 6](../../kit/addenda/001-shop-lines.md#L140) adds the generic warning only when the act has no line this time. [The shop](../../src/shop/temper.ts#L265-L329) counts the first three accepted peanut occurrences separately. [C6.m03](../../script/moments.json#L5778-L5834) offers C6.07, C6.09 and C6.10 in that order. The second is not a repeat of a spent first line. No temper.vince.2 event exists for [H2.04](../../src/scenes/men/contactbeats.ts#L26) to respond to.

The physical and spoken clocks differ. [The eyes-only glance](../../src/scenes/men/gesture.ts#L23-L26) takes 6 + 9 + 6 puppet steps at four ticks each. Its 436 start gives a natural end at image 520, observed 29 ticks before the third hit. Meanwhile C6.07 is the current spoken row (start 436, scheduled end 591); C6.09 is queued, not yet spoken. Image 551 has C6.09 and C6.10 queued. A queued line is not an active arm. The [table](../../src/scenes/table/peanut.ts#L124-L152) copies only an existing, started, unfinished gesture. Inventing a hand pose here would violate that condition.

## Independent handoff control

The second test is an isolated boundary, not a second night. Two ShopEngine throw_other actions at 0 and 116 have no own line. The shop raises temper.vince.2 at 116. The test supplies the game event envelope, idle world and subsequent peanut reply order; notePhysical and stepGesture select and advance the real stroke. No gesture id or prior is planted. H2.04 starts at 120, reaches share 1 at step 12 and transfers its original start to the act on image 169. The active gesture is gone by image 181, but its lead-in still has share 1, including after a seek. In the fork with R carrying a glass at the boundary, the interrupted gesture leaves no prior and the same nut is accepted.

## Record

- Setup 09:50:03–06 MT, 65 s estimate / 130 s cutoff, +400 MiB. Base c8fb65b5cbd8d41a52350034afdc02fa7865448e. Detached tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, all 15 hashes verified. Free 8.2 GiB.
- Measurement 09:51:15–26 MT, 55 / 110 s, +250 MiB. Tested b67c162b29e2e02b3871ea56b2c528ac33c9cda4. Sparse node_modules/.bin/tsc --noEmit exited 0; node_modules/.bin/vitest run tests/B16758/prior.test.ts passed 2/2. Combined log SHA-256 82ddc72b4ec8ded2271c9e613cc4352bb7e6f8129fc283e1be28f4caf821bd0b. No third start.
