# B15113 — paid camera still airborne after a second release

Parent 7f5acabd405b542df61e8a99a57ab963ab108d06 (J 838a3ca0 plus B15105). Red pair 0dc8e0cd9a10d26f76e8662fc8785a364049ea41. Fix and whole-item fixtures ae36e8d831f7bb30b12adc9e5912e9def9933431; separate special classifiers c412c2f0e855fc8923883451ddb6f201f04abd24. Only product path src/shop/hears.ts; final blob 3dc29b75c8a1afd19fc7672fc4d47276d8c77346.

## Actual input vs controlled coverage

Kit 13 §§5–7. Live simulated controllers, night.later 1060, no autoplay. Tap the house card, Fun and games, camera, buy, back. Take the settled bought.1, use no trigger, toss it at Sal on tick 1063. In both runs reach down toward glass.You. In the variant alone, grip that stationary house object briefly and release it at 1090. This is not a paid glass throw. Maximum input wrist to shoulder translated with head 0.45844 m, lean 0.26 m. No injected contact, hold, named use or state edits. Not a headset measurement.

The first contact was identical in both cases: Sal at 1094, 1.600894 m/s. The only debit was $40, with 16 stacks remaining at ante step 5 before and after the throw. Neither shot a picture. Results below are shop dispatch, sound request and temper; not measured acting, audio playback or complete-hand settlement.

| Pair | Control | Second release |
| --- | --- | --- |
| C1 original | hands.throw.sal, hit.body 1094, 0 → 1 | no throw dispatch, no sound, 0 → 0 |
| C2 repaired | hands.throw.sal, hit.body 1094, 0 → 1 | hands.throw.sal, hit.body 1094, 0 → 1 |

The second release replaced lastHeld before collision. The existing launch tracker now also associates an intact purchased object with its own tracked grip, matching delivered order and moving release. A bank does not spend the throw; first man contact does. No new time, speed or use rules. Regrips cancel the old throw. Ordinary room items do not receive these records.

The 14 whole purchases that share throw_other are lighter, whiskey bottle, beer, bowl of peanuts, intact roll of quarters, camera, boombox, hairspray, flare, string of firecrackers, bottle rocket, extinguisher, clippers and tonic. Only the camera gets a live paired controller claim. Reader fixtures use controlled contacts for all 14 and test a bank, later release, duplicate hits, regrip, expiry, new throw, lost tracking, zero-motion drop, wrong order and three room counterparts. Loose pieces and special actions are not the intact purchase. No ignition, special activation or spent routes ran.

## Jobs

With the external verified VRPOKER_REFERENCE_COPY, use node_modules/.bin/vitest run with the paths below and --reporter=verbose. Logs omit terminal colors, blank lines and the local root path. Disk prechecks above 5 GiB. Each revision was pushed before its runs.

| Job | Estimate / timeout | Selection and result |
| --- | --- | --- |
| C1 | 18 / 36 s | tests/B15113 at red commit: 1 paired regression failed, 10.87 s |
| C2 | 20 / 40 s | tests/B15113 tests/B15105/reader.test.ts at fix: 49/49, 16.95 s. One live pair, 45 whole reader and three glass reader controls; no live B15105 repeat |
| S | 45 / 90 s | tests/shop.by-hands.test.ts with filter below: 22 passed, 144 unselected, 66.08 s. Original single tosses: 14 Vince, four each Sal and Donnie |
| R | 10 / 20 s | tests/B15113/special.test.ts: 7/7 pure classifications, 2.99 s |
| T and T2 | 40 / 80 s and 26 / 52 s | node_modules/.bin/tsc --noEmit --pretty false on fix and after special fixtures: both exit 0, no output |

S filter:

```
-t 'each of the eighteen things, bought, taken in the hand.* (lighter|whiskey_bottle|beer|peanuts|quarters|camera|boombox|hairspray|flare|firecrackers|bottle_rocket|extinguisher|clippers|tonic): the shop raises hands\.throw\.vince|the (quarters|peanuts|whiskey_bottle|camera), bought, taken and tossed at (Sal|Donnie):'
```
