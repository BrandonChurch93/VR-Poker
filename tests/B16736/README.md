# B16736 — which part of Sal's show does the flip accompany?

Keep the product unchanged under the stated constraints. The existing one-shot accompanies a real lift, but its strongest transient precedes the reveal. A factual note would be: “Sal's single showdown cue starts on hand_shown, as his fan begins the show. Its transient is not locked to turnover or felt contact.” That describes behavior, not authorial intent or a listening verdict. There is no evidence for adding a second snap.

## Timing on the first seed-1 show only

Read tests/B16731/observe3.log, not a new night. dt0 is world 7345 after the rule and sound row at 7344 (src/core/engine.ts:80–84); 60 Hz, rough tier, zero shutter. The action starts at world 7348. For this presentation the strongest candidate for a **physical turn snap is dt53 (7398)**: the fan turns at maximum held speed and its common face normal goes from pointing down to pointing up. If the intended anchor is the **player's reveal**, use dt45 (7390), not the later felt contact. No fixed rule specifies any of these as an audio mark.

| dt | Observation |
| --- | --- |
| 3–34 | Built lift (steps 0–7); middle card near highest at 31–34. All four possible recordings' peaks would fall in this lift. |
| 44–45 | All five signed eye angles increase fastest into 44 (6.86–6.93 degrees per tick), then cross zero into 45. Visibility is geometric, not an occlusion or readability test. |
| 51–54 | Held fan peak 11.293 degrees/tick, shared normal 8.632 degrees/tick. Normal Y crosses zero into 53, with the nearest lower edge still 48.75 mm above felt. |
| 56–60 | Separate descent and flattening. Middle normal Y rises from 0.157 at 55 to 0.489, 0.761, 0.938, 0.938, 1. This faster settling rotation is not the first face reveal. The rigid fan estimate is not extended to separating cards. |
| 66 / 68 | All five oriented box bottoms first approach felt within 0.05 mm at 66; row state at 68. This is not a measured paper impact or finger-release force. |

analysis.log:53–77,78–83. Intervals end at the tick reported. Through dt55 a triangle of outer/middle centers defines a moving rigid basis; all five local centers match their originals within 5e−13 mm. Independently solve the common face normal from the vertical component and two eye dots; length, all five sight lines and common vertical component agree within 1e−14. The trace does not contain full independent card quaternions after separation.

## Recording marks

analysis.log:84–95. FFmpeg mono 48 kHz; exact absolute peak indices agree across cut WAV, Opus and MP3. The cut peak follows the measurement convention for deals (src/sound/deal.ts:1–9), not a new flip rule. Energy uses a rolling 480-sample window. Last two columns are counterfactual nearest whole-tick starts from dt0 for peak alignment, not edits. The capture event origin is one tick earlier than the world read, so use the chosen timeline's own origin, not a second one-tick correction to player lateness.

| Piece | Peak sample | Peak ms | Opus energy center ms | Start for +45 | Start for +53 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 20761 | 432.521 | 434.708 | 19 | 27 |
| 2 (selected) | 16399 | 341.646 | 345.000 | 25 | 33 |
| 3 | 12961 | 270.021 | 274.292 | 29 | 37 |
| 4 | 21194 | 441.542 | 445.354 | 19 | 27 |

## Why no change

- sound/sounds.json:394–405 describes cards turned face up and laid with a small snap. The actual command comes from src/sound/system.ts:259–260,585–650,1063. The separate cards.pickup is gathering a row into a fan (sound/sounds.json:411–423; system.ts:767–769,1089–1090; src/sound/card-fan.ts:54–75), not this already-held fan. No show-specific pickup mark. The prior log isolates flips, not all possible background sounds.
- src/scenes/sal/puppet/respond.ts:169 requests the show. Generic variants' show marks (puppet/actions.ts:674–699) are not the built motion clock. built/played.ts:153–164,182–184 preserves lift and turn and skips nine still steps before lay. src/scenes/table/index.ts:506–516,1024 and cards.ts:1177–1195,2273–2321 retain and turn the fan, with fallbacks for absent, interrupted or already-down cases. Do not apply this single hand's timing to all Sal rows or change the performance.
- tests/B16667/show.test.ts:20–31 expects the immediate seat row for Sal. Its README reports Sal among 26 prior shows. Do not shift, replace, duplicate or relocate that row, or generalize to Vince, Donnie or You. A second draw changes the seeded piece/level streams and last-piece history (src/sound/log.ts:40–52,75–98,152–175). A fixed delay misses different marks.
- kit/12-SOUND.md:93–98, src/core/CONTRACT.md:96–116 and src/sound/README.md:47–58 require source placement and playback from the same log: the selected file starts at tick, offset is into the file. Padding a buffer, negative offset, hidden timer or live-only processing is not that contract. src/capture/api.ts:1087 exposes rows; tools/lib/mixer.mjs:65–75,646–650,675,765 uses start, rate and offset, not live mesh or ephemeral state. Reconstructed rows cannot carry private object-only timing.
- src/sound/player.ts:647–655,1029–1031,1059–1102,1393–1398,1458–1463,1542–1569,1629–1636 tracks begun loose shots by row identity, retires or cancels on freeze, re-reads on return and drops late one-shots beyond 0.25 s (tuning.ts:150). All proposed reveal shifts exceed 15 ticks. A separate queue risks loss or repetition and does not fix offline playback. Leave player, captions, clocks, draw order and randomness alone.

If the requirements change, the first decision would be whether to authorize one differently timed authoritative event for a verified held show, including a revised immediate-row expectation. Without that decision a comment cannot fix the measured difference. No simulation, browser, audio output, render, mixer run or product changes here; room and listening UNKNOWN.

Base 5103c692efb493824d5ba0ef91df829aae4eabf8. One offline start on Dec 21 2026, 09:28:46–47 MT, estimated 60 s / cutoff 120 s, free 17,511,104,512 bytes vs 5 GiB + 256 MiB required. Exact command, input and script hashes in analysis.log, SHA256 12ef2e05425a277592ee92d1d5223ba1e01bcf36b443eac19959511c55a453fe. All twelve local files checked against tracked objects first, individually before decoding. Exit 0.
