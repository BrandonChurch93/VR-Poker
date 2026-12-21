# B15115 · Controller rocket hits a die and returns it during the same live night

Conditional pass. A side look restored the same die before the next ante. The upward look left it displaced and queued for the full next deal. This is evidence for recovery when both views clear both positions, not unconditional next-hand restoration. Both raw logs retained, no further attempts.

Cumulative on B15107 9a1e59882c41a1c9dd61906ce004105c728c5dd9, F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0. Only tests/B15115 and deliver/looks/B15115 added. Prior F tests/held-late-impact/held.test.ts proves the physical kick but guards.ts checks return on a clone with a separate rules break and manually changed head poses. tests/shop.mounted-impact.test.ts stages a mounted rocket. The skitter jolt is a separate pathway. B15107 had no impact. No #66 desktop guide, money handling, ranking guide, fold or pot-grab replay.

## One engine per observation

Each live night.later 1987 run uses simulated headset and controllers, no autoplay. The right index taps the house card to buy a $30 rocket at tick 194. The right hand throws stock dice.1 at 1046. Its natural floor pose sampled at 1231 becomes the home, not the original table location. No props placed by command. Right grips the stock lighter, left the order. Full tracked grips, one flick at 1602, held launch at 1603 in unpaid ante, spent at 1783. G4.18 and G4.19 start at 1634 and 1857 on the launch cause, G4.20 at 2124 on the spent cause. Physical interaction and ordinary poker shortcuts run in the same uninterrupted night without calling the return routine or writing world state.

At 1781 the rocket encloses the die's bounding sphere, with local box margins of 14.879, 4.215 and 4.543 mm. One held impact names dice.1, one table receipt and wake at 1782. No second impact, mounted launch or jolt. Peak lift 25.475 mm, asleep by 1820, 497.388 mm away. The die was displaced, not flipped; its top face remained 1 at the measured resting poses.

| Pose | x (m) | y (m) | z (m) |
|---|---:|---:|---:|
| Pre-impact floor | 0.910237 | 0.008 | −1.057945 |
| Settled after kick | 1.212925 | 0.008 | −1.452629 |
| Up look at next turn | 1.212925 | 0.008 | −1.452629 |
| Side look at next turn | 0.910237 | 0.008 | −1.057945 |

## Two views and two positions

Both inputs face forward through payout and ten more ticks. Each turns smoothly for 50 frames and returns over 50 frames. Only the look direction changed between runs. The inputs feed the normal headset path. The observer checks sight for the requested and hands head poses independently, not rendered eyes.

- return-first.log, d8bb00e47c90078b8af177ce2437b5295df3005b: RED at the one-return assertion. A 60° upward look failed the conservative sight test for all 120 break ticks. At maximum pitch, home and displaced back projections are about 0.053 and −0.144 m against a 0.07386 m bound. The object is still displaced at next turn 8074; a return is still pending in the before-deal snapshot. Do not count this as restoration.
- return-side.log, b46b801106d53d0810fb131c0e1832f5c339e605: PASS. A 90° leftward look cleared both floor positions from both views during the turn. After 47 blocked ticks, return occurred once on input 6764 in stage none, before next ante stage 6837. Exact position, quaternion, face, ownership, zero velocity, sleeping floor state and same object identity through the next turn. No return left queued.

The rule in src/scenes/table/mounted/index.ts requires a vacant destination, a between-hands gap, a settled unclaimed object and both positions outside both views. src/scenes/table/acts.ts sight uses a conservative back-plane check for headset input. The red is consistent with that guard. If a hard deadline even while viewed is required, the missing behavior is a visible in-world return when hiding is impossible, not a relaxed visibility threshold or a forced teleport. No product changes.

## Settlement and limits

Both logs check 8074 ticks each for 52 unique card identities and correct faces. Pot decided at 5706, $160 pushed to Vince at 6576, hand ended at 6716. You $130, Sal and Donnie $160 each, Vince $320. Ledger includes the single purchase. Physical money matched at hand end and next player turn. Hand two starts dealing at 7558. All four seat assignments match five physical cards each at 8074. The first red stops the final assertion chain at the restoration check; comparison.json reports the recorded matching fields rather than claiming that run passed.

No headset hardware, audible output, human reach or render proof. Fixed-seat maximum left/right wrist reach 784.784/780.295 mm, both 500 mm after measured head lean. The controller case tests a moving die, not a tipped bottle.

## Jobs

Dec 20 MT · job / time / estimate and cap seconds / free KiB:

- 29890 18:44:59 30/60 12303668 scoped TS green.
- 72485 18:45:06 40/80 12303588 upward red 17.47 s.
- 27367 18:45:38 30/60 12303508 scoped TS green; 18:45:42 40/80 12303424 side green 17.20 s.

Two live cases only, counting stock positive history conservatively; no further trials.

```
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --skipLibCheck --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --resolveJsonModule --isolatedModules --types node,vite/client tests/B15115/*.ts
node_modules/.bin/vitest run --project unit tests/B15115 --maxWorkers=1 --reporter=verbose --no-color
```
