# B15937 · A paid boombox, a tracked Play press and one solo line

MEASURED: **8.6162 dB, below 10 dB** for Donnie G3.19 with his tape playing in hand 1. Exit 1: a real margin miss in the warm-file player graph; the preselected primary G3.20 also did not qualify. Neither a synthetic stack nor a live-device listening test. No second start.

## Scope

- X b95e17eb6c27c5aad5ef266e36aea3328a3a64bd tree 35f373b02d44c23b06462f0658eafa27a4b99d9d. [Observer](run.mjs) 391de70f9756778576a6d26c97f13f71971c941b, only tests/B15937 added. Clean at start. No product changes, scene render, GPU, paid services, external address or media exports. Credits 0.
- One execution on 2026-12-21, 01:05:40.706–01:05:54.952 MT inside, shell 14.840 s wall (estimate 90 s, kill 180 s). Clone and prep each below 3 min/6 min cap, no overruns. 17,796,820,992 free bytes at start. One offline audio render, Chromium 159.0.8154.6. esbuild IIFE warned that import.meta in view/asset paths would be empty; no 3D view or model was loaded. Standalone manifest and first-set files supplied directly from disk by an intercepted local test origin.
- Reproduction describes this start only, not authorization for another: clean observer checkout, separate Git object archive of tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 in ../out/b15937-copy with the 15 copied digest checks passing, npm ci --ignore-scripts --no-fund --no-audit, pinned browser installed, timeout -s KILL 180 node tests/B15937/run.mjs. Exclusive receipt output. [Receipt](receipt.json) contains SHA-256 of manifest and 39 selected Opus files, game rows, transcript, stages, source calls, every sync frame, exclusions and unrounded energy sums. No claim about cold loading, fallback codec, current public site, a whole completed hand, controller hardware or listener preference.

## Reach

[Seated input](seat.mjs) uses the right wrist and XR feed geometry of the [existing tracked-controller fixture](../seated-tape/controller.test.ts), with continuous tracking and no artificial dropout. Live mode night.later, seed 1987, autoplay off. Measured list lengths and checked word times loaded before start. No injected game commands, manual shop uses, poses written into the world, forced speech, editing sound rows or changing their times. The hand reached ante at post-step tick 121 and waited there during the purchase.

| Observation | Tick | Native schedule, frames at 48 kHz |
|---|---:|---:|
| Finger contact open / Fun and games / boombox / Buy / back | 51 / 77 / 103 / 129 / 155 (observed after step) | — |
| House receives 5 stacks, $50 in game, hand 1 | 194 (observed 195) | — |
| Sal shop.under.2 / shop.slide.2 | 651 / 800 | 521600 / 640896 |
| bought.1 at rest on floor [0.352, 0.149, 0.86] | 881 (observed) | — |
| Right index Play on bought.1; tape.buttons, tape.hiss, tape.donnie; radio stop | 973 (observed 974) | 779264 |
| G3.19 set off by that Play, started normally, no cut | 973 → 1222–1424 | [978432, 1139952) |

The tape starts at zero, hiss at its loop offset of 0.5 s. The head returns from reaching before G3.19. The in-game debit, receipt, slide and Play are connected in one night; the delivery sounds themselves are not simultaneous with G3.19. Two fan.tick sources start inside that line. The game continued to tick 1830 with the tape still playing.

## Measurement and exclusions

[Observer graph](ear.mjs) replays the same growing log and the listener, moving sources and reach state consumed by createPlayer. Each step observes the reach on the step clock and syncs on the displayed tick. Every file is already decoded; no wall-clock playback or transfer under test. 1,831 sync points including zero, no missing ticks; the browser suspended 0–96 samples after each ideal 800-frame boundary. Use actual scheduled frames, not a tick estimate or acoustic onset. 69 play rows and native starts; no skips, late rows, unheard holds or outstanding waits. One peak-constrained voice count, not attributed to a particular line.

The master uses the page's own opening fade and 0 dB standing level, production HRTF, speaker bands, table ducking and live +8 dB tape lift (target −29 LUFS). No editor pan compensation, program gain or alternate mix. Parallel taps join each candidate's own placed dry output to its pre-placement gain sent through a matching mono-input, stereo-output convolver with the actual impulse and normalization off. Other voices' tails therefore belong to the rest. A second check sums the separate voice and nonvoice room replicas against the actual return (maximum absolute residual 1.863e−8); all dry buses plus both wet replicas against the master after fade (1.193e−7). Both below 1e−5.

K-filter both channels continuously from frame zero using the [repository coefficients](../../tools/lib/mixer.mjs). Over exactly 161,520 decoded frames starting at offset zero, sum squared voice and pre-guard master-minus-voice samples across both ears, then take 10 log10 of the ratio. Energies 3222.9094 versus 443.2285. The aggregate voice-bus cross-check gives 8.61616 dB. Removing the speaker bus and its wet return algebraically from the denominator gives 18.5029 dB; this is a diagnostic, not a rerender or proposed level. At this point the radio has stopped and this bus carries the tape and its hiss, not an isolated music stem. The worklet limiter and final curve remained enabled; whole-program true peak −1.4396 dBTP, aligned G3.19 peak −2.0154 dBTP after 240 frames lookahead, no guard holds or unseen time. These peaks are not margin estimates.

Prespecified sole-source rule rejects even sub-tick intersections of scheduled decoded spans. A1.10 overlaps the end of G3.17 by 224 frames; G3.20 overlaps A1.11 by 160 frames; A1.11 overlaps G3.21 by 64 frames. These four candidates are excluded, not misses or passes. G3.17 starts before the tape. The intersections are not evidence that words audibly overlap. G3.20's old gag figure is not a result for X.

Conclusion: the live-mode hand supports at least one naturally reachable below-target window under warm-file conditions. It does not establish how often this occurs or whether a listener wants a change. Keep the kit's wider, louder tape requirement separate from the question of turning it down only under a voice. No value was changed.
