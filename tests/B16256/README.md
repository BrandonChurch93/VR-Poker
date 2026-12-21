# B16256 · Sal slides the paid hairspray can

The original mixer kept the sound left of the listener. Following the recorded can brings it through center. The difference is modest: at 1.00–1.20 seconds the control favors the left by 2.53 dB, while the new mix favors the right by 0.34 dB. This is a measured offline comparison, not a listening verdict or a headset recording.

Both private cuts are 2.90 seconds of stereo 48 kHz PCM16, 139,200 frames each. The only play starts at 0.20 seconds and runs for 1.18 seconds. The remaining time includes room decay. The listener is turned but stationary during the sound. This is not a simultaneous head-turn demonstration. The sample ends before delivery completes.

| Seconds in cut | Fixed at Sal | Following the can |
| --- | ---: | ---: |
| 0.20–0.40 | −2.44 | −0.66 |
| 0.40–0.60 | −2.38 | −0.38 |
| 0.60–0.80 | −2.35 | −0.13 |
| 0.80–1.00 | −2.46 | +0.09 |
| 1.00–1.20 | −2.53 | +0.34 |
| 1.20–1.38 | −2.49 | +0.40 |
| Whole active interval | −2.40 | −0.07 |

Values are ten times the base-ten logarithm of right channel energy divided by left over half-open windows. The [independent PCM audit](pcm.json) includes RMS levels and FFmpeg R128 summaries. Both files measure −18.0 LUFS; true peaks are −4.7 and −5.4 dBTP respectively. Each is mastered by its own stock mixer, without manual gain. A shared gain across channels cancels from each ratio. No other game sounds are present.

## Identity and custody

- Existing [B16233 capture receipt](https://github.com/BrandonChurch93/VR-Poker/blob/b1454f1eda960dfa5c76bd467ee7b2285b0a8f0b/tests/B16233/capture.json), scripted B14962 hand input, night.later seed 1987. Reused ignored flame.take.json intact, SHA-256 5bf2bb1fdbc6eb41198ce1489bfded9f74beceae2bc78c832bb505faf689ebac. No new capture. World-take schema blob 59591bd72b88ca32ea28fb456358cc7c7ff10d15 across all three revisions.
- The [observer](observe.mjs) selects the unique shop.slide at tick 1056 with its original Sal source and the recorded hands, shop, game and things streams from state 1044 through 1218. It retains the latest state at the cut boundary and subsequent changes using local slice ticks. Both input projections hash to 1b2d968556b5502c998c15b3671c1bf4e05b26ce46982d39d429b355d969ccec. The original take is not rewritten. The projection is not a standalone game take.
- Serve bought.1 starts sliding at 1057. The 69 recorded positions from 1058 to 1126 span (0.1910, 0.9275, −0.5248) to (0.2187, 0.8275, 0.1007) m. Both reports retain the path, even though the older product does not follow it. Both load public/audio/opus/sfx/shop.slide.2.ogg, index 1, Git 953c6db6bfe16a09620e4377885c4f600acbedff, SHA-256 aae18fc12a34d03a270d77c29db76800fc13949129c311c0a6b7c47a9ab4f4ba.
- [Fixed](fixed.json): parent 19b82184f539829c1687e3b59c53908bf08add60. VR-Poker-Paid-Hairspray-Slide-Fixed-at-Sal.wav SHA-256 b15e2301d93a7c9d37a1c22eaae301b1b77b3801b55d8aa45e07fdd47544940e.
- [Following](moving.json): product 7277055fd0daadca3338b1c7d66e66cf7031cd8d, tree 02a90402eb9093a92f15a7c0b3488acb44e26dee. VR-Poker-Paid-Hairspray-Slide-Following-the-Can.wav SHA-256 5156e302c98a827920da7ee8095296fd48028389c859a5d80952eb01850525d9.

## Three starts

December 21, 2026, UTC logs. All passed. Each guard checked more than 5 GiB free and the separate VRPOKER_REFERENCE_COPY with 15/15 matches, manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No B16254 test rerun, new assets or paid calls.

| Work | PGID | Estimate / KILL seconds | Wall seconds |
| --- | ---: | ---: | ---: |
| [Sparse setup and identity](setup.log) | 8729 | 65 / 130 | 13.03 |
| [Sequential stock mixes](mix.log) | 9175 | 75 / 150 | 7.80 |
| [PCM and R128 only](audit.log) | 9414 | 45 / 90 | 0.54 |

Observer commit 33941e1bf5932e081a591793a01e8d43845c2028. With the original take in SLIDE_TAKE, external copy and matching pinned dependencies, the second start used Node 20.20.2 with the same absolute observe.mjs path from the two clean roots, fixed then moving. The [audit](pcm.mjs) ran from the observer root. Original WAVs stay outside Git in out/work/B16256. The PCM receipt SHA-256 is 6b8252e77edca46f7389ab98834fdf50687075b88cbbdbaaa90d1faa33d119a6.
