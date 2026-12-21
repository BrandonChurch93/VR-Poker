# B15105 — a paid glass still in flight

On J 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de the shop missed an actual spill on Sal if the throwing hand released something else before impact. Red commit 418476a56f565afaebe259870e06f4d27ee16f0c; corrected product and tests 3b4f1ec384c9dc83d9ca9afb4117f40a424d4949. The sole production change is src/shop/hears.ts.

Kit 13 §§5–7: a replacement glass is a separate purchased thing. Throwing drink on a man wets him and counts toward temper. B15075 f2a80ec7 separates supplied actions from paid uses. B15087 402e84e measured a held pour, not a thrown glass. Stock shop.wetglass supplies release metadata; paid-flights-b14865 previously covered other projectiles. The gap was an intervening release during the flight. No spent ignition, haircut, crowded or darts route was run here.

## Paired controller experiment

Live night.later, 1060, autoplay off. Synthetic controller poses and squeezes, not human headset evidence. Touch the card, Buy it again, glass, buy, back. Pick up the settled half-full bought.1 with the right hand. Toss it toward Sal at 1063. Move to glass.You along the same path both times; only in the variant grip and release that second glass at 1090. Peak right wrist distance to the shoulder translated with the head: 0.506 m. Forward lean: 0.26 m. No object pose edits, forced contacts, named holds, shop use presses or injected impacts in this pair.

Both releases of bought.1 produced the same rail landing, Sal hit (1.27847 m/s) and spill (0.5 fill) on tick 1101. The table naturally emptied it on impact, not in advance. A body collision, not a measured facial contact. The issue was not fluid physics: the variant replaced lastHeld with glass.You, losing the throw before the shop read the spill.

| Run | Observation |
| --- | --- |
| P1, 18 s estimate / 36 s cap | Setup only: first stroke too slow, no free throw or hit. |
| P2, 18 / 36 | Corrected four-sample input. Control Sal temper 0 → 1, wet until 1581, liquid.thrown at 1101. Variant 0 → 0, null, no sound despite identical hit and spill. |
| P3, 28 / 56 | Both 0 → 1, wet until 1581, one liquid.thrown and one hands.drink.sal. Both one $10 debit, unchanged ante step 5, You, 19 stacks across the throw. 37/37 tests across four files. |

The fix uses the existing grip/release record for bought glasses, retaining a rail graze until first man contact. The table's spill row still decides wet vs dry. Same three-second flight lifetime. Isolated reader fixtures (not additional live hits) test an empty glass, first target only, second grip and expiry. Stock shop.wetglass separately verifies a glass emptied on the first hit and thrown again dry at each man; those throws are not paid controller traces. No complete hand, actor, audio playback or rendered quality claim.

## Reproduction

With VRPOKER_REFERENCE_COPY pointing at the verified external copy and installed dependencies, run `node_modules/.bin/vitest run tests/B15105 --reporter=verbose` on the red commit. P3 on the fix: `node_modules/.bin/vitest run tests/B15105 tests/shop.wetglass.test.ts tests/paid-flights-b14865/flight.test.ts --reporter=verbose`. Type check `node_modules/.bin/tsc --noEmit --pretty false` exited 0 (40 / 80 s). Disk prechecks above 5 GiB. Logs preserve stdout/stderr without terminal colors, blank lines or local root path.
