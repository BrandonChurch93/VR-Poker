# B16155 · Player draw sound

Measured on Dec 21, 2026. Base c4b370caa9c103e5b2dc5157e2d24d41e975150e; tested change 6eaeb298518f5a123a250688a76cf998540e37d8. This concerns the position in the engine's sound log, not a listening test.

The game updates the five cards on accepting an exchange. The table still has the original five until its next step. Compare those hands, then require the removed cards to match both the move's slots and the reader's settled IDs. Use their centre only when each is a loose, stationary player card on the felt past the line. A key, an ambiguous offer or an unsupported event keeps its previous sound. The helper supplies only position; the usual sound selection and level draw still run once.

| Real mouse input, sound list read | Acceptance | Prior position (m) | Measured card centre and new position (m) |
|---|---:|---|---|
| Live, slot 4, card.42 | 6618 | 0, .74, .40 | .143883, .740150, .067185 |
| Live, slots 4 and 0, card.42 and card.15 | 6875 | 0, .74, .40 | .143059, .740300, .068786 |

Both live cases kept one seat:You play, take 2 and gain .397316. The two-card capture and live rows matched in full. Returning a card to the fan produced no slide. A separate throw hit Vince and returned all five without a player slide or exchange. The existing stand-pat test observed four knocks and eleven slides in 15 draws. No folds, dealt-card sounds or generated reports were changed.

## Runs

- Preparation: external copy 15/15, unchanged dependencies, 13,142,777,856 bytes free before setup. Estimate 90 s, cap 180 s.
- Before fix: npm test -- tests/B16155/draw-slide.test.ts, 13,063,626,752 bytes free, 39.811 s (75/150 s). Two position mismatches, throw control passed.
- After fix: npm run typecheck, 13,063,614,464 bytes free, 8.710 s (30/60 s), exit 0. Then npm test -- tests/B16155/draw-slide.test.ts tests/sound.patknock.test.ts, 13,063,610,368 bytes free, 51.857 s (120/240 s), exit 0. Two files, five passed, none skipped.

No full suite, browser, headset, mix render or generated-table check here. Physical positions were measured for one and two cards; the same identity checks cover up to three.
