# B15069 — keep one live card, throw the other four

On F `47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0` the four cards came back to their original slots within 58 ticks. No player money changed hands. The kept fifth was still pinched on the right and was the only card subsequently exchanged. This is one measured, uninterrupted controller-input path, not approval of every return animation or proof on headset hardware.

## What was exercised

Live night.later, seed 1987, hands on, autoplay off, the voice list read. The input planner supplies poses only; the game receives controller grips, trigger, squeeze and head through headsetSource. No synthetic card placement, hit, return, wager, forced tracking loss or button presses. The player pays the ante, lifts the fan and checks, then pulls slot 4 at the draw. The left wrist swings sideways at chest height and opens. During the split and recovery the measured maximum wrist-to-leaned-shoulder distance was 0.486 m (limit 0.54 m); the peak sweep speed was 2.726 m/s.

All four free launches were already beyond the table radius at tick 2193. The clock starts on the first free sample beyond the rim or the dashed reach, not on the later reach crossing. Each card remained the player's own at its original slot, with the same rank and suit. There were no intercepted cards. All 52 IDs and rank/suit combinations remained unique on every tick.

| Slot · ID | Outside reach | Home path starts | Settled free, face down | Elapsed / 180 | Error |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 · card.22 | 2204 | 2215 | 2249 | 56 | 0 mm |
| 1 · card.10 | 2206 | 2214 | 2246 | 53 | 0 mm |
| 2 · card.3 | 2205 | 2214 | 2251 | 58 | 0 mm |
| 3 · card.6 | 2208 | 2214 | 2249 | 56 | 0 mm |

The right trigger remained fully pressed and card.14 stayed in that hand through recovery (world tick 2275). No pending play, hand change, fold, expense, exchange or cash delta arose from the throw. The next deliberate put-down produced only `cards_past_line: [4]`, one swap, card.14 discarded, card.33 in slot 4, four unchanged originals. At event tick 3003 Donnie bet 20 in the new betting round; the next world state, 3004, awaited the player's turn. Pot 40 → 60, Donnie 190 → 170, player/Vince/Sal 190 each throughout the draw and recovery, total 800.

## Checks and exclusions

- G `802f114e207b3ee382032ad9355de4de2dd112cf` through F: no new split-fan test among the 47 changed test paths. B15052's stock capture uses autoplay. B15055 measures ordinary fan grip; B15054 the camera. Historical dealt-card-return/stray-card-deadline throw one from four; interrupted-card and returning-fan-handoff lose tracking; hands.qa5-throw and hands.mouse-cardtoss target a man, catch by direct hold or clear a previously folded hand (B9835). None exercises this live four-out, one-reserved exchange. No retest of return-layer swaps, face-up plays, intentional folds, paid objects or direct catches.
- No previous identical attempt located. First probe 75326, [first.log](first.log), 11.83 s: same launch and return trace, then the new harness incorrectly demanded a frozen pot and all balances after the deliberate exchange. Its failing assertion was `check = () => { assert.deepEqual(money(), ledger); };`. The 20 transfer required reconciliation, not a change to the game.
- Second probe 27584, [reconciled.log](reconciled.log), 11.69 s, **1/1 passed**. Same inputs, timing and uninterrupted pre-swap assertions. After the deliberate draw, every seat and pot must match the original ledger plus only actual after_draw opponent move events on the tick they occur. No original suite modified. Two probes, neither over estimate; no third run.
- Focused strict TypeScript passed on both revisions (64846, 91002). Free disk 15 GiB; dependencies reused after identical package and lock comparison. External verified picture copy bound via VRPOKER_REFERENCE_COPY. Commands from the F root:

```sh
node_modules/.bin/tsc --ignoreConfig --strict --noEmit --target ES2022 --module ESNext --moduleResolution Bundler --lib ES2022,DOM,DOM.Iterable --skipLibCheck --resolveJsonModule --isolatedModules --types node,vite/client tests/B15069/four-out.test.ts
node_modules/.bin/vitest run --project unit tests/B15069/four-out.test.ts
```

## B15074 — what brought them back?

Retained trace and code only. A high free throw on this path returns without a man's handback. At F, `src/scenes/table/index.ts:954` invokes `stepCardThrows` (`queries.ts:969–987`). On a miss, once the card falls to 20 mm above felt level or exhausts its travel budget, this branch starts an eased, face-down return directly to the slot (`cards.ts:352–398`). There is no hand selection or view check. The four first path samples had heights 0.728–0.744 m. The alternate floor branch at `queries.ts:1392–1448` can emit came_back, which `src/scenes/sal/puppet/handback.ts:52–64` consumes. No such event, hit, landing cue or corresponding handback state was observed for these four.

| ID | Nearest sampled hand, exit through arrival | Vince seat to reversal, horizontal | Max angle to home centre |
| --- | ---: | ---: | ---: |
| card.22 | 294 mm | 670 mm | 18.47° |
| card.10 | 276 mm | 539 mm | 22.32° |
| card.3 | 280 mm | 596 mm | 27.14° |
| card.6 | 290 mm | 538 mm | 32.45° |

Each tick sampled both hands of each man. Distances are to simulation points, not finger geometry. Vince is nearest by seat (`layout.ts:70–75`, horizontal distance from [−0.859, 0] to the recorded reversal). B15043's conservative impossibility guard for fallen guides (`queries.ts:1464–1487`) cannot establish unreachability at these distances; it is not a card rule or an arm-length test. The target centres remained within the nominal 35° half-angle for both sampled head poses. This is neither a rendered occlusion test nor a headset eye-frustum measurement.

The cost, ownership and deadline checks pass independently of this presentation gap. An intercepted throw, a floor pickup after settling and an out-of-sight return are not interchangeable. No additional replay, change to product code, or claim about a rendered expression.
