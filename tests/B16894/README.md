# B16894 — export withheld

The unmodified batch and separate read-only verifier both exited 1 on joined 27fbd0d7e69980c619680ffa57400b2eb479f479 (tree 6c5cc946d0357b2d5858dfee2e8ebd8323a7cd2b). No capsule exists. The standalone diagnostic also exited 1. No listening, registration, acceptance or live changes.

- F1.38: gesture-batch.mjs:128 attempts Buffer.from(undefined). The whistle uses mouthPucker and presses; first frames below are pucker, not jaw. Both refusal logs match SHA-256 9ec79b06d48f59091c12533a26409bd3735d74ec50c8c429dcd22f401a81ac14 (verbatim refusal.txt).
- F1.42: independent failure behind that stop, not reached by the batch. Its item and record reference audio/voice/cuts/levelled/F1.42.wav. The pulse binds 8711da5f7c31ee41 instead of original cut and timing 31efaec715e9c6b0. See pipeline/sound/gesture-batch.mjs:122 and tools/lib/gesture-plan.mjs:37–48, including shipped mode.
- F1.41 remained a silent canonical act only. Real V4 input pairs from 0e86e8c17a4c5ebd8f35701ef03ed5b5e4a8e523 are pinned by selection.json. Only F1.12 is breath-only; the other eleven are wordless. Receipt, sidecar, role, identity, length and original cut waveform timing comparisons passed on all twelve.

## Decision table

Peak is the greatest of sample, independent 192 kHz resampling and production true peak after shared voice gain. Codec order is Opus / MP3. Meter is the start in ms of the first 10 ms RMS bin above −45 dBFS after gain, not a speech determination. Opening = first nonzero smooth / phase-zero 15 Hz stepped value in 60 Hz ticks. This is a file probe, not a rendered face. An opening on the replacement tick does not precede it.

| ID | Owner | Seconds | Peak dB | Meter ms | Opening | Observed windows (ticks) | Decision under hold |
|---|---|---:|---:|---:|---:|---|---|
| F1.07 | Sal | 0.78 | -4.706 / -5.393 | 50 / 50 | 8 / 8 | 12 | Opening before observed cutoffs |
| F1.09 | Sal | 1.07 | -4.393 / -4.006 | 50 / 50 | 12 / 12 | 45 | Opening before observed cutoffs |
| F1.10 | Sal | 0.77 | -2.390 / -2.879 | 40 / 40 | 3 / 4 | 12, 12, 15, 72 | Opening before observed cutoffs |
| F1.11 | Sal | 0.86 | -1.055 / -1.860 | 40 / 40 | 3 / 4 | 3 | No jaw before +3 |
| F1.12 | Sal | 1.31 | -4.395 / -4.862 | 60 / 60 | 16 / 16 | 72, 72 | Opening before observed cutoffs |
| F1.14 | Sal | 1.22 | -1.076 / -1.393 | 50 / 50 | 11 / 12 | 72, 8 | No jaw before +8 |
| F1.36 | Donnie | 1.38 | -5.761 / -6.019 | 70 / 80 | 30 / 28 | — | Lab only; no observed window |
| F1.37 | Donnie | 1.24 | -6.533 / -6.345 | 50 / 50 | 21 / 20 | — | Lab only; no observed window |
| F1.38 | Donnie | 1 | -7.148 / -7.023 | 70 / 70 | 21 / 20 | — | Blocked: pucker, no jaw |
| F1.42 | Donnie | 0.64 | -3.275 / -3.786 | 40 / 40 | 10 / 8 | — | Blocked: source and pulse binding |
| F1.43 | Donnie | 0.63 | -2.952 / -3.825 | 30 / 30 | 5 / 4 | 51, 12, 12 | Opening before observed cutoffs |
| F1.46 | Donnie | 1.42 | -6.848 / -7.445 | 130 / 100 | 24 / 24 | — | Lab only; no observed window |

Three live and one capture scan covered 58,510 ticks without grants. There were 14 timing windows across seven IDs, zero public starts and no private plan. Both codecs show energy before the two short windows end (F1.11 B1.09 at +3, F1.14 action change at +8), but no opening before handoff. Longer onset lags such as F1.36 (70/80 ms meter, smooth 500 ms) merit review. Do not infer acceptable sync or a natural occurrence on the other five IDs.

## Mixer isolation

All 24 decoded inputs were exercised through production renderMix as numerical units, not authorizations. The 88 cases include full duration, replacement by real A6.54 at +12 and hard loss at +8 on each format and row, plus distinct in-file observed competitions. Repeated identical windows count once; clocks outlasting the file are covered by full duration. Real public replacement-only control feeds were subtracted before reverberation and program gain.

Maximum absolute error against expected attack, gain and release was 2.98e-8. Early signal and dry spill were both exactly zero. Replacement releases lasted 240 samples (5 ms), hard stops zero. A wet room tail remains (max absolute difference 0.042157). Maximum adjusted sample / resampled / mixer peaks were −1.06303 / −1.05636 / −1.05496; maximum normalized program −1.0100 dBTP. None exceeded −1.

## Recorded commands

The input directory contains named original WAV/JSON blobs from audio/voice/cuts/ for selection.json only. The four JSON scan rows are in windows.ndjson and twelve audit rows plus fault summary in readings.ndjson. Private media and staging directories remain outside version control.

```sh
node_modules/.bin/tsx tests/B16894/windows.mjs
node pipeline/sound/gesture-batch.mjs --list tests/B16894/selection.json --cuts out/work/B16894-input --out out/work/B16894-stage
node pipeline/sound/gesture-batch.mjs --verify --list tests/B16894/selection.json --cuts out/work/B16894-input --out out/work/B16894-stage
node tests/B16894/audit.mjs
```
