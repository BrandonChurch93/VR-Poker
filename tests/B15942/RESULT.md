# B15942 · Music under speech on the paid deck

The only qualifying line, G3.19, improved from **8.6162 to 13.4036 dB** against a 10 dB target. This is not a full pass. The original primary G3.20 remains excluded and the frozen observer exits 1. No retry or new baseline.

## Provenance and limits

- Product [6dac2d1](https://github.com/BrandonChurch93/VR-Poker/commit/6dac2d125d31a215f4a4eb8b8c71c683f4d5cc31), tree f87e423b5a26e18ead9efa0cadeb2ecd9dc4fc4f, directly on Y f1e119bb229cabc877cbbcf7c7e5446492b1e2c6. Both starts on clean child 136f151c817d45bedad1bae3ec99e764c14c0ace. [Baseline receipt on X](https://github.com/BrandonChurch93/VR-Poker/blob/0c78f5a727bcdf43d1ebef2d291211c884d1015c/tests/B15937/receipt.json) and [after receipt](../B15937/receipt.json). X b95e17eb6c27c5aad5ef266e36aea3328a3a64bd is not Y. No Y-only run.
- Before launch the diff against observer 391de70f9756778576a6d26c97f13f71971c941b changed only the expected parent literal on [line 11](../B15937/run.mjs#L11). Reversing that substitution on the committed bytes gave original Git blob 045a43573a9edb94e66c67882f9576e249212af7 from 33691dee029bf35a6adc428dd82fdb29508400cb. Unchanged ear be30269f099fd38ce90aa1162ed5a1152cd026a7 and seat d8f649276f6b84944f3e4efb37da8e7af3ca0f43. No previous receipt in checkout.
- Separate Git archive copy of tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798, 15 digest checks in ../out/b15937-copy. Identical manifest SHA-256 60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a and Opus file hashes. No paid service, GPU, visual render or export. Times below are Dec 21 2026, MT (UTC−7).

|Start|Shell or observer interval|Wall / estimate / hard KILL (s)|Free bytes|Exit|
|---|---|---|---:|---:|
|B15937 #1 X, previous observer internal|01:05:40.706–01:05:54.952|14.840 / 90 / 180|17796820992|1|
|B15942 #1 node tests/B15942/paths.mjs|01:09:06.867–01:09:08.880|2.011 / 45 / 90|17692708864|0|
|B15937 #2 node tests/B15937/run.mjs|01:09:10.948–01:09:24.694|13.742 / 30 / 60|17680764928|1|

All bounded with timeout -s KILL. No overrun. Observer #2 internal 01:09:11.425–01:09:24.671. Chromium 159.0.8154.6; esbuild IIFE warnings for import.meta on unused view paths. No model loaded.

## Checks and measurement

[Focused routing test](paths.mjs) used a fake player graph and one offline arithmetic probe, not evidence of reachability. Verified 90–9000 Hz followed by the dedicated gain before HRTF and room, joins during attack, hold and release, hiss bypass, normal +8 dB lift, effects API and sampler opt-out. Offline left dry / mono room send ratios at 0.40, 0.54, 0.75, 1.04 and 1.20 seconds respectively were 1 / 1, 0.750594 / 0.750594, 0.501187 / 0.501187, 0.750594 / 0.750594 and 1 / 1 (rounded). The separate 6 dB reduction uses 80 ms linear gain ramps. No change to the base −29 LUFS music target or the speaker class.

The [seated observer](../B15937/seat.mjs) followed the same live-mode night.later seed 1987, hand 1 awaiting ante, $50 paid tick 194, slide 800, bought.1 Play 973, radio stopped. This is the delivered tape playing later, not simultaneous delivery noise. Both receipts have identical inputs, game rows, stages, 69 source starts including stop schedules, sync frames, player stats and exclusions. No late, skipped or unheard rows. One voice held by its peak-level rule in both; limiter on, zero guard holds or unseen seconds. No completed-hand, device, cold-load or subjective claim.

|Candidate|Tick|Both schedules and disposition|
|---|---:|---|
|A1.10|1082|Excluded: 224 frames with G3.17, which began before Play|
|G3.19|1222|Only uncut standalone span [978432, 1139952) at 48 kHz|
|G3.20 primary|1436|Excluded: 160 frames with A1.11|
|A1.11|1560|Excluded: preceding intersection and 64 frames with G3.21|
|G3.21|1698|Excluded: 64 frames with A1.11|

[Measurement](../B15937/ear.mjs): continuous stereo K weighting from frame zero. Within the 161520-frame span, 10 log10 of summed squared foreground divided by summed squared pre-guard master minus foreground (subtract signals before squaring). Placed dry plus matching wet replica for this source only; other speech tails remain in rest. Page master 0 dB, no editorial compensation. Guard peak alignment 240 frames. Intersections concern decoded schedules, not necessarily audible words.

|Quantity|X|B15942|
|---|---:|---:|
|Foreground energy|3222.909374|3222.909374|
|All rest energy|443.228497|147.193419|
|Combined tape + hiss speaker energy|400.192450|102.889345|
|G3.19 margin dB|8.616204|13.403597|
|Whole voice bus check dB|8.616155|13.403483|
|Subtract speaker diagnostic dB|18.502892|18.502892|
|G3.19 guarded peak dBTP|−2.015357|−2.487821|
|Whole peak dBTP|−1.439585|−1.439588|
|Room / master max reconstruction residual|1.863e−8 / 1.192e−7|1.863e−8 / 5.960e−8|

Both receipts have integrity true and no issues. The only measured miss cleared, but primary is null both times. No excluded line is counted as a pass or miss. The combined speaker diagnostic is not an independent music stem.
