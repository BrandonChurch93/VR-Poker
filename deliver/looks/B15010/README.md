# B15010 • Pot and streak replies, seated live inputs

MEASURED Dec 20, 2026 MT. Base L f61b14f98e931ae7ce7a3dabcb382cad50e67450; first witness a628ea8fb3df7d4219e4c516a7cbf6748c469b58; final clean witness 21badfcdae2399dfc4e45f7943eaf4e80dca572c. Only new tests and this evidence. No game, script, config, assets or previous tests changed. Separate archived copy verified against 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798: 16 Git IDs, 15 SHA-256 digests, 14 configured paths.

## Results

MEASURED 5/5 final tests over 69,654 input samples, plus 5/5 existing mouse checks. Each cell gives the pot settlement tick followed by actual line-start ticks, in order. The line must be speaking and have a matching sound play, not just a place in the queue. Times differ because the moves take different lengths.

| Seed and pot | Responses | Scripted fingers | Mouse |
|---|---|---|---|
| 1060 first $160 | B2.01 Sal, .02 Donnie, .03 Vince | 5584 → 6030, 6181, 6359 | 5330 → 5776, 5927, 6105 |
| 1060 second $160 | B2.12 Sal, .13 Donnie, .14 Vince, .r01 Sal laugh | 12791 → 13154, 13400, 13561, 13741 | 11120 → 11483, 11729, 11890, 12070 |
| 1060 third $160 | B2.15 Sal only | 18433 → 18736 | 16793 → 17096 |
| 67 $100 to Donnie | B3.05 Sal, .07 Vince | 4698 → 5234, 5606 | 4653 → 5190, 5562 |
| 2 third fold, $110 to Donnie | B3.09 Donnie only | 18398 → 19522 | 18818 → 19942 |
| 52615 first $40 | B2.01 Sal, .02 Donnie, .03 Vince | 5035 → 5323, 5474, 5652 | 4688 → 5051, 5202, 5380 |
| 52615 second $40 | B2.04 Donnie only | 10872 → 11393 | 9850 → 10390 |

- 1060/67: $10 ante, $10 call, knock to stand pat, $20 call, show. Finger reader commits the two tens together; mouse-streak commits one at a time, checking the expected short-call refusal and completion. Player balances $320/$440/$560 then $550 on 1060, $160 then $150 on 67. Game streaks 1/2/3 wins and one showdown loss respectively. Sal's laugh starts after hand two ends at tick 13528 on fingers.
- 2: $10 antes and five-card folds. Vince wins $160 and $250 without any B3 reply. Donnie wins $110 after the third fold. Player balances $190/$180/$170; fingers continue to $160 on the next ante. Existing mouse witness stops after the line, not the next ante. Neither route makes these showdown losses. Game counts on fingers: folds 1/2/3, showdown losses 0/0/0, wins 0/0/0. Talk's private counter cannot be read through the public interface. Its consecutive non-wins 1/2/3 are derived from the actual pot winners per src/talk/engine.ts pot.end; src/game/game.ts counts only showdown losses. The observed third-only B3.09 starts 1124 ticks after settlement on both inputs, not on the fan release.
- 52615: candidate found from shuffled cards, opponents' draw choices and bet tendencies, not by commanding the game. On both inputs two $10 antes and three knocks per hand (check, stand pat, check), then showing, produce two $40 wins. Balances $230/$260 then $250; two wins, no losses or folds. The second pot is below the $100 boundary and is neither a first win nor a third consecutive win.

## Scope and jobs

MEASURED live Node nights, autoplay off, night.first for 2 and night.later otherwise. The scripted source forwards head, wrist, curl, pinch and 25 joints per hand, never a hold, destination, press or controller sample. Mouse uses the desktop reader. The final witness checks the deck and bankroll every tick, settlement and next ante against physical money, all B2/B3 starts in order and matching play events. Manifest read on all runs: 635 of 657 lines timed from files. UNKNOWN real hardware, audible output, visual quality and other seeds. No browser, paid service or rendering.

Jobs (expected/cap in seconds), each with at least 17 GiB free. Run from repo root with VRPOKER_REFERENCE_COPY set to the verified external copy. Vitest command: node_modules/.bin/vitest run --project unit FILE --no-color.

| Job | Expected/cap | Result and raw log |
|---|---|---|
| I15010-1 | 60/120 | npm ci --ignore-scripts --no-fund --no-audit, 123 packages |
| S15010-1 | 15/30 | Read-only seed scan, 52615 first candidate |
| M15010-1 at L | 65/130 | tests/mouse-noticed/third-loss.test.ts --testTimeout 60000, 3/3, B15010-mouse.log |
| M15010-2 at first witness | 110/220 | tests/mouse-streak/pots.test.ts --testTimeout 120000, 2/2, B15010-streak.log |
| F15010-1 at first witness | 180/360 | tests/B15010/finger-payouts.test.ts, 4/4, B15010-fingers.log |
| F15010-2 at final witness | 145/290 | tests/B15010/finger-payouts.test.ts, 5/5, B15010-final.log |
| T15010-1, -2, -3 | 45/90, 35/70, 35/70 | First tsc lacked sparse pipeline helpers, declarations and fixtures. Materialized tracked files without edits. First and final witnesses then passed tsc --noEmit --pretty false, B15010-tsc3.log for final. |

No overrun or gameplay failure. No missing input replaced with a synthetic outcome.
