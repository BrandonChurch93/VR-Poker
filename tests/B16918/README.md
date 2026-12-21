# B16918 — private 13-cue export

Build and independent read-only verification exited 0 on 6014e28c2245da555f566378dcb454a063e066d0 (tree 89310f3901d7960a5ac235f449a6f1bf57ca9038). The working manifest rose from 635 to 648 records. Approval is still empty; no public files, production changes or listening decisions are included here. F1.12 is breath-only, the other twelve wordless.

The 24 original input files match the selection from B16894, sourced by named audio/voice/cuts/ blobs at 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523. F1.41 adds the verified WAV and JSON from 791a8667ad2ce305a578398fbc0aa484d3685e02. The audit needs the B16905-stage capsule and working manifest under out/work as comparison fixtures. All twelve prior selections, proposals, manifest items and 73 non-aggregate output hashes matched. The private stage and siblings contain media. This directory has only tests and receipts, including an exact copy of the hash inventory (capsule-receipt.json), not a release package. Do not replace the raw F1.42 cut with its −0.4 dB gain-only derivative: reviewed and timing identity 31efaec715e9c6b0, encoder and pulse identity 8711da5f7c31ee41. The F1.38 whistle has pucker and two dynamic mouth presses, not a jaw requirement.

## Numerical results

For each codec, the Chromium 159.0.8154.6 offline context used the production loader, player and gesture gate. Explicit proposals and a visual alias override exist only inside the temporary test bundle. Direct clock snapshots use a held witness marker (impact for F1.42; F1.41 uses a losing Donnie push_pot snapshot and a silent winning control in each format); they are fixture inputs, not proof an act occurs in a real night. Full-file audio ran to EOF after the last face probe; the face probe covers ticks 0–34, not a full game. The replacement line is the real A6.54 at +12 or +3 ticks. An initial repeated sync tests duplicate starts. Matched default-registry controls run on all three cases, plus absent controls at +12.

All 78 positive fixtures started once; the controls had zero private starts. Ordinary start logs and public events stayed identical. Both speech tests retired the key and ended the private input exactly 240 samples after replacement, with no added mouth from the handoff tick. The max native feed error was 2.08e−7. The separate production renderMix unit exercised all 26 files at natural EOF, +12 A6.54, +3 B1.09 and +8 hard stop (104 cases); maximum error 2.98e−8. Replacement-only subtraction showed zero early signal and zero dry spill. The reverberant room still has a tail (peak difference 0.042157). These are isolated mixer units, not evidence of an authorized WorldTake.

Largest post-gain sample / independent 192 kHz resample / production true peak: −1.06303 / −1.05636 / −1.05496 dB. Largest normalized mixer output true peak: −1.0100 dBTP. Browser post-gain sample max −1.06303 dBFS. Opening is the first nonzero smooth / phase-zero stepped value in 60 Hz ticks. Meter is the first 10 ms bin above −45 dBFS RMS after gain. Codec columns are Opus / MP3; peak takes the highest of the three measures. Meter activity is not a claim of speech, perceptual sync or acceptability.

| ID | Owner | Seconds | Shape | Opening | Meter ms | Peak dB |
|---|---|---:|---|---:|---:|---:|
| F1.07 | Sal | 0.78 | jawOpen | 8 / 8 | 50 / 50 | -4.706 / -5.393 |
| F1.09 | Sal | 1.07 | jawOpen | 12 / 12 | 50 / 50 | -4.393 / -4.006 |
| F1.10 | Sal | 0.77 | jawOpen | 3 / 4 | 40 / 40 | -2.390 / -2.879 |
| F1.11 | Sal | 0.86 | jawOpen | 3 / 4 | 40 / 40 | -1.055 / -1.860 |
| F1.12 | Sal | 1.31 | jawOpen | 16 / 16 | 60 / 60 | -4.395 / -4.862 |
| F1.14 | Sal | 1.22 | jawOpen | 11 / 12 | 50 / 50 | -1.076 / -1.393 |
| F1.36 | Donnie | 1.38 | jawOpen | 30 / 28 | 70 / 80 | -5.761 / -6.019 |
| F1.37 | Donnie | 1.24 | jawOpen | 21 / 20 | 50 / 50 | -6.533 / -6.345 |
| F1.38 | Donnie | 1 | mouthPucker | 21 / 20 | 70 / 70 | -7.148 / -7.023 |
| F1.41 | Donnie | 0.93 | jawOpen | 14 / 12 | 30 / 30 | -1.472 / -2.133 |
| F1.42 | Donnie | 0.64 | jawOpen | 10 / 8 | 40 / 40 | -3.275 / -3.786 |
| F1.43 | Donnie | 0.63 | jawOpen | 5 / 4 | 30 / 30 | -2.952 / -3.825 |
| F1.46 | Donnie | 1.42 | jawOpen | 24 / 24 | 130 / 100 | -6.848 / -7.445 |

No entry opened before the +3 fixture. F1.09, 12, 36, 37, 38, 41 and 46 had no smooth opening before +12. For F1.41 the +3 cutoff had pre-handoff peaks of −27.90 / −28.42 dBFS without opening. These tests verify cancellation, not a remedy for short acts. The independent audit's windows are +3 stress inputs only, not natural observations.

## Recorded commands

The build and verification stdout hashes were both f7bfd0965f929d6f95e769c7a52dcf7957bdeb01906e438af0791f5c07eaeb13. The capsule SHA-256 is 9e3016863bb66d88d0bd8acbf35f2747ea0ebb99d18f0971090ce6be54e6af83. Use only the intended empty private output stem for a new build; never overwrite a previous result.

```sh
node pipeline/sound/gesture-batch.mjs --list tests/B16918/selection.json --cuts out/work/B16918-input --out out/work/B16918-stage
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16918/selection.json --cuts out/work/B16918-input --out out/work/B16918-stage
node tests/B16918/check.mjs
node tests/B16918/audit.mjs
```
