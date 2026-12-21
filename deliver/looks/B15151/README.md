# B15151 · L scripted capture against K

20 Dec 2026 MT. Clean L 77744960e84f712b58a7f8d3af8bb9789b1d02b8, tree f68a03791206c5a835b3e041dae07288944e29f9. K comparison: 12ae87145f6eddabe405728a8561f56d80172ce5, receipt B15126 0048e21b2d8fb03df83d81171879af7ede5bb4f2. No product, test or script changes.

| Original check / job | Estimate / cap seconds | Evidence |
|---|---|---|
| gate-night capture 1987 · 10510 | 130 / 260 | L144-stock.log and L144-phase7.night.capture.json. List read, left after 23 hands with $840, 121132 ticks, 1729 happenings, 645 lines, no prohibited repeats. Byte-identical to K. |
| hand.whole determinism · 37118 | 180 / 360 | L144-determinism.log and determinism.json. 6/6 checks identical to K. Two fresh 6840-tick takes match SHA-256 3396fc3c3fd903bc04dae26a67fe9c7924cc9be36d8657c0b5980d3d28c35b39. Grouped and single ticks agree; rough 640×360 frame 33 invariant, distinct from 20. |
| Independent observer · 18136 | 145 / 290 | L144-balance.log contains the inline reader, every settlement, and the per-field and physical counts. No faults. |

L144-lines.log records original gate3.nightLine pass and gate2.determinismLine ok. The separate observer matched every K hand settlement including timestamps, all 460 initial card indices in seat order, pot results, contributions, shares, recipients and closing balances. The five top-ups and 24 balance snapshots also matched. The whole game had $3880 gross pot value and $3880 paid, peak $360. Every tick: 52 unique physical IDs with matching index, rank and suit; nonnegative balances and pot; opening $800 + $1000 top-ups = $1800 closing, no purchases. At all 23 hand ends the physical piles and pot agreed with the game. Final balances: Donnie $590, You $840, Vince $80, Sal $290.

L144-inventory.log separates the new submitted-view inputs and hidden-cash changes from unchanged game, card and money modules. In L, all 121132 input samples lacked desktopView, stereoView, desktopFovXDegrees, desktopFovYDegrees, headsetField and xrHandoverAt. None were present with null, undefined or a value. K's interface did not declare the first three; its observer did not log runtime field presence. L alone counted 888 stack landings, 632 card dealt rows, 1621 card landings and 32 card hits. The dealt rows are table events, not the initial game deal count. No K per-contact parity claim.

No measured scripted outcome or repeatability delta. This is capture autoplay with the moves stand-in, no hands source. It cannot establish hidden-cash returns in a submitted desktop picture or live XR eyes, nor a complete Phase 7 verdict.
