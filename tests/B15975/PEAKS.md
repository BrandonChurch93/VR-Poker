# B15975 · What held the native-event preview below target

Six distinct excursions in **three Donnie lines**, all in the right channel, cross the available headroom for reaching even −18.5 LUFS by a constant gain. No other speech file overlaps these times. Changing one effect, cutting one overlap or lowering only the largest excursion would not resolve the shortfall. The stock master should remain peak-held and labelled.

## One read-only measurement

The subject is the [B15967 48 kHz stereo PCM16 WAV](https://github.com/BrandonChurch93/VR-Poker/blob/a468be4d1f4e5205a1697a7908aba9e7bd410ef6/tests/B15967/B15970-event-preview.wav) with SHA-256 verified equal to 184e7891960c6166fbb630d1ee9a14ef83331127aff2b76df5c930f222dfa2f4. This is the offline preview, not a browser recording. [Receipt](https://github.com/BrandonChurch93/VR-Poker/blob/a468be4d1f4e5205a1697a7908aba9e7bd410ef6/tests/B15967/receipt.json), [event log](https://github.com/BrandonChurch93/VR-Poker/blob/1f82b0f427abf75f168b7fc15d08d1f79e472df1/tests/B15970/observed/sound-events-api.json), [caption and music credits](../B15967/README.md). No sound generated or changed, no new calls or listening. Historical 25,407/25,000 credits.

Dec 21, 2026, 01:37:36 MT. One inline Node analysis, estimate 30 s, timeout --signal=KILL 60s, disk and available RAM ≥5 GiB, exit 0 in 1.211 s. No repeated mix. Read interleaved signed samples after the 44-byte WAV header, full scale 32768. Inspect all 7,183,200 stereo frames; on each side between frames 6 and N−7 inclusive also inspect +0.25, +0.50 and +0.75 frames. Same [12-tap kernel as the stock peak reader](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L184-L215), without its quiet shortcut. For each phase p, sum samples at offsets k = −5…6 with weights sinc(k−p) × (0.5 + 0.5 cos(π(k−p)/6)), sinc(x) = sin(πx)/(πx). Keep the largest absolute value across both channels and all phases per frame. Compare 20 log10(value/32768) strictly above each threshold; join consecutive above-threshold frame indices separated by at most 2,400 frames (50 ms). This grouping is diagnostic, not a duration rule.

The stock readout is −19.06 LUFS, and independent FFmpeg reads −19.08. The thresholds below are headroom calculations, not altered masters. At the displayed stock value a 0.56 dB increase to −18.5 would require no peak above −1.56 dBTP to stay within −1 dBTP, assuming unchanged loudness gating. The same six groups remain at −1.57 and −1.58.

| Threshold dBTP | Frame slots above | Groups |
|---:|---:|---:|
| −1.56 | 13 | 6 |
| −1.57 | 15 | 6 |
| −1.58 | 17 | 6 |
| −2.06 | 67 | 10 |
| −2.07 | 69 | 10 |

## Peak positions at the −1.56 threshold

Frame intervals are inclusive. Associations use the receipt’s voice intervals and the play ledger bounded by each actual decoded file duration, offset and rate, not just the next key. Room beds and radio.apero_hour underlie all six; effect rows indicate concurrency, not measured contribution.

| Frame interval | Slots | Peak frame | Seconds | dBTP | Voice | Other direct effects |
|---|---:|---:|---:|---:|---|---|
| 369486–369487 | 2 | 369486.50 | 7.69763542 | −1.07573 | E1.03 | none |
| 372719–372719 | 1 | 372719.50 | 7.76498958 | −1.45756 | E1.03 | none |
| 400133–400134 | 2 | 400133.50 | 8.33611458 | −1.29766 | E1.03 | none |
| 997189–997400 | 5 | 997198.50 | 20.77496875 | −1.01032 | E1.08 | beads.click |
| 1007483–1007483 | 1 | 1007483.75 | 20.98924479 | −1.53008 | E1.08 | none |
| 2863308–2863309 | 2 | 2863309.00 | 59.65227083 | −1.23163 | D4.05 | three money.push rows |

The highest actual sample is 28,731 at frame 997199 (−1.14198 dBFS), half a frame after the interpolated maximum. At the sample, not the interpolated instant, the stock [highest record](../B15967/receipt.json#L2040-L2075) gives −1.23 dBFS for the voice bus and −40.81 dBFS for the rest. E1.08 (“Uncle Sal!”) has its own dry maximum here. The [B75 decision](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/kit/PROGRESS.md#L1580) keeps the peak limit. [Point 5](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/kit/PROGRESS.md#L4698) measures each whole line over everything else; 400 ms blocks are diagnostic, not a separate pass threshold. All 50 intervals met +10 dB, but just 73.48% of the voice blocks did.

## Diagnostic discrepancy

The stock highest.voices record also names E1.06 and E1.07. Their direct files ended at 17.590 and 20.263333 s respectively; even adding the full 0.50 s room window to either cannot reach this peak. The mixer [breaks out at the decoded end](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L708-L716), but [the play record](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L747-L750) can extend to a later use of that key, and [the highest diagnostic](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L905-L918) uses this longer interval. The [room](https://github.com/BrandonChurch93/VR-Poker/blob/0df5bb02224f0ceb82410a564d7eed6f2e5b9648/tools/lib/mixer.mjs#L797-L808) receives the already-summed voice feed, not separate keys. No per-key tail is measured. The discrepancy is in attribution, not evidence that an old voice was heard.
