# B16675 — a paid, playing boombox under stock room pressure

On 69c2a0fae54dd918232a278d1af074b9fcb45fd3 (tree 1236b7395af886b1c90f57b404e9944ee8427c38), **all six actual evictions stopped both voices on the removal signal and restarted the radio one tick later**. Playing is not a reservation against removal. No persistent tape, hiss, radio suppression or stale Donnie exchange was seen. This is an observation of the simulation and sound commands, not a listening check.

**Stock Vitest exit 1: 6 passed, 2 failed**, 31.81 s. The two failures are real precondition misses at [floor.test.ts:141](floor.test.ts#L141), not tape failures. In the bulky-only route the camera fit on the felt, leaving just two floor orders before the last boombox. The cap returned no removal, three decks stayed, and the player still had $10. A fourth order requiring a floor slot when all three are occupied was NOT established. No retry or changed assertion.

## Tick ledger

Rows point to the unedited [run log](run16675.log); all cases are still in first-hand ante. The source is always thing:bought.1. Each Play produced one tape.buttons click, tape.hiss and tape.donnie play at the shown tick. The music log started radio.in_your_arms at tick 0 and stopped it on Play. On each actual departure, the keyed boombox.tape and boombox.hiss stop commands and cleared playing/duck flags coincide with shop.gone. The next tick is both physical away and radio.last_kiss_goodnight play.

| Route / input | Play | Gone & stop | Away & radio | Cash | New play-exchange lines, by start tick |
|---|---:|---:|---:|---:|---|
| [Bulky / press](run16675.log#L17) | 1190 | none | none | $10 | 3508, 3722, 3891 |
| [Bulky / finger](run16675.log#L20) | 1322 | none | none | $10 | 2090, 3678, 3847 |
| [Count / press](run16675.log#L23) | 1190 | 3099 | 3100 | $90 | none |
| [Count / finger](run16675.log#L26) | 1322 | 3511 | 3512 | $90 | G3.19 at 3508 only |
| [Visible / press](run16675.log#L29) | 1190 | 5567 | 5568 | $70 | 2090, 2304, 2473 |
| [Visible / finger](run16675.log#L32) | 1322 | 4879 | 4880 | $70 | 3508, 3722, 3891 |
| [Late / press](run16675.log#L35) | 3049 | 3107 | 3108 | $90 | pending G3.19 at 3055, never started |
| [Late / finger](run16675.log#L38) | 3181 | 3255 | 3256 | $90 | pending G3.19 at 3236, never started |

- All use the normal buy press for bought.1 (boombox) at 100, debit at 317, receipt at 1125. Bulky buys bought.2 boombox, bought.3 camera, bought.4 boombox. Count and late buy three lots of three darts as bought.2–4. The late start occurs after lots one and two. To fit the third, the count cap names bought.1 and bought.2, with the visible limit of eight things, not a failure of playback. The raw caps entries are independent snapshots using the stock cap and landing functions at order input; the actual removals are the state rows, not inferred from the forecasts.
- Visible starts with those same three lots. The view initially prevents ordinary eviction. Sal names and completes taking bought.2 then bought.2.2 from the felt for order_4 (engine ticks 3959–4187 and 4372–4600 for press, 3697–3925 and 3926–4154 for finger). The boombox remains on the floor playing before the turn at 5505 / 4792. Once facing away the fourth lot, bought.5, triggers removal of bought.1, bought.2 and bought.3. No physical take-off of the floor deck by Sal is claimed.
- Press means a scripted shop.use in live mode; finger means a simulated right wrist approaching the actual Play key of the served deck, with contact checked by keyUnder. Only the latter has a boombox.play row heard by hands. Both have precisely one use.boombox.play dispatch, zero refused presses and no invented Stop, Eject or tape_end input. No physical headset, controller reach, display or speaker result. All successful routes continued at least 1,000 ticks beyond removal. The still-present bulky decks were observed only through 5705 / 5661, before their natural deadlines.

## What protects the player

- [cap.ts:98–120](../../src/shop/cap.ts#L98) protects visible, held, moving or broken orders, not active playback. [cap.ts:146–175](../../src/shop/cap.ts#L146) picks the oldest eligible orders. [takeoff.ts:132](../../src/scenes/table/takeoff.ts#L132) and [178–200](../../src/scenes/table/takeoff.ts#L178) require a table piece on the felt within reach. A stationary floor deck is not a direct Sal take-off candidate.
- [system.ts:541–551](../../src/shop/system.ts#L541) resolves scripted versus physical orders. [engine.ts:228–278](../../src/shop/engine.ts#L228) binds focus and checks actual ownership and presence. [engine.ts:766](../../src/shop/engine.ts#L766) invokes finishTape for a playing focus named in gone. [items.ts:518–538](../../src/shop/items.ts#L518) stops both keys and releases ducking. [room.ts:560–587](../../src/scenes/room/room.ts#L560) and [sound/system.ts:150–177](../../src/sound/system.ts#L150) select and play the next radio piece. The elapsed times rule out natural expiry.
- [talk/system.ts:225](../../src/talk/system.ts#L225) supplies the playback flag to [talk/engine.ts:1073–1086](../../src/talk/engine.ts#L1073). A voice already speaking may finish; the rest of the exchange is cut or the unstarted reservation dropped. No G3.19–23 line started after the six evictions; none remained reserved. This is not proof that an already sounding word is interrupted.
- Prior [two-deck physical case](../deck-controls/pair.test.ts#L141), [natural expiry](../shop.tapeend.test.ts#L81) and [stale reply tests](../boombox-replies/playback.test.ts#L48) informed the scope; none was rerun or counted.

## Reproduction and limits

Fresh sparse staging, locked dependencies, Node 20.20.2, offline npm. One `npm test -- tests/B16675/floor.test.ts` with only the new evidence file, no product or verifier edits. Seed 41, live byHands, autoplay off, 60 Hz fixed engine steps as fast as computed, no render. Stock audio list read: 772 entries, 635 of 657 lines timed, 597 word-time rows kept. No full night or keys offer. Approved originals not checked out; VRPOKER_REFERENCE_COPY under out/work, manifest and 15 detached hashes checked before and after.

Three starts: [setup](prep16675.log) 120/240 s +1 GiB, run 180/360 s +1 GiB, data audit 30/60 s +0.25 GiB, all above projections plus 5 GiB. The [extra parser](audit.log) stopped with a TypeError after hashes, reading nullable take-off field 6 rather than gone array 7 in the state tuple. No relaunch. The ledger above is a manual reading of the eight raw FLOOR rows and test results; no additional automated audit pass is claimed.
