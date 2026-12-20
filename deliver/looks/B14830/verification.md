# B14830 · A bought pair, one companion hit, no answer

Confirmed on public 802f114e207b3ee382032ad9355de4de2dd112cf. Test-only branch agent/dice-twin-b14830. The new regression is deliberately **red** on that product. No product changes, manual hit rows, forced positions, memory edits, direct sends to a man, use presses, substituted assets or gags.

## Measured Dec 20, 2026 at 3:06 PM MT

Each row starts a separate night.later seed 1987 with the production scripted source. The only press is shop.buy:dice on the 31st input. Wait for service and 120 ticks; the left hand takes bought.1, tosses, then rests. The table carries bought.1.2 beside it. Both have pair bought.1. Both are released with heldBy null, thrown true and the same throwTick. The recorder samples 900 ticks from the start of the hand script, including both rests. Tick numbers are the engine input ticks, not the incremented world.tick returned after stepping.

| Aim X,Z (m) | Release | Actual table hits on Donnie | Independent throwsHeard IDs | Shop heardByHands throw rows | Dispatched hands/use | Rest ticks, primary / mate |
|---|---:|---|---|---|---|---|
| 0.857, 0 | 1080 | bought.1.2 at 1080, bought.1 at 1081 | bought.1 | dice.throw_at_man at 1081 | hands.throw.donnie once | 1146 / 1145 |
| 0.857, 0.260 | 1082 | bought.1.2 alone at 1092 | none | none | none | 1156 / 1157 |

At 1092 the table's hit row says position (0.860513307, 0.671587800, 0.227972930) m and speed 1.123501249 m/s. The die was still marked thrown on that tick. The hand recorded bought.1 at 1082, ten ticks earlier, inside the 180-tick flight window. This is a production table collision against the seat body, not a head or triangle-mesh claim.

The purchase, held pair, active throw, companion-only hit and both rest stamps all pass before the failing assertion. The independent reader has its own Set, never the shop's. The shop's own history and dispatched events separately confirm the gap. The centre throw would look successful if inspecting only the count of answers, but the reader ignores the earlier companion hit there too.

## Why

src/hands/release.ts:13–14 remembers one held ID. src/scenes/table/index.ts:849–886 collects the mate and calls dieLetGo; dice.ts:129–152 clears its with field and throws both. src/shop/hears.ts:106–135 uses the striking ID against lastHeld for a die, without the equivalent of the quarter or card provenance. So the second die is discarded before its act can reach src/shop/system.ts:1007 and the dice event in src/shop/items.ts:322. A retained throwTick on its own is not proof of an active throw: dice.ts:208 clears thrown on rest. One grip should not dispatch twice on the centre throw. This measurement does not cover independent two-hand releases, a later regrip, or tracking loss.

## Reproduce

The external approved copy under out/ap814 passed 15/15 manifest entries and the repository verifier against all 14 configured names on this base. Free space before checks: 13 GiB. With VRPOKER_REFERENCE_COPY pointing at a verified copy and dependencies installed:

    timeout 100 node_modules/.bin/vitest run --maxWorkers=1 tests/dice-twin/throw.test.ts
    timeout 100 npm run typecheck

Final test file SHA-256: 60c34d1535cd0cd791d50f54a5539a036304344c385d9a1a0ebfad9db499a561. Vitest 13.14 s, exit 1, one control passed, one regression failed at line 85 (all three observed arrays empty). Typecheck exited 0. The first control recorder read the incremented tick and missed the release (7.25 s). Correcting just the recorder tick gave a passing centre control (7.19 s). The third run included the sole off-centre aim and the control. No retries after that.
