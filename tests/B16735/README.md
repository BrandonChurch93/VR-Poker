# Live pour as one point at the bottle

Measured on base edca8df729a99e8aea8b23bd44518634c69ebfeb versus product 3621e09e0629250c6bf2147fc239e8b9a985725f. The original B16728 moving and static observations remain red. This is a separate A/B, with the original player bundled directly from the base commit. Tested tree d58402e7a75ec7c21a2105b948146da40aa777a3 at 65a0aaa4a0096f81f45f3576248c541541dc9498. See combined.log for inputs, commands, assertions and raw trial summaries.

Only a placed keyed sound loop with id and key pour.stream sets its HRTF PannerNode to one explicit speaker input. No source, gain, time, room connection, asset, mix or other cue edits. src/sound/player.ts splits the dry and room paths before the panner; the stereo send is untouched. The convolver already takes one channel. Capture tools/mix.mjs:869–873 uses tools/lib/loader.mjs:9–15, which already decodes to one channel with rematrix_maxval 1.0. No capture run or claim that equal-power capture and live HRTF are identical.

## Before editing

The full shipped stereo files were decoded in memory with FFmpeg at 48 kHz. The arithmetic mean of left and right was duplicated for comparison against two-channel integrated loudness, not compared as one ear against two. No gain compensation. Values below transcribed from the inline setup measurement; fold.mjs is the reproduction script with the import path made relative to this directory.

| File and range | Correlation | Stereo LUFS | Dual mono LUFS | Delta LU | Peak dBTP before / folded |
| --- | ---: | ---: | ---: | ---: | ---: |
| Opus 0–8.25 s | .793 | −39.703 | −40.301 | −.598 | −18.331 / −19.146 |
| Opus .5–7.75 s | .809 | −39.615 | −40.151 | −.536 | −18.331 / −19.146 |
| MP3 0–8.25 s | .788 | −39.951 | −40.565 | −.613 | −18.555 / −19.409 |
| MP3 .5–7.75 s | .804 | −39.865 | −40.414 | −.549 | −18.555 / −19.409 |

Short reductions exist. At 5 ms hops, threshold −70 dB stereo RMS, 9 of 1,609 active 20 ms windows were negatively correlated in Opus and 9 of 1,606 in MP3. Worst fold losses 4.061 dB and 4.905 dB respectively at −40.747 and −61.642 dB RMS. Overlapping windows are not separate incidents. No negative correlation at 100 or 400 ms in either codec. Worst losses 2.769/2.821 dB for 100 ms and 1.939/1.942 dB for 400 ms. No sustained phase collapse or peak increase observed. This is not a listening judgment.

## Native comparison

From the root with locked dependencies, run node tests/B16735/serve.mjs, then open the printed loopback URL and click once. One Chrome 156 AudioContext, 48 kHz, real loader, player and limiter. Opus was automatic. MP3 selection was induced by declining a successfully decoded Opus probe. Files came from the loose production manifest, not a deployed pack. Identical decoded buffers within each A/B. The fixture supplies poses, held state and pourTick to stepPour. For the extinguisher it requests sound log actions directly. Not a visitor, headset, shop, or listening test.

All 20 trials completed. Share is (right energy − left energy) / sum. The target uses 78 complete 128-frame blocks starting at nominal content frames 97600 Opus and 97728 MP3. Native scheduling is not sample-identical across all trials. Positions are in metres. Measurements are source, dry effects, stereo room send and master before the guard, not physical speaker output.

| Target | Opus dry A → B | Induced MP3 dry A → B |
| --- | ---: | ---: |
| Right .57 | −.1876 → +.3786 | −.2218 → +.3751 |
| Left −.57 | −.8255 → −.3801 | −.8312 → −.3765 |
| Centre | −.5784 → 0 | −.5945 → 0 |
| Right after SET and motion | −.1927 → +.3786 | −.2218 → +.3751 |

Moving target master −.1728 → +.3979 and −.2017 → +.3946. Its original source and room send remained left-heavy at −.4527 and −.4745 respectively by codec, in A and B. Event arrays matched in all ten pairs. All moving trials retained one start through SET, followed by a new start inside the old fade, frozen old positions and zero final dry energy. Extinguisher stayed two-channel, all signs correct; maximum dry-share A/B difference .01173. Across all ten pairs max source and room share deltas were .00706 or less, room RMS delta below .00085. No claim of bit identity between independent real-time windows.

At fixed right, 2,718 complete blocks from the first loop (96 frames left outside the complete blocks) gave dry RMS changes −.0166 dB Opus and +.0317 dB MP3. Native dry sample peaks .11986 → .11633 and .11558 → .11272. Across 69 overlapping 200 ms windows per codec after the rise, wrong-side dry windows went from 4 and 5 to zero and zero. Minimum corrected share +.299 in each, rounded. No evidence here for any correction to other cues.

## Execution bounds

Setup plus pre-edit risk measurement 90/180 s, +256 MiB, 4.012 s actual. Detached references 15/15; manifest SHA-256 862a7e155ab49a70c169ed2262f1b7c2d59941185bee83d1379d0be18fe95f83. Combined strict scoped tsc, four unchanged focused suites (61/61), and native A/B 180/360 s, +768 MiB, 119.318 s actual. Both had more than 15 GiB free. No third start. Combined log SHA-256 769802a4c94e44e01e2dfe1606016b57cdb44d08fbae29bc01f6156b7e35e293.
